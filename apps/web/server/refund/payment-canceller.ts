/**
 * 결제 취소 포트다 (ADR-0002 6절 `PaymentCanceller`·`getPaymentCanceller`).
 *
 * 포트원 V2 취소 요청을 한 번 보내고 응답을 성공과 실패 둘로 나눈다.
 * 요청 주소·헤더·본문은 scripts/ops/refund-adapters.mjs 의 cancelPayment 와 같다.
 * 한쪽을 고치면 다른 쪽도 본다.
 *
 * 응답 상태가 REQUESTED(포트원이 취소를 접수만 함)여도 취소 요청은 나간 것이라 성공으로 본다.
 * 비밀(PORTONE_API_SECRET)은 호출할 때마다 읽고 메시지에는 변수 이름만 싣는다.
 */

import type { Currency } from "@/server/payment/channel";

export interface PaymentCanceller {
  // currency 는 스텁 단계라 선택 칸이다(ADR-0013 6절은 필수). 환불 구현 task 가 필수로 조인다.
  cancel(input: { paymentKey: string; amount: number; currency?: Currency; reason: string }): Promise<{ ok: true } | { ok: false; message: string }>;
}

const PORTONE_BASE = "https://api.portone.io";

export function getPaymentCanceller(): PaymentCanceller {
  return {
    cancel: async ({ paymentKey, amount, reason }) => {
      const apiSecret = process.env.PORTONE_API_SECRET;
      if (!apiSecret) return { ok: false, message: "PORTONE_API_SECRET 이 비어 있다" };

      let response: Response;
      try {
        response = await fetch(`${PORTONE_BASE}/payments/${encodeURIComponent(paymentKey)}/cancel`, {
          method: "POST",
          headers: { Authorization: `PortOne ${apiSecret}`, "Content-Type": "application/json" },
          body: JSON.stringify({ reason, requester: "ADMIN", currentCancellableAmount: amount }),
          signal: AbortSignal.timeout(30000),
        });
      } catch {
        return { ok: false, message: "네트워크 오류" };
      }
      if (!response.ok) return { ok: false, message: `HTTP ${response.status}` };

      let body: { cancellation?: { status?: unknown } } | null;
      try {
        body = await response.json();
      } catch {
        return { ok: false, message: "응답 본문을 읽을 수 없다" };
      }
      const status = body?.cancellation?.status;
      if (status === "SUCCEEDED" || status === "REQUESTED") return { ok: true };
      return {
        ok: false,
        message: typeof status === "string" ? `취소 응답 상태 ${status}` : "취소 응답의 상태를 읽을 수 없다",
      };
    },
  };
}
