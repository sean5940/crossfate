/**
 * 환불 실행과 출력 모듈이다 (ADR-0002 6절 `runRefund`·`parseInquiryAt`·`formatRefundOutcome`·`exitCodeOf`).
 *
 * `runRefund` 는 아직 스텁이다. 실수로 연결돼도 환불이 일어나지 않도록 늘 오류 결과를 돌려준다.
 * 환불 판정·선점·결제 취소·기록을 부르는 몸체는 구현 task 가 채운다.
 */

/* eslint-disable @typescript-eslint/no-unused-vars -- 스텁이다. 구현 task 가 인자를 쓰면 이 줄을 지운다 */

import type { PurchaseStore } from "@/server/purchases/purchase-store";
import { formatKst, IsoOffsetError, parseIsoWithOffset } from "@/server/time";
import type { Clock } from "@/server/time";

import { RefundInputError } from "./decide-refund";
import type { RefundDecision } from "./decide-refund";
import type { PaymentCanceller } from "./payment-canceller";

export type RefundRunResult =
  | { outcome: "refunded"; purchaseId: string; amount: number; refundedAt: Date; inquiryAt: Date }
  | { outcome: "rejected"; purchaseId: string; decision: Extract<RefundDecision, { kind: "reject" }> }
  | {
      outcome: "error";
      purchaseId: string;
      code: RefundInputError["code"] | "cancel_failed" | "record_failed" | "claim_in_progress";
      message: string;
    };

export interface RefundDeps {
  store: PurchaseStore;
  canceller: PaymentCanceller;
  clock: Clock;
}

export async function runRefund(args: { purchaseId: string; inquiryAt: Date }, deps: RefundDeps): Promise<RefundRunResult> {
  return { outcome: "error", purchaseId: args.purchaseId, code: "not_found", message: "" };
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

/**
 * 사람이 읽는 줄 뒤에 같은 내용의 JSON 한 줄을 붙여 돌려준다. 시각은 모두 `formatKst` 문자열이다.
 * 사람이 읽는 줄에 쓴 시각은 JSON 에도 같은 값으로 든다.
 */
export function formatRefundOutcome(result: RefundRunResult): string[] {
  switch (result.outcome) {
    case "refunded": {
      const refundedAt = formatKst(result.refundedAt);
      const inquiryAt = formatKst(result.inquiryAt);
      return [
        `환불: 전액 ${result.amount}원 취소 요청함`,
        `환불 시각: ${refundedAt}`,
        `문의 접수 시각: ${inquiryAt}`,
        JSON.stringify({ outcome: result.outcome, purchaseId: result.purchaseId, amount: result.amount, refundedAt, inquiryAt }),
      ];
    }
    case "rejected": {
      const { decision } = result;
      if (decision.reason === "opened") {
        const openedAt = formatKst(decision.openedAt);
        return [
          "거절: 열람함",
          `열람 시각: ${openedAt}`,
          JSON.stringify({ outcome: result.outcome, purchaseId: result.purchaseId, reason: decision.reason, openedAt }),
        ];
      }
      const paymentConfirmedAt = formatKst(decision.paymentConfirmedAt);
      const windowEndsAt = formatKst(decision.windowEndsAt);
      const inquiryAt = formatKst(decision.inquiryAt);
      return [
        "거절: 기간 지남",
        `결제 확인 시각: ${paymentConfirmedAt}`,
        `168시간 경계 시각: ${windowEndsAt}`,
        `문의 접수 시각: ${inquiryAt}`,
        JSON.stringify({
          outcome: result.outcome,
          purchaseId: result.purchaseId,
          reason: decision.reason,
          paymentConfirmedAt,
          windowEndsAt,
          inquiryAt,
        }),
      ];
    }
    case "error":
      return [
        `오류: ${result.message}`,
        JSON.stringify({ outcome: result.outcome, purchaseId: result.purchaseId, code: result.code, message: result.message }),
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
