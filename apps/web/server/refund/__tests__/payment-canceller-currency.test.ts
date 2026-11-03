import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { PaymentLookup } from "@/server/payment/payment-lookup";
import { getPaymentCanceller } from "@/server/refund/payment-canceller";

const FAKE_SECRET = "test-secret-do-not-leak";
const USD_REQUEST = { paymentKey: "pay_usd", amount: 199, currency: "USD" as const, reason: "고객 환불" };

// 바깥으로 나가는 호출은 전역 fetch 와 결제 조회기 둘이다. 둘 다 대역으로 바꾸고 실제 네트워크는 부르지 않는다.
const fetchMock = vi.fn();

function lookupReturning(currency: string | null): PaymentLookup & { get: ReturnType<typeof vi.fn> } {
  return {
    get: vi.fn(async (paymentId: string) =>
      currency === null ? null : { paymentId, status: "PAID" as const, total: 199, currency },
    ),
  };
}

beforeEach(() => {
  fetchMock.mockReset();
  fetchMock.mockResolvedValue(new Response(JSON.stringify({ cancellation: { status: "SUCCEEDED" } }), { status: 200 }));
  vi.stubGlobal("fetch", fetchMock);
  vi.stubEnv("PORTONE_API_SECRET", FAKE_SECRET);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("달러 취소 전 결제 통화 확인", () => {
  it("결제 통화가 USD 로 구매 기록과 같으면 취소 요청을 한 번 보낸다", async () => {
    const lookup = lookupReturning("USD");

    const result = await getPaymentCanceller({ lookup }).cancel(USD_REQUEST);

    expect(result).toEqual({ ok: true });
    expect(lookup.get).toHaveBeenCalledWith("pay_usd");
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("결제 통화가 KRW 로 구매 기록과 다르면 취소 요청을 보내지 않고 두 통화를 밝힌 실패를 돌려준다", async () => {
    const result = await getPaymentCanceller({ lookup: lookupReturning("KRW") }).cancel(USD_REQUEST);

    expect(fetchMock).not.toHaveBeenCalled();
    expect(result).toEqual({ ok: false, message: "결제 통화가 구매 기록과 다르다 (기록 USD, 결제 KRW)" });
  });

  it("결제를 찾지 못하면 취소 요청을 보내지 않고 통화를 확인하지 못했다는 실패를 돌려준다", async () => {
    const result = await getPaymentCanceller({ lookup: lookupReturning(null) }).cancel(USD_REQUEST);

    expect(fetchMock).not.toHaveBeenCalled();
    expect(result).toEqual({ ok: false, message: "결제 통화를 확인하지 못했다" });
  });

  it("결제 조회가 오류를 던지면 취소 요청을 보내지 않고 메시지에 비밀 없이 실패를 돌려준다", async () => {
    const lookup: PaymentLookup = {
      get: async () => {
        throw new Error(`연결 끊김 ${FAKE_SECRET}`);
      },
    };

    const result = await getPaymentCanceller({ lookup }).cancel(USD_REQUEST);

    expect(fetchMock).not.toHaveBeenCalled();
    expect(result).toEqual({ ok: false, message: "결제 통화를 확인하지 못했다" });
    expect(JSON.stringify(result)).not.toContain(FAKE_SECRET);
  });

  it("비밀이 비어 있으면 결제 조회 없이 변수 이름을 밝힌 실패를 돌려준다", async () => {
    vi.stubEnv("PORTONE_API_SECRET", "");
    const lookup = lookupReturning("USD");

    const result = await getPaymentCanceller({ lookup }).cancel(USD_REQUEST);

    expect(lookup.get).not.toHaveBeenCalled();
    expect(result).toEqual({ ok: false, message: "PORTONE_API_SECRET 이 비어 있다" });
  });

  it("원화 취소는 결제 조회 없이 취소 요청을 한 번 보낸다", async () => {
    const lookup = lookupReturning("USD");

    const result = await getPaymentCanceller({ lookup }).cancel({ ...USD_REQUEST, amount: 4900, currency: "KRW" });

    expect(result).toEqual({ ok: true });
    expect(lookup.get).not.toHaveBeenCalled();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
