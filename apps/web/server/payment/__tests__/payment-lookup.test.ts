import { describe, expect, it } from "vitest";

import { createPortOneLookup, toPaidPayment } from "../payment-lookup";

function portoneResponse(body: unknown, status = 200): typeof fetch {
  return (async () => new Response(JSON.stringify(body), { status })) as typeof fetch;
}

describe("toPaidPayment", () => {
  it("결제 완료 응답은 결제 번호·상태·총액·통화를 그대로 옮긴다", () => {
    const result = toPaidPayment({ id: "pay-1", status: "PAID", amount: { total: 199 }, currency: "USD" }, "pay-1");

    expect(result).toEqual({ paymentId: "pay-1", status: "PAID", total: 199, currency: "USD" });
  });

  it("응답의 결제 번호가 조회한 번호와 다르면 null 을 낸다", () => {
    expect(toPaidPayment({ id: "pay-2", status: "PAID", amount: { total: 199 }, currency: "USD" }, "pay-1")).toBeNull();
  });

  it("총액이 숫자가 아니거나 통화가 없으면 null 을 낸다", () => {
    expect(toPaidPayment({ id: "pay-1", status: "PAID", currency: "USD" }, "pay-1")).toBeNull();
    expect(toPaidPayment({ id: "pay-1", status: "PAID", amount: { total: 199 } }, "pay-1")).toBeNull();
  });

  it("부분 취소처럼 모르는 상태는 OTHER 로 내려 결제 완료로 치지 않는다", () => {
    const result = toPaidPayment({ id: "pay-1", status: "PARTIAL_CANCELLED", amount: { total: 199 }, currency: "USD" }, "pay-1");

    expect(result?.status).toBe("OTHER");
  });

  it("소문자 통화는 대문자로 바꾸지 않고 그대로 싣는다", () => {
    const result = toPaidPayment({ id: "pay-1", status: "PAID", amount: { total: 199 }, currency: "usd" }, "pay-1");

    expect(result?.currency).toBe("usd");
  });
});

describe("createPortOneLookup", () => {
  it("포트원이 결제를 돌려주면 대조용 모양으로 옮겨 낸다", async () => {
    const lookup = createPortOneLookup("secret", portoneResponse({ id: "pay-1", status: "PAID", amount: { total: 99 }, currency: "USD" }));

    expect(await lookup.get("pay-1")).toEqual({ paymentId: "pay-1", status: "PAID", total: 99, currency: "USD" });
  });

  it("포트원 조회가 실패하면 null 을 낸다", async () => {
    const lookup = createPortOneLookup("secret", portoneResponse({}, 500));

    expect(await lookup.get("pay-1")).toBeNull();
  });
});
