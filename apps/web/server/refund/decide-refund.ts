/**
 * 환불 판정이다 (ADR-0002 6절 `decideRefund`).
 *
 * 쓰기 없이 판정만 한다. 입력 오류를 거절보다 먼저 보고, 그다음 열람, 그다음 환불 기간 순서다.
 * 환불 기간은 결제 확인 시각의 한국 날짜에 8일을 더한 날 00:00:00 KST 에 끝난다. 끝 시각 정각부터는 기간 밖이다.
 * 결제 확인 전이거나 이미 환불했거나 문의 시각이 결제 확인보다 이르면 `RefundInputError` 를 던진다.
 * 열람 시각이 있으면 문의 시각과 견주지 않고 `opened` 로 거절한다. 처리 중 표시(`refundClaimedAt`)는 보지 않고 선점 단계에서 걸러낸다.
 * 문의 시각이 시계보다 뒤인지는 이 함수가 시계를 받지 않으므로 호출하는 쪽이 본다.
 */

import type { Currency } from "@/server/payment/channel";
import type { PurchaseRecord } from "@/server/purchases/purchase-store";
import { formatKst } from "@/server/time";

// 한국 시간은 서머타임이 없어 오프셋이 고정이다. 실행 환경의 시간대를 읽지 않으려고 `Date` 의 지역 시간 메서드 대신 이 상수와 밀리초 산술만 쓴다.
const KST_OFFSET_MS = 9 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * 환불 기간이 끝나는 시각이다. 결제 확인 시각의 한국 날짜에 8일을 더한 날 00:00:00 KST 다.
 * 이 시각 정각부터는 기간 밖이다. 문의가 이 시각보다 이르면 환불이다.
 * 결제 확인이 한국 시각 자정 정각이면 그날을 결제 확인 날짜로 센다.
 */
export function refundWindowEndsAt(paymentConfirmedAt: Date): Date {
  const kstDayStartMs = Math.floor((paymentConfirmedAt.getTime() + KST_OFFSET_MS) / DAY_MS) * DAY_MS - KST_OFFSET_MS;
  return new Date(kstDayStartMs + 8 * DAY_MS);
}

/** 환불 기간의 마지막 시각이다. 끝 시각보다 1초 앞이다. 판정에는 쓰지 않고 사람이 읽는 출력에만 적는다. */
export function refundWindowLastSecond(paymentConfirmedAt: Date): Date {
  return new Date(refundWindowEndsAt(paymentConfirmedAt).getTime() - 1000);
}

export type RefundDecision =
  // currency 는 스텁 단계라 선택 칸이다(ADR-0013 6절은 필수). 환불 구현 task 가 필수로 조인다.
  | { kind: "refund"; amount: number; currency?: Currency; inquiryAt: Date }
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
  const windowEndsAt = refundWindowEndsAt(paymentConfirmedAt);
  if (inquiryAt.getTime() >= windowEndsAt.getTime()) {
    const windowLastSecond = refundWindowLastSecond(paymentConfirmedAt);
    return { kind: "reject", reason: "window_expired", paymentConfirmedAt, windowEndsAt, windowLastSecond, inquiryAt };
  }
  return { kind: "refund", amount: purchase.amount, inquiryAt };
}
