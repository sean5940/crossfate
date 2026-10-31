import { fetchPayment } from "@/lib/payment/portoneClient";
import { readPaymentConfig } from "@/lib/payment/env";
import type { PortonePayment } from "@/lib/payment/verify";

export interface PaidPayment {
  paymentId: string;
  status: "PAID" | "FAILED" | "CANCELLED" | "READY" | "OTHER";
  total: number;
  currency: string;
}

export interface PaymentLookup {
  get(paymentId: string): Promise<PaidPayment | null>;
}

const KNOWN_STATUSES = ["PAID", "FAILED", "CANCELLED", "READY"] as const;

/**
 * 포트원 결제 응답을 대조에 쓰는 모양으로 옮긴다.
 * 결제 번호가 다르거나 금액·통화가 없으면 null 이다. 부분 취소 같은 나머지 상태는 `OTHER` 로 내려 결제 완료로 치지 않는다.
 * 통화는 대소문자를 바꾸지 않고 싣는다. 대조 쪽이 `USD` 와 글자 그대로 견준다.
 */
export function toPaidPayment(payment: PortonePayment, paymentId: string): PaidPayment | null {
  const total = payment.amount?.total;
  if (payment.id !== paymentId || typeof total !== "number" || typeof payment.currency !== "string") {
    return null;
  }
  const status = KNOWN_STATUSES.find((known) => known === payment.status) ?? "OTHER";
  return { paymentId, status, total, currency: payment.currency };
}

export function createPortOneLookup(apiSecret: string, fetchImpl?: typeof fetch): PaymentLookup {
  return {
    get: async (paymentId) => {
      const fetched = await fetchPayment(paymentId, apiSecret, fetchImpl);
      return fetched.ok ? toPaidPayment(fetched.payment, paymentId) : null;
    },
  };
}

export function getPaymentLookup(): PaymentLookup {
  const config = readPaymentConfig();
  return config.mode === "portone" ? createPortOneLookup(config.apiSecret) : { get: async () => null };
}
