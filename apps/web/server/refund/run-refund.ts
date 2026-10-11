/* eslint-disable @typescript-eslint/no-unused-vars -- 스텁: 구현이 인자를 쓰면 이 줄을 지운다 */
/**
 * 환불 한 건을 처음부터 끝까지 처리하고 그 결과를 출력 줄과 종료 코드로 옮긴다.
 *
 * `runRefund` 는 환불 처리 중 표시를 잡고 판정하고 결제 취소를 요청한 뒤 환불 시각을
 * 기록한다. 다른 처리가 먼저 표시를 잡았거나 취소가 실패했거나 기록이 실패한 경우는
 * `outcome: 'error'` 로 알린다. `parseInquiryAt` 은 문의 시각 인자를 읽고
 * `formatRefundOutcome` 은 사람이 읽는 줄과 끝 JSON 한 줄을 만들고 `exitCodeOf` 는 결과를
 * 종료 코드로 옮긴다. 시각 출력은 `formatKst` 를 쓴다.
 *
 * 이 파일은 스텁이다. `runRefund` 는 아무것도 부르지 않고 항상 취소 실패(`cancel_failed`)를
 * 돌려준다. 연결되기 전에 불려도 돈이 나가지 않는다.
 */

import type { PurchaseStore } from "@/server/purchases/purchase-store";
import type { Clock } from "@/server/time";

import type { RefundDecision, RefundInputError } from "./decide-refund";
import type { PaymentCanceller } from "./payment-canceller";

export type RefundRunResult =
  | { outcome: "refunded"; purchaseId: string; amount: number; refundedAt: Date; inquiryAt: Date }
  | {
      outcome: "rejected";
      purchaseId: string;
      decision: Extract<RefundDecision, { kind: "reject" }>;
    }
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

export async function runRefund(
  args: { purchaseId: string; inquiryAt: Date },
  deps: RefundDeps,
): Promise<RefundRunResult> {
  return { outcome: "error", purchaseId: args.purchaseId, code: "cancel_failed", message: "" };
}

/**
 * `parseIsoWithOffset` 을 부르고 `IsoOffsetError` 를 `RefundInputError('inquiry_without_offset')`
 * 로 바꿔 던져야 한다.
 */
export function parseInquiryAt(raw: string): Date {
  return new Date(0);
}

/** 출력 줄과 끝 JSON 한 줄을 만들어야 한다. 시각은 `formatKst` 로 쓴다. */
export function formatRefundOutcome(result: RefundRunResult): string[] {
  return [];
}

export function exitCodeOf(result: RefundRunResult): 0 | 1 | 2 {
  return 1;
}

export { formatKst } from "../time";
