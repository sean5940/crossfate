import { describe, expect, it } from "vitest";

import { formatRefundAmount, formatRefundOutcome, type RefundRunResult } from "@/server/refund/run-refund";

const RAN_AT = new Date("2026-11-02T01:00:00.000Z");

function refunded(extra: { currency?: "KRW" | "USD"; amount: number }): RefundRunResult {
  return {
    outcome: "refunded",
    purchaseId: "p-1",
    ranAt: RAN_AT,
    refundedAt: RAN_AT,
    inquiryAt: RAN_AT,
    ...extra,
  };
}

describe("환불 금액 표기", () => {
  it("원화 1000 은 1000원 으로 쓴다", () => {
    expect(formatRefundAmount(1000, "KRW")).toBe("1000원");
  });

  it("달러 199 는 US$1.99 로 쓴다", () => {
    expect(formatRefundAmount(199, "USD")).toBe("US$1.99");
  });
});

describe("환불 결과의 환불 줄", () => {
  const refundLine = (result: RefundRunResult) => formatRefundOutcome(result)[1];

  it("통화가 없는 환불 결과는 이전과 같은 원 단위 줄을 낸다", () => {
    expect(refundLine(refunded({ amount: 4900 }))).toBe("환불: 전액 4900원 취소 요청함");
  });

  it("원화 환불 결과는 원 단위 줄을 낸다", () => {
    expect(refundLine(refunded({ amount: 4900, currency: "KRW" }))).toBe("환불: 전액 4900원 취소 요청함");
  });

  it("달러 환불 결과는 US$ 단위 줄을 낸다", () => {
    expect(refundLine(refunded({ amount: 199, currency: "USD" }))).toBe("환불: 전액 US$1.99 취소 요청함");
  });
});
