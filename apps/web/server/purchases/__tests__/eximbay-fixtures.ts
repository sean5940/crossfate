/**
 * 엑심베이 구매 시험 도움 모듈이다 (ADR-0013 6절). 테스트 파일 꼴(`*.test.*`)이 아니다.
 * 스텁이 아니라 ADR 주석대로 실제 값을 낸다.
 */

import type { PaidPayment, PaymentLookup } from "@/server/payment/payment-lookup";
import type { PremiumProduct, PurchaseRecord } from "@/server/purchases/purchase-store";

/** 결제 확인 전 엑심베이 구매다. 결제 키는 따로 주지 않으면 `pay-<id>` 다. */
export function eximbayPendingRecord(input: {
  id: string;
  product: PremiumProduct;
  subjectId: string;
  paymentKey?: string;
}): PurchaseRecord {
  return {
    id: input.id,
    product: input.product,
    subjectId: input.subjectId,
    amount: 199,
    paymentKey: input.paymentKey ?? `pay-${input.id}`,
    paymentConfirmedAt: null,
    openedAt: null,
    refundedAt: null,
    refundInquiryAt: null,
    refundClaimedAt: null,
    payChannel: "eximbay",
    currency: "USD",
    settleFailure: null,
    settleCheckedAt: null,
  };
}

/** paymentId 로 결제를 찾고 없으면 null 을 낸다. `get` 에 넘어온 인자를 `calls` 에 쌓는다. */
export function createFakePaymentLookup(payments: readonly PaidPayment[]): PaymentLookup & { calls: string[] } {
  const calls: string[] = [];
  return {
    calls,
    get: async (paymentId) => {
      calls.push(paymentId);
      return payments.find((payment) => payment.paymentId === paymentId) ?? null;
    },
  };
}
