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
import type { PaymentLookup } from "@/server/payment/payment-lookup";

export interface PaymentCanceller {
  cancel(input: { paymentKey: string; amount: number; currency: Currency; reason: string }): Promise<{ ok: true } | { ok: false; message: string }>;
}

const PORTONE_BASE = "https://api.portone.io";

export function getPaymentCanceller(deps: { lookup?: PaymentLookup } = {}): PaymentCanceller {
  return {
    cancel: async ({ paymentKey, amount, currency, reason }) => {
      const apiSecret = process.env.PORTONE_API_SECRET;
      if (!apiSecret) return { ok: false, message: "PORTONE_API_SECRET 이 비어 있다" };

      // 달러 취소는 보내기 전에 포트원이 아는 결제 통화와 구매 기록의 통화가 같은지 본다.
      // payment-lookup 은 Cloudflare 설정 모듈을 끌어오므로 이 갈래에서만 불러온다.
      if (currency !== "KRW") {
        let paid;
        try {
          const lookup = deps.lookup ?? (await import("@/server/payment/payment-lookup")).createPortOneLookup(apiSecret);
          paid = await lookup.get(paymentKey);
        } catch {
          return { ok: false, message: "결제 통화를 확인하지 못했다" };
        }
        if (paid === null) return { ok: false, message: "결제 통화를 확인하지 못했다" };
        if (paid.currency !== currency) {
          return { ok: false, message: `결제 통화가 구매 기록과 다르다 (기록 ${currency}, 결제 ${paid.currency})` };
        }
      }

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
