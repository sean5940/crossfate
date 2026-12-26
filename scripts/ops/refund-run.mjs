/**
 * 환불 실행 흐름: D1 조회, 포트원 조회, 문의 시각 판정, 계획 출력, (--execute 일 때만) 처리 중 표시 선점, 취소, D1 기록.
 * 포트원과 D1 은 deps 로 받고, 출력은 줄 배열로 돌려준다.
 */

import { RefundInputError, decideRefund, formatKst, hasOpenStepColumns, recordFromRow } from "./refund-decision.mjs";
import { formatRefundOutcome } from "./refund-output.mjs";
import { EXIT, judgeRefund } from "./refund-rules.mjs";

// 0 환불, 1 입력 오류·조회/취소/저장 실패, 2 판정 거절 (ADR-0002 2절 종료 코드).
// EXIT 의 3·4 는 reconcile-payments.mjs 가 쓰는 값이라 EXIT 는 그대로 두고 환불 스크립트가 고르지 않는다.
const EXIT_FAILURE = EXIT.USAGE;

// 거절 코드 가운데 이 둘은 판정이 아니라 입력 오류다 (ADR-0002 2절 판정 1: 없는 결제와 이미 환불은 1).
const INPUT_ERROR_CODES = new Set(["nothing_found", "already_refunded"]);

// apps/web/lib/wish/product.ts 의 WISH_PRODUCT 와 같다.
const WISH_PRODUCT = "bell-wish";
const isWish = (row) => row?.product_id === WISH_PRODUCT;

const reasonOf = (error) => (error instanceof Error ? error.message : String(error));

function describeD1(args) {
  return `${args.target === "local" ? "--local" : "--remote"}${args.wranglerEnv ? ` --env ${args.wranglerEnv}` : ""}`;
}

// apps/web/lib/payment/verify.ts 의 encodeCustomData 가 { p: 상품 아이디, t: 대상 아이디 } 로 싣는다. 한쪽만 고치지 않는다.
function describeTarget(row, payment) {
  if (row) return `${row.product_id} / ${row.target_id}`;
  try {
    const custom = JSON.parse(payment.customData ?? "");
    if (custom && typeof custom.p === "string" && typeof custom.t === "string" && custom.t) {
      return `${custom.p} / ${custom.t} (포트원 customData 기준)`;
    }
  } catch {
    // customData 가 비었거나 JSON 이 아니면 아래 문구로 간다.
  }
  return "읽을 수 없음";
}

/** 소원지의 환불 기한은 낸 날과 걸린 날 가운데 늦은 날부터 센다. 이 도구는 낸 날만 알아서 사람이 한 번 더 본다. */
const WISH_WINDOW_NOTE =
  "소원지는 자정을 넘겨 걸렸으면 걸린 날부터 센다. wish.mjs show 로 걸린 때를 보고 기한 안이면 포트원 콘솔에서 전액 취소한다.";

/**
 * 연결 결제를 문의 접수 시각으로 판정한다. 입력 오류가 거절보다 먼저다.
 * 쓰기 없이 끝내야 하면 종료 코드와 줄을 돌려주고, 환불해도 되면 null 이다.
 */
function stopBeforeWrite(row, inquiryAt, now) {
  if (!hasOpenStepColumns(row)) {
    return {
      exitCode: EXIT_FAILURE,
      lines: ["오류: D1 구매 행에 opened_at·refund_claimed_at·refund_inquiry_at 칸이 없다. 마이그레이션 0005 를 이 D1 에 먼저 적용한다."],
    };
  }
  const fail = (code, message) => ({
    exitCode: EXIT_FAILURE,
    lines: formatRefundOutcome({ outcome: "error", purchaseId: row.id, code, message, ranAt: now }),
  });
  const record = recordFromRow(row);
  let decision;
  try {
    decision = decideRefund(record, inquiryAt);
  } catch (error) {
    if (!(error instanceof RefundInputError)) throw error;
    return fail(error.code, error.message);
  }
  // decideRefund 는 시계를 받지 않으므로 문의 시각이 지금보다 뒤인지는 여기서 본다. 같은 시각은 통과다.
  if (inquiryAt.getTime() > now.getTime()) {
    return fail("inquiry_in_future", `구매 ${row.id}: 문의 접수 시각 ${formatKst(inquiryAt)} 이 지금 ${formatKst(now)} 보다 늦다`);
  }
  if (decision.kind === "reject") {
    const lines = formatRefundOutcome({ outcome: "rejected", purchaseId: row.id, decision, ranAt: now });
    // 마지막 줄은 JSON 이라 그 앞에 둔다.
    if (decision.reason === "window_expired" && row.product_id === "bell-wish") lines.splice(-1, 0, WISH_WINDOW_NOTE);
    return { exitCode: EXIT.REFUSED, lines };
  }
  if (record.refundClaimedAt !== null) {
    return fail(
      "claim_in_progress",
      `구매 ${row.id}: 환불 처리 중 표시가 이미 있다. 다른 환불이 진행 중이거나 앞선 실행이 취소 뒤 기록에 실패했다. 포트원 콘솔에서 취소 여부를 확인한다`,
    );
  }
  return null;
}

/**
 * 취소를 요청하기 전에 처리 중 표시를 잡는다. 잡았으면 null 이고, 못 잡았으면 쓰기 없이 끝낼 종료 코드와 줄이다.
 * 선점이 던지면 취소 요청은 나가지 않은 것이라 그 사실을 밝히고 끝낸다.
 */
async function claimBeforeCancel(d1, row, paymentId, now) {
  try {
    const claim = await d1.claimRefund(paymentId, now);
    if (claim === "claimed") return null;
    if (claim === "opened") {
      // 판정과 선점 사이에 열람이 끼었다. 다시 읽은 열람 시각으로 거절한다.
      const reread = await d1.findByPaymentId(paymentId);
      const openedAt = reread ? recordFromRow(reread).openedAt : null;
      if (!openedAt) throw new Error("선점이 열람함으로 실패했는데 열람 시각을 읽지 못했다");
      const decision = { kind: "reject", reason: "opened", openedAt };
      return { exitCode: EXIT.REFUSED, lines: formatRefundOutcome({ outcome: "rejected", purchaseId: row.id, decision, ranAt: now }) };
    }
    const message =
      claim === "already_refunded"
        ? `구매 ${row.id}: 판정 뒤에 이미 환불됐다`
        : `구매 ${row.id}: 판정 뒤에 다른 환불이 처리 중 표시를 잡았다. 포트원 콘솔에서 취소 여부를 확인한다`;
    return { exitCode: EXIT_FAILURE, lines: formatRefundOutcome({ outcome: "error", purchaseId: row.id, code: claim, message, ranAt: now }) };
  } catch (error) {
    return { exitCode: EXIT_FAILURE, lines: [`처리 중 표시를 잡지 못했다: ${reasonOf(error)}. 취소 요청은 나가지 않았다.`] };
  }
}

/**
 * 환불 실행 흐름의 본체. 돌려주는 줄의 맨 앞에 실행 시각 줄을 두는 일은 runRefund 가 한다.
 * 환불 결과 블록에서는 그 줄을 뺀다(아래 마지막 push).
 */
async function runRefundFlow(args, deps) {
  const { portone, d1, now } = deps;
  const lines = [];
  const at = now.toISOString();

  let row;
  try {
    row = (await d1.findByPaymentId(args.paymentId)) ?? null;
  } catch (error) {
    lines.push(`D1 조회에 실패했다: ${error instanceof Error ? error.message : String(error)}`);
    return { exitCode: EXIT_FAILURE, lines };
  }

  const lookup = await portone.getPayment(args.paymentId);
  if (lookup.kind === "error") {
    lines.push(`포트원 조회에 실패했다: ${lookup.message}`);
    return { exitCode: EXIT_FAILURE, lines };
  }

  const verdict = judgeRefund({ row, lookup, orphan: args.orphan });
  if (!verdict.ok) {
    lines.push(`거절: ${verdict.message} (${verdict.code})`);
    if (verdict.code === "already_cancelled" && row) {
      lines.push("D1 에는 환불 기록이 없다. 필요하면 아래 SQL 을 같은 D1 에 직접 실행한다.");
      lines.push(d1.markRefundedSql(args.paymentId, at));
      if (isWish(row)) lines.push(d1.takeWishDownSql(args.paymentId));
    }
    return { exitCode: INPUT_ERROR_CODES.has(verdict.code) ? EXIT_FAILURE : EXIT.REFUSED, lines };
  }

  if (verdict.mode === "linked") {
    const stop = stopBeforeWrite(row, args.inquiryAt, now);
    if (stop) return stop;
  }

  const payment = lookup.payment;
  lines.push(`결제 아이디: ${args.paymentId}`);
  lines.push(`포트원: 상태 ${payment.status} / 채널 ${payment.channel?.type ?? "알 수 없음"} / 금액 ${payment.amount.total} ${payment.currency ?? ""}`.trimEnd());
  lines.push(`대상: ${describeTarget(row, payment)}`);
  lines.push(`사유: ${args.reason}`);
  lines.push(`D1: ${describeD1(args)}`);
  if (verdict.mode === "orphan") {
    lines.push("D1 은 바꾸지 않는다 (--orphan: 포트원 취소만 한다).");
  } else {
    lines.push(
      `바뀔 D1 행: id=${row.id} product_id=${row.product_id} target_id=${row.target_id} amount=${row.amount} payment_id=${row.payment_id}`,
    );
    lines.push(`문의 접수 시각: ${formatKst(args.inquiryAt)}`);
    lines.push(`refund_claimed_at 이 ${at} 으로 바뀐다 (처리 중 표시. 취소가 실패하면 비운다).`);
    lines.push(`취소가 끝나면 refunded_at 이 ${at} 으로, refund_inquiry_at 이 ${args.inquiryAt.toISOString()} 으로 바뀐다.`);
  }

  if (!args.execute) {
    lines.push("dry-run: 아무것도 바꾸지 않았다. 실행하려면 --execute 를 붙인다.");
    return { exitCode: EXIT.OK, lines };
  }

  if (verdict.mode === "linked") {
    const stop = await claimBeforeCancel(d1, row, args.paymentId, now);
    if (stop) return stop;
  }

  const cancel = await portone.cancelPayment(args.paymentId, {
    reason: args.reason,
    currentCancellableAmount: payment.amount.total,
  });
  if (cancel.kind === "error" || cancel.status === "FAILED") {
    lines.push(
      `포트원 취소가 끝나지 않았다: ${cancel.kind === "error" ? cancel.message : "FAILED"}. 취소됐을 수도 있으니 포트원 콘솔에서 확인한다.`,
    );
    if (verdict.mode === "linked") {
      try {
        await d1.releaseRefundClaim(args.paymentId);
      } catch (error) {
        lines.push(`처리 중 표시를 풀지 못했다: ${reasonOf(error)}. 구매 ${row.id} 는 표시가 남아 구매자가 열 수 없다. 아래 SQL 을 같은 D1 에 직접 실행한다.`);
        lines.push(d1.releaseRefundClaimSql(args.paymentId));
      }
    }
    return { exitCode: EXIT_FAILURE, lines };
  }
  if (cancel.status === "REQUESTED") {
    lines.push(`포트원이 취소를 접수만 했다. ${row ? "환불 시각은 기록하지 않았고 처리 중 표시는 남겼다." : "D1 은 바꾸지 않았다."}`);
    lines.push("포트원 콘솔에서 취소 완료를 확인한 뒤 웹훅이나 아래 SQL 로 기록한다.");
    if (row) lines.push(d1.completeRefundSql(args.paymentId, now, args.inquiryAt));
    if (isWish(row)) lines.push(d1.takeWishDownSql(args.paymentId));
    return { exitCode: EXIT_FAILURE, lines };
  }

  lines.push("포트원 취소가 끝났다.");
  if (verdict.mode === "orphan") return { exitCode: EXIT.OK, lines };

  let recorded = null;
  try {
    recorded = await d1.completeRefund(args.paymentId, now, args.inquiryAt);
  } catch (error) {
    lines.push(`D1 기록에 실패했다: ${error instanceof Error ? error.message : String(error)}`);
  }
  if (!recorded) {
    lines.push(`구매 ${row.id}: 취소 요청 성공, 기록 실패. 처리 중 표시는 남아 있다. 아래 SQL 을 같은 D1 에 직접 실행한다.`);
    lines.push(d1.completeRefundSql(args.paymentId, now, args.inquiryAt));
    if (isWish(row)) lines.push(d1.takeWishDownSql(args.paymentId));
    return { exitCode: EXIT_FAILURE, lines };
  }
  let exitCode = EXIT.OK;
  if (isWish(row)) {
    try {
      await d1.takeWishDown(args.paymentId);
      lines.push("D1 에 환불 시각을 남기고 소원지를 내렸다. 글도 지웠다. 줄에서 사라졌는지 확인한다.");
    } catch (error) {
      lines.push(`환불은 끝났는데 소원지의 글을 지우지 못했다: ${reasonOf(error)}. 아래 SQL 을 같은 D1 에 직접 실행한다.`);
      lines.push(d1.takeWishDownSql(args.paymentId));
      exitCode = EXIT_FAILURE;
    }
  } else {
    lines.push("D1 에 환불 시각을 남겼다. 결과 페이지에서 리포트가 잠겼는지 확인한다.");
  }
  const refunded = { outcome: "refunded", purchaseId: row.id, amount: payment.amount.total, currency: payment.currency, refundedAt: now, inquiryAt: args.inquiryAt, ranAt: now };
  // 결과 블록의 첫 줄은 실행 시각이다. 그 줄은 runRefund 가 출력 맨 앞에 두므로 여기서는 뺀다.
  lines.push(...formatRefundOutcome(refunded).slice(1));
  return { exitCode, lines };
}

/**
 * @param {object} args parseRefundArgs 가 돌려준 args
 * @param {{ portone: object, d1: object, now: Date }} deps
 * @returns {Promise<{ exitCode: number, lines: string[] }>}
 */
export async function runRefund(args, deps) {
  const result = await runRefundFlow(args, deps);
  // --orphan 출력은 이전과 같다.
  if (args.orphan) return result;
  // 운영자가 체크리스트에 옮겨 적는 줄이라 어떤 결과든 맨 앞에 한 번 둔다. formatRefundOutcome 이 만든 결과는 이미 이 줄로 시작한다.
  const ranAtLine = `실행 시각: ${formatKst(deps.now)}`;
  if (result.lines[0] === ranAtLine) return result;
  return { ...result, lines: [ranAtLine, ...result.lines] };
}
