import { describe, expect, it } from "vitest";

import { isTestPayment } from "@/server/metrics/test-payment";

describe("isTestPayment", () => {
  it("1000원이면 상한과 같으므로 테스트 결제다", () => {
    expect(isTestPayment({ amount: 1000, currency: "KRW" })).toBe(true);
  });

  it("1001원이면 테스트 결제가 아니다", () => {
    expect(isTestPayment({ amount: 1001, currency: "KRW" })).toBe(false);
  });

  it("상한이 없는 통화는 금액이 작아도 테스트 결제가 아니다", () => {
    expect(isTestPayment({ amount: 100, currency: "USD" })).toBe(false);
  });

  it("객체가 물려받은 이름의 통화는 테스트 결제가 아니다", () => {
    expect(isTestPayment({ amount: 0, currency: "toString" })).toBe(false);
  });
});
