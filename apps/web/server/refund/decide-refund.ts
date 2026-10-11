/* eslint-disable @typescript-eslint/no-unused-vars -- 스텁: 구현이 인자를 쓰면 이 줄을 지운다 */
/**
 * 환불해도 되는지 판정한다.
 *
 * 구매 기록과 문의 시각을 받아 환불 / 열람해서 거절 / 7일(168시간)이 지나 거절 중 하나를
 * 낸다. 쓰기는 하지 않는다. 결제 확인 전이거나 이미 환불됐거나 문의가 결제 확인보다
 * 앞서면 `RefundInputError` 를 던져야 한다.
 *
 * 이 파일은 스텁이다. `decideRefund` 는 환불 갈래를 고르지 않고 항상 열람해서 거절한다는
 * 판정을 돌려준다. 연결되기 전에 불려도 돈이 나가지 않는다. 던지지도 않는다.
 */

import type { PurchaseRecord } from "@/server/purchases/purchase-store";

export const REFUND_WINDOW_MS: number = 168 * 60 * 60 * 1000;

export type RefundDecision =
  | { kind: "refund"; amount: number; inquiryAt: Date }
  | { kind: "reject"; reason: "opened"; openedAt: Date }
  | {
      kind: "reject";
      reason: "window_expired";
      paymentConfirmedAt: Date;
      windowEndsAt: Date;
      inquiryAt: Date;
    };

export class RefundInputError extends Error {
  code:
    | "not_confirmed"
    | "already_refunded"
    | "inquiry_before_confirmation"
    | "inquiry_in_future"
    | "inquiry_without_offset"
    | "not_found";

  constructor(code: RefundInputError["code"], message?: string) {
    super(message ?? code);
    this.name = "RefundInputError";
    this.code = code;
  }
}

export function decideRefund(purchase: PurchaseRecord, inquiryAt: Date): RefundDecision {
  return { kind: "reject", reason: "opened", openedAt: new Date(0) };
}
