/** 포트원 V2 결제 조회. 서버 SDK 없이 fetch 한 번이다. */

import type { PortonePayment } from "./verify";

export type FetchPaymentResult =
  | { ok: true; payment: PortonePayment }
  | { ok: false; retryable: boolean };

export async function fetchPayment(
  paymentId: string,
  apiSecret: string,
  fetchImpl: typeof fetch = fetch,
): Promise<FetchPaymentResult> {
  let response: Response;
  try {
    response = await fetchImpl(
      `https://api.portone.io/payments/${encodeURIComponent(paymentId)}`,
      { headers: { Authorization: `PortOne ${apiSecret}` } },
    );
  } catch {
    return { ok: false, retryable: true };
  }
  if (response.status >= 500) return { ok: false, retryable: true };
  if (!response.ok) return { ok: false, retryable: false };
  try {
    return { ok: true, payment: (await response.json()) as PortonePayment };
  } catch {
    return { ok: false, retryable: false };
  }
}
