// 스텁(TASK-0a). 몸체는 구현 task 가 채운다. 시그니처는 ADR-0013 6절 그대로.
export interface PaidPayment {
  paymentId: string;
  status: "PAID" | "FAILED" | "CANCELLED" | "READY" | "OTHER";
  total: number;
  currency: string;
}

export interface PaymentLookup {
  get(paymentId: string): Promise<PaidPayment | null>;
}

export function getPaymentLookup(): PaymentLookup {
  return { get: async () => null };
}
