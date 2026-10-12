/**
 * 환불 판정이다 (ADR-0002 6절 `decideRefund`).
 *
 * 지금은 스텁이다. 실수로 연결돼도 환불이 일어나지 않도록 `decideRefund` 는 늘 열람함 거절을 돌려준다.
 * `REFUND_WINDOW_MS` 와 `RefundInputError` 는 실제 구현이다.
 * 구현 task 는 쓰기 없이 판정만 한다. 결제 확인 전이거나 이미 환불했거나 문의 시각이 결제 확인보다 이르면 `RefundInputError` 를 던진다.
 */

/* eslint-disable @typescript-eslint/no-unused-vars -- 스텁이다. 구현 task 가 인자를 쓰면 이 줄을 지운다 */

import type { PurchaseRecord } from "@/server/purchases/purchase-store";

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
  return { kind: "reject", reason: "opened", openedAt: new Date(0) };
}
