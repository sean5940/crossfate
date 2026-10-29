// 스텁(TASK-0a). 몸체는 구현 task 가 채운다. 시그니처는 ADR-0012 6절 그대로.
import type { PortOneCheckoutParams } from "@/server/payment/checkout-params";

export type PaymentWindowResult =
  | { kind: "paid"; paymentId: string }
  | { kind: "failed"; code: string }
  | { kind: "cancelled" };

export interface PaymentWindowOpener {
  open(params: PortOneCheckoutParams): Promise<PaymentWindowResult>;
}

export function getPaymentWindowOpener(): PaymentWindowOpener {
  return { open: async () => ({ kind: "cancelled" }) };
}
