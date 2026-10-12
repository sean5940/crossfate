/**
 * 결제 취소 포트다 (ADR-0002 6절 `PaymentCanceller`·`getPaymentCanceller`).
 *
 * 지금은 스텁이다. 실수로 연결돼도 환불이 일어나지 않도록 `cancel` 은 늘 실패를 돌려준다.
 * 기존 결제 대행사 클라이언트에 붙이는 일은 구현 task 가 한다.
 */

export interface PaymentCanceller {
  cancel(input: { paymentKey: string; amount: number; reason: string }): Promise<{ ok: true } | { ok: false; message: string }>;
}

export function getPaymentCanceller(): PaymentCanceller {
  return {
    cancel: async () => ({ ok: false, message: "" }),
  };
}
