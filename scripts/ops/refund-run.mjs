/**
 * 환불 실행 흐름: D1 조회, 포트원 조회, 판정, 계획 출력, (--execute 일 때만) 취소와 D1 기록.
 * 포트원과 D1 은 deps 로 받고, 출력은 줄 배열로 돌려준다.
 */

import { EXIT, judgeRefund } from "./refund-rules.mjs";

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

/**
 * @param {object} args parseRefundArgs 가 돌려준 args
 * @param {{ portone: object, d1: object, now: Date }} deps
 * @returns {Promise<{ exitCode: number, lines: string[] }>}
 */
export async function runRefund(args, deps) {
  const { portone, d1, now } = deps;
  const lines = [];
  const at = now.toISOString();

  let row;
  try {
    row = (await d1.findByPaymentId(args.paymentId)) ?? null;
  } catch (error) {
    lines.push(`D1 조회에 실패했다: ${error instanceof Error ? error.message : String(error)}`);
    return { exitCode: EXIT.EXTERNAL, lines };
  }

  const lookup = await portone.getPayment(args.paymentId);
  if (lookup.kind === "error") {
    lines.push(`포트원 조회에 실패했다: ${lookup.message}`);
    return { exitCode: EXIT.EXTERNAL, lines };
  }

  const verdict = judgeRefund({ row, lookup, orphan: args.orphan });
  if (!verdict.ok) {
    lines.push(`거절: ${verdict.message} (${verdict.code})`);
    if (verdict.code === "already_cancelled" && row) {
      lines.push("D1 에는 환불 기록이 없다. 필요하면 아래 SQL 을 같은 D1 에 직접 실행한다.");
      lines.push(d1.markRefundedSql(args.paymentId, at));
    }
    return { exitCode: EXIT.REFUSED, lines };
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
    lines.push(`refunded_at 이 비어 있다가 ${at} 으로 바뀐다.`);
    lines.push(d1.markRefundedSql(args.paymentId, at));
  }

  if (!args.execute) {
    lines.push("dry-run: 아무것도 바꾸지 않았다. 실행하려면 --execute 를 붙인다.");
    return { exitCode: EXIT.OK, lines };
  }

  const cancel = await portone.cancelPayment(args.paymentId, {
    reason: args.reason,
    currentCancellableAmount: payment.amount.total,
  });
  if (cancel.kind === "error" || cancel.status === "FAILED") {
    lines.push(
      `포트원 취소가 끝나지 않았다: ${cancel.kind === "error" ? cancel.message : "FAILED"}. 취소됐을 수도 있으니 포트원 콘솔에서 확인한다.`,
    );
    return { exitCode: EXIT.EXTERNAL, lines };
  }
  if (cancel.status === "REQUESTED") {
    lines.push("포트원이 취소를 접수만 했다. D1 은 바꾸지 않았다.");
    lines.push("포트원 콘솔에서 취소 완료를 확인한 뒤 웹훅이나 아래 SQL 로 기록한다.");
    if (row) lines.push(d1.markRefundedSql(args.paymentId, at));
    return { exitCode: EXIT.PARTIAL, lines };
  }

  lines.push("포트원 취소가 끝났다.");
  if (verdict.mode === "orphan") return { exitCode: EXIT.OK, lines };

  let recorded = null;
  try {
    recorded = await d1.markRefunded(args.paymentId, at);
  } catch (error) {
    lines.push(`D1 기록에 실패했다: ${error instanceof Error ? error.message : String(error)}`);
  }
  if (!recorded) {
    lines.push("포트원 취소는 끝났고 D1 기록만 안 됐다. 아래 SQL 을 같은 D1 에 직접 실행한다.");
    lines.push(d1.markRefundedSql(args.paymentId, at));
    return { exitCode: EXIT.PARTIAL, lines };
  }
  if (recorded.refunded_at !== at) {
    lines.push(`이미 기록돼 있어 덮지 않았다 (${recorded.refunded_at}).`);
    return { exitCode: EXIT.OK, lines };
  }
  lines.push("D1 에 환불 시각을 남겼다. 결과 페이지에서 리포트가 잠겼는지 확인한다.");
  return { exitCode: EXIT.OK, lines };
}
