import { describe, expect, it } from "vitest";

import { isTestPayment } from "@/server/metrics/test-payment";

describe("isTestPayment", () => {
  it("999원이면 상한과 같으므로 테스트 결제다", () => {
    expect(isTestPayment({ amount: 999, currency: "KRW" })).toBe(true);
  });

  it("실판매가 1000원이면 실구매라 테스트 결제가 아니다", () => {
    expect(isTestPayment({ amount: 1000, currency: "KRW" })).toBe(false);
  });

  it("운영 확인에 쓰던 100원 결제는 테스트 결제다", () => {
    expect(isTestPayment({ amount: 100, currency: "KRW" })).toBe(true);
  });

  it("상한이 없는 통화는 금액이 작아도 테스트 결제가 아니다", () => {
    expect(isTestPayment({ amount: 100, currency: "USD" })).toBe(false);
  });

  it("객체가 물려받은 이름의 통화는 테스트 결제가 아니다", () => {
    expect(isTestPayment({ amount: 0, currency: "toString" })).toBe(false);
  });
});
