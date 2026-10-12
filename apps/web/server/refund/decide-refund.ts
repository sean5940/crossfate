/**
 * 환불 판정이다 (ADR-0002 6절 `decideRefund`).
 *
 * 쓰기 없이 판정만 한다. 입력 오류를 거절보다 먼저 보고, 그다음 열람, 그다음 168시간 기간 순서다.
 * 결제 확인 전이거나 이미 환불했거나 문의 시각이 결제 확인보다 이르면 `RefundInputError` 를 던진다.
 * 열람 시각이 있으면 문의 시각과 견주지 않고 `opened` 로 거절한다. 처리 중 표시(`refundClaimedAt`)는 보지 않고 선점 단계에서 걸러낸다.
 * 문의 시각이 시계보다 뒤인지는 이 함수가 시계를 받지 않으므로 호출하는 쪽이 본다.
 */

import type { PurchaseRecord } from "@/server/purchases/purchase-store";
import { formatKst } from "@/server/time";

export const REFUND_WINDOW_MS = 168 * 60 * 60 * 1000;

export type RefundDecision =
  | { kind: "refund"; amount: number; inquiryAt: Date }
  | { kind: "reject"; reason: "opened"; openedAt: Date }
  | { kind: "reject"; reason: "window_expired"; paymentConfirmedAt: Date; windowEndsAt: Date; inquiryAt: Date };

/** 환불 입력이 판정할 수 없는 꼴일 때 던진다. 원인은 `code` 에 담는다. */
export class RefundInputError extends Error {
  code:
    | "not_confirmed"
    | "already_refunded"
    | "inquiry_before_confirmation"
    | "inquiry_in_future"
    | "inquiry_without_offset"
    | "not_found";

  constructor(code: RefundInputError["code"], message: string = code) {
    super(message);
    this.name = "RefundInputError";
    this.code = code;
  }
}

export function decideRefund(purchase: PurchaseRecord, inquiryAt: Date): RefundDecision {
  const { paymentConfirmedAt } = purchase;
  if (paymentConfirmedAt === null) {
    throw new RefundInputError("not_confirmed", `구매 ${purchase.id}: 결제가 아직 확인되지 않았다`);
  }
  if (purchase.refundedAt !== null) {
    throw new RefundInputError(
      "already_refunded",
      `구매 ${purchase.id}: 이미 환불됐다 (환불 시각 ${formatKst(purchase.refundedAt)})`,
    );
  }
  if (inquiryAt.getTime() < paymentConfirmedAt.getTime()) {
    throw new RefundInputError(
      "inquiry_before_confirmation",
      `구매 ${purchase.id}: 문의 접수 시각 ${formatKst(inquiryAt)} 이 결제 확인 시각 ${formatKst(paymentConfirmedAt)} 보다 이르다`,
    );
  }
  if (purchase.openedAt !== null) {
    return { kind: "reject", reason: "opened", openedAt: purchase.openedAt };
  }
  const windowEndsAt = new Date(paymentConfirmedAt.getTime() + REFUND_WINDOW_MS);
  if (inquiryAt.getTime() > windowEndsAt.getTime()) {
    return { kind: "reject", reason: "window_expired", paymentConfirmedAt, windowEndsAt, inquiryAt };
  }
  return { kind: "refund", amount: purchase.amount, inquiryAt };
}
