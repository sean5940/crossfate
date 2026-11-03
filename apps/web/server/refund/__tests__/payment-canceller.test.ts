import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { getPaymentCanceller } from "@/server/refund/payment-canceller";

const FAKE_SECRET = "test-secret-do-not-leak";
const REQUEST = { paymentKey: "pay_1", amount: 4900, currency: "KRW" as const, reason: "고객 환불" };

// 바깥으로 나가는 호출은 전역 fetch 하나뿐이라 그것만 바꾼다. 실제 네트워크는 부르지 않는다.
const fetchMock = vi.fn();

function cancellationResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status });
}

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
  vi.stubEnv("PORTONE_API_SECRET", FAKE_SECRET);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("취소 응답 상태", () => {
  // SUCCEEDED 는 성공 기준이다. 이 표에서 볼 것은 REQUESTED(포트원이 접수만 함)를 성공으로 보는지다.
  // 실패는 FAILED 와 상태 칸이 아예 없는 응답으로 본다.
  const cases = [
    { name: "취소 응답 상태가 SUCCEEDED 이면 성공을 돌려준다", body: { cancellation: { status: "SUCCEEDED" } }, expected: { ok: true } },
    { name: "취소 응답 상태가 REQUESTED(접수만 됨)이면 성공을 돌려준다", body: { cancellation: { status: "REQUESTED" } }, expected: { ok: true } },
    {
      name: "취소 응답 상태가 FAILED 이면 그 상태를 밝힌 실패를 돌려준다",
      body: { cancellation: { status: "FAILED" } },
      expected: { ok: false, message: "취소 응답 상태 FAILED" },
    },
    {
      name: "취소 응답에 상태가 없으면 상태를 읽을 수 없다는 실패를 돌려준다",
      body: {},
      expected: { ok: false, message: "취소 응답의 상태를 읽을 수 없다" },
    },
  ];

  it.each(cases)("$name", async ({ body, expected }) => {
    fetchMock.mockResolvedValue(cancellationResponse(body));

    expect(await getPaymentCanceller().cancel(REQUEST)).toEqual(expected);
  });
});

describe("취소 요청", () => {
  it("취소를 요청하면 포트원 취소 주소로 결제 키를 인코딩해 POST 하며 비밀은 헤더에 사유와 금액은 본문에 싣는다", async () => {
    fetchMock.mockResolvedValue(cancellationResponse({ cancellation: { status: "SUCCEEDED" } }));

    await getPaymentCanceller().cancel({ ...REQUEST, paymentKey: "pay/1 가" });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe("https://api.portone.io/payments/pay%2F1%20%EA%B0%80/cancel");
    expect(init.method).toBe("POST");
    expect(init.headers).toEqual({ Authorization: `PortOne ${FAKE_SECRET}`, "Content-Type": "application/json" });
    expect(JSON.parse(init.body as string)).toEqual({ reason: "고객 환불", requester: "ADMIN", currentCancellableAmount: 4900 });
  });

  // 두 행 모두 실패를 돌려주고 메시지에 비밀이 없어야 한다. 앞의 행은 HTTP 상태가 본문보다 먼저 판정되는지도 본다.
  const failures = [
    {
      name: "HTTP 500 이면 본문이 SUCCEEDED 여도 실패를 돌려주고 메시지에 비밀이 없다",
      arrange: () => fetchMock.mockResolvedValue(cancellationResponse({ cancellation: { status: "SUCCEEDED" } }, 500)),
      message: "HTTP 500",
    },
    {
      name: "네트워크 오류로 fetch 가 오류를 던지면 실패를 돌려주고 메시지에 비밀이 없다",
      arrange: () => fetchMock.mockRejectedValue(new Error("연결 끊김")),
      message: "네트워크 오류",
    },
  ];

  it.each(failures)("$name", async ({ arrange, message }) => {
    arrange();

    const result = await getPaymentCanceller().cancel(REQUEST);

    expect(result).toEqual({ ok: false, message });
    expect(JSON.stringify(result)).not.toContain(FAKE_SECRET);
  });
});

describe("비밀 누락", () => {
  const missing = [
    { name: "PORTONE_API_SECRET 이 비어 있으면 포트원을 부르지 않고 변수 이름을 밝힌 실패를 돌려준다", value: "" },
    { name: "PORTONE_API_SECRET 이 설정돼 있지 않으면 포트원을 부르지 않고 변수 이름을 밝힌 실패를 돌려준다", value: undefined },
  ];

  it.each(missing)("$name", async ({ value }) => {
    vi.stubEnv("PORTONE_API_SECRET", value);
    fetchMock.mockResolvedValue(cancellationResponse({ cancellation: { status: "SUCCEEDED" } }));

    const result = await getPaymentCanceller().cancel(REQUEST);

    expect(fetchMock).not.toHaveBeenCalled();
    expect(result).toEqual({ ok: false, message: "PORTONE_API_SECRET 이 비어 있다" });
  });
});
