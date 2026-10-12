/**
 * 환불 실행과 출력 모듈이다 (ADR-0002 6절 `runRefund`·`parseInquiryAt`·`formatRefundOutcome`·`exitCodeOf`).
 *
 * 지금은 스텁이다. 실수로 연결돼도 환불이 일어나지 않도록 `runRefund` 는 늘 오류 결과를 돌려준다.
 * 출력 줄은 비어 있고 종료 코드는 늘 1 이다.
 * 환불 판정·선점·결제 취소·기록을 부르는 몸체는 구현 task 가 채운다.
 */

/* eslint-disable @typescript-eslint/no-unused-vars -- 스텁이다. 구현 task 가 인자를 쓰면 이 줄을 지운다 */

import type { PurchaseStore } from "@/server/purchases/purchase-store";
import type { Clock } from "@/server/time";

import type { RefundDecision, RefundInputError } from "./decide-refund";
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

/** `parseIsoWithOffset` 을 부르고 `IsoOffsetError` 를 `RefundInputError("inquiry_without_offset")` 로 바꾼다. 구현 task 가 채운다. */
export function parseInquiryAt(raw: string): Date {
  return new Date(0);
}

/** 출력 줄과 끝의 JSON 한 줄을 만든다. 시각은 `formatKst` 로 쓴다. 구현 task 가 채운다. */
export function formatRefundOutcome(result: RefundRunResult): string[] {
  return [];
}

export function exitCodeOf(result: RefundRunResult): 0 | 1 | 2 {
  return 1;
}

// 시험이 이 모듈에서도 부를 수 있게 다시 내보낸다.
export { formatKst } from "@/server/time";
