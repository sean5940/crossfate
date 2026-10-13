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

/**
 * 168시간 경계 시각이다. 지금은 스텁이라 인자를 읽지 않고 에포크 시각을 돌려준다.
 * `decideRefund` 는 이 함수를 아직 부르지 않고 같은 식을 직접 쓴다. 환불 스크립트 task 가 결제 확인 시각에 `REFUND_WINDOW_MS` 를 더해 채우고 `decideRefund` 가 이 함수를 쓰게 만든다.
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars -- 스텁이라 인자를 아직 읽지 않는다. 구현 task 가 채우면서 이 줄을 지운다.
export function refundWindowEndsAt(paymentConfirmedAt: Date): Date {
  return new Date(0);
}

/**
 * 168시간 경계 시각보다 1초 앞인, 기간의 마지막 시각이다. 지금은 스텁이라 인자를 읽지 않고 에포크 시각을 돌려준다.
 * `decideRefund` 는 이 함수를 아직 부르지 않는다. 환불 스크립트 task 가 경계 시각에서 1초를 빼 채운다.
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars -- 스텁이라 인자를 아직 읽지 않는다. 구현 task 가 채우면서 이 줄을 지운다.
export function refundWindowLastSecond(paymentConfirmedAt: Date): Date {
  return new Date(0);
}

export type RefundDecision =
  | { kind: "refund"; amount: number; inquiryAt: Date }
  | { kind: "reject"; reason: "opened"; openedAt: Date }
  | {
      kind: "reject";
      reason: "window_expired";
      paymentConfirmedAt: Date;
      windowEndsAt: Date;
      windowLastSecond: Date;
      inquiryAt: Date;
    };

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
    const windowLastSecond = new Date(windowEndsAt.getTime() - 1000);
    return { kind: "reject", reason: "window_expired", paymentConfirmedAt, windowEndsAt, windowLastSecond, inquiryAt };
  }
  return { kind: "refund", amount: purchase.amount, inquiryAt };
}
