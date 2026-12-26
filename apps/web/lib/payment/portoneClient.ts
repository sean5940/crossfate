/** 포트원 V2 결제 조회. 서버 SDK 없이 fetch 한 번이다. */

import type { PortonePayment } from "./verify";

const RETRYABLE_STATUS = [401, 403, 408, 429];

export type FetchPaymentResult =
  | { ok: true; payment: PortonePayment }
  /** `missing` 은 포트원이 그런 결제가 없다고(404) 답한 때만 참이다. 읽지 못한 답과 가른다. */
  | { ok: false; retryable: boolean; missing?: true };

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
  // 인증 실패(API 비밀을 바꾸는 중)·요청 시간 초과·호출 한도는 나중에 나을 수 있다.
  // 이때 200 으로 넘기면 진짜 결제가 영영 열리지 않는다. 404 와 모양 오류만 다시 보내도 소용없다.
  if (response.status >= 500 || RETRYABLE_STATUS.includes(response.status)) {
    return { ok: false, retryable: true };
  }
  if (response.status === 404) return { ok: false, retryable: false, missing: true };
  if (!response.ok) return { ok: false, retryable: false };
  try {
    return { ok: true, payment: (await response.json()) as PortonePayment };
  } catch {
    return { ok: false, retryable: false };
  }
}
