/**
 * 환불 실행과 출력 모듈이다 (ADR-0002 6절 `runRefund`·`parseInquiryAt`·`formatRefundOutcome`·`exitCodeOf`).
 *
 * `runRefund` 는 구매를 읽어 판정한다. 환불이면 처리 중 표시를 잡은 뒤 전액 취소를 요청하고 환불 시각과 문의 접수 시각을 남긴다.
 * 입력 오류와 거절은 쓰기 없이 끝난다. 구매 읽기나 선점이 던지면 취소 요청 전이라 그대로 던지고 진입점이 잡는다.
 * 취소 요청이 실패하면 처리 중 표시를 푼다. 취소 요청이 성공한 뒤 기록이 실패하면 표시를 남긴다.
 * 그러면 구매자가 열 수 없고 운영자가 구매 id 로 기록을 고친다.
 */

import { formatMajorAmount, type Currency } from "@/server/payment/channel";
import type { PurchaseStore } from "@/server/purchases/purchase-store";
import { formatKst, IsoOffsetError, parseIsoWithOffset } from "@/server/time";
import type { Clock } from "@/server/time";

import { decideRefund, RefundInputError } from "./decide-refund";
import type { RefundDecision } from "./decide-refund";
import type { PaymentCanceller } from "./payment-canceller";

export type RefundRunResult =
  // currency 는 스텁 단계라 선택 칸이다(ADR-0013 6절은 필수). 환불 구현 task 가 필수로 조인다.
  | { outcome: "refunded"; purchaseId: string; ranAt: Date; amount: number; currency?: Currency; refundedAt: Date; inquiryAt: Date }
  | { outcome: "rejected"; purchaseId: string; ranAt: Date; decision: Extract<RefundDecision, { kind: "reject" }> }
  | {
      outcome: "error";
      purchaseId: string;
      ranAt: Date;
      code: RefundInputError["code"] | "cancel_failed" | "record_failed" | "claim_in_progress";
      message: string;
    };

export interface RefundDeps {
  store: PurchaseStore;
  canceller: PaymentCanceller;
  clock: Clock;
}

// 포트원 콘솔에 남는 취소 사유다. 인자로 받지 않고 상수 하나를 쓴다.
const CANCEL_REASON = "열람 전 환불 요청";

type ErrorCode = Extract<RefundRunResult, { outcome: "error" }>["code"];

export async function runRefund(args: { purchaseId: string; inquiryAt: Date }, deps: RefundDeps): Promise<RefundRunResult> {
  const { purchaseId, inquiryAt } = args;
  const { store, canceller, clock } = deps;
  // 실행을 시작한 시각이다. 환불·거절·오류 결과에 모두 싣고, `formatRefundOutcome` 이 출력 첫 줄에 적는다.
  const ranAt = clock.now();
  const fail = (code: ErrorCode, message: string): RefundRunResult => ({ outcome: "error", purchaseId, ranAt, code, message });

  const purchase = await store.findById(purchaseId);
  if (purchase === null) return fail("not_found", `구매 ${purchaseId}: 구매 기록이 없다`);

  let decision: RefundDecision;
  try {
    decision = decideRefund(purchase, inquiryAt);
  } catch (error) {
    if (error instanceof RefundInputError) return fail(error.code, error.message);
    throw error;
  }

  // 판정 함수는 시계를 받지 않으므로 문의 시각이 지금보다 뒤인지는 여기서 본다. 같은 시각은 통과다.
  const checkedAt = clock.now();
  if (inquiryAt.getTime() > checkedAt.getTime()) {
    return fail(
      "inquiry_in_future",
      `구매 ${purchaseId}: 문의 접수 시각 ${formatKst(inquiryAt)} 이 지금 ${formatKst(checkedAt)} 보다 늦다`,
    );
  }
  if (decision.kind === "reject") return { outcome: "rejected", purchaseId, ranAt, decision };

  const claim = await store.claimRefund(purchaseId, clock.now());
  if (claim === "opened") {
    // 판정과 선점 사이에 열람이 끼었다. 다시 읽은 열람 시각으로 거절한다.
    const openedAt = (await store.findById(purchaseId))?.openedAt;
    if (!openedAt) throw new Error(`구매 ${purchaseId}: 선점이 열람함으로 실패했는데 열람 시각을 읽지 못했다`);
    return { outcome: "rejected", purchaseId, ranAt, decision: { kind: "reject", reason: "opened", openedAt } };
  }
  if (claim === "already_refunded") {
    return fail("already_refunded", `구매 ${purchaseId}: 판정 뒤에 이미 환불됐다`);
  }
  if (claim === "claim_in_progress") {
    return fail(
      "claim_in_progress",
      `구매 ${purchaseId}: 환불 처리 중 표시가 이미 있다. 다른 환불이 진행 중이거나 앞선 실행이 취소 뒤 기록에 실패했다. 포트원 콘솔에서 취소 여부를 확인한다`,
    );
  }

  let cancelled: Awaited<ReturnType<PaymentCanceller["cancel"]>>;
  try {
    cancelled = await canceller.cancel({ paymentKey: purchase.paymentKey, amount: decision.amount, currency: purchase.currency, reason: CANCEL_REASON });
  } catch (error) {
    cancelled = { ok: false, message: describeFailure(error) };
  }
  if (!cancelled.ok) {
    try {
      await store.releaseRefundClaim(purchaseId);
    } catch (error) {
      return fail(
        "cancel_failed",
        `구매 ${purchaseId}: 취소 요청 실패 (${cancelled.message}). 처리 중 표시를 풀지 못했다 (${describeFailure(error)}). 운영자가 구매 id 로 표시를 직접 푼다`,
      );
    }
    return fail(
      "cancel_failed",
      `구매 ${purchaseId}: 취소 요청 실패 (${cancelled.message}). 취소가 이미 처리됐을 수도 있으니 포트원 콘솔에서 확인한다`,
    );
  }

  const refundedAt = clock.now();
  try {
    await store.completeRefund(purchaseId, refundedAt, inquiryAt);
  } catch (error) {
    // 취소는 이미 나갔다. 표시를 풀면 구매자가 열 수 있게 되므로 남겨 둔다.
    return fail(
      "record_failed",
      `구매 ${purchaseId}: 취소 요청 성공, 기록 실패 (${describeFailure(error)}). 처리 중 표시는 남겼다. 운영자가 구매 id 로 환불 시각과 문의 접수 시각을 직접 기록한다`,
    );
  }
  return { outcome: "refunded", purchaseId, ranAt, amount: decision.amount, currency: purchase.currency, refundedAt, inquiryAt };
}

// 오류 메시지의 첫 줄만 쓴다. 출력의 사람이 읽는 줄이 한 줄로 유지돼야 한다.
function describeFailure(error: unknown): string {
  return (error instanceof Error ? error.message : String(error)).split("\n")[0] ?? "";
}

/** 오프셋이 든 ISO 8601 꼴만 받는다. 꼴이 틀리면 받은 값을 담아 `RefundInputError("inquiry_without_offset")` 를 던진다. */
export function parseInquiryAt(raw: string): Date {
  try {
    return parseIsoWithOffset(raw);
  } catch (error) {
    if (error instanceof IsoOffsetError) {
      throw new RefundInputError(
        "inquiry_without_offset",
        `문의 접수 시각은 오프셋이 붙은 ISO 8601 꼴(예: 2026-10-10T14:03:00+09:00)이어야 한다. 받은 값: ${raw}`,
      );
    }
    throw error;
  }
}

/** 환불 줄에 쓰는 금액 표기다. KRW 는 `1000원`, USD 는 `US$1.99` 이다. */
export function formatRefundAmount(amount: number, currency: Currency): string {
  const major = formatMajorAmount(currency, amount);
  return currency === "KRW" ? `${major}원` : `US$${major}`;
}

/**
 * 사람이 읽는 줄 뒤에 같은 내용의 JSON 한 줄을 붙여 돌려준다. 시각은 모두 `formatKst` 문자열이다.
 * 사람이 읽는 줄에 쓴 시각은 JSON 에도 같은 값으로 든다. 어떤 결과든 첫 줄은 `실행 시각: …` 이다.
 */
export function formatRefundOutcome(result: RefundRunResult): string[] {
  const ranAt = formatKst(result.ranAt);
  switch (result.outcome) {
    case "refunded": {
      const refundedAt = formatKst(result.refundedAt);
      const inquiryAt = formatKst(result.inquiryAt);
      return [
        `실행 시각: ${ranAt}`,
        `환불: 전액 ${formatRefundAmount(result.amount, result.currency ?? "KRW")} 취소 요청함`,
        `환불 시각: ${refundedAt}`,
        `문의 접수 시각: ${inquiryAt}`,
        JSON.stringify({ outcome: result.outcome, purchaseId: result.purchaseId, ranAt, amount: result.amount, currency: result.currency, refundedAt, inquiryAt }),
      ];
    }
    case "rejected": {
      const { decision } = result;
      if (decision.reason === "opened") {
        const openedAt = formatKst(decision.openedAt);
        return [
          `실행 시각: ${ranAt}`,
          "거절: 열람함",
          `열람 시각: ${openedAt}`,
          JSON.stringify({ outcome: result.outcome, purchaseId: result.purchaseId, ranAt, reason: decision.reason, openedAt }),
        ];
      }
      const paymentConfirmedAt = formatKst(decision.paymentConfirmedAt);
      const windowLastSecond = formatKst(decision.windowLastSecond);
      const inquiryAt = formatKst(decision.inquiryAt);
      return [
        `실행 시각: ${ranAt}`,
        "거절: 기간 지남",
        `결제 확인 시각: ${paymentConfirmedAt}`,
        `환불 기간 마지막 시각: ${windowLastSecond}`,
        `문의 접수 시각: ${inquiryAt}`,
        JSON.stringify({
          outcome: result.outcome,
          purchaseId: result.purchaseId,
          ranAt,
          reason: decision.reason,
          paymentConfirmedAt,
          windowLastSecond,
          inquiryAt,
        }),
      ];
    }
    case "error":
      return [
        `실행 시각: ${ranAt}`,
        `오류: ${result.message}`,
        JSON.stringify({ outcome: result.outcome, purchaseId: result.purchaseId, ranAt, code: result.code, message: result.message }),
      ];
  }
}

/** 환불은 0, 거절은 2, 오류는 어떤 코드든 1 이다. */
export function exitCodeOf(result: RefundRunResult): 0 | 1 | 2 {
  if (result.outcome === "refunded") return 0;
  return result.outcome === "rejected" ? 2 : 1;
}

// 시험이 이 모듈에서도 부를 수 있게 다시 내보낸다.
export { formatKst } from "@/server/time";
