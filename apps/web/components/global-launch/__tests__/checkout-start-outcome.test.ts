import { describe, expect, it } from "vitest";

import { checkoutStartOutcomeOf, checkoutStartOutcomeOfResult } from "@/components/global-launch/checkout-start-outcome";
import type { PortOneCheckoutParams } from "@/server/payment/checkout-params";

const CHECKOUT: PortOneCheckoutParams = {
  storeId: "store-test",
  channelKey: "channel-eximbay-test",
  paymentId: "pay-1",
  orderName: "상품",
  totalAmount: 199,
  currency: "USD",
  locale: "EN_US",
  redirectUrl: "/api/payment/return/en/luck-deep/res-1",
  customData: "",
};

describe("checkoutStartOutcomeOf", () => {
  it("결제 값이 있으면 ready 로 읽는다", () => {
    expect(checkoutStartOutcomeOf({ checkout: CHECKOUT })).toEqual({ kind: "ready", checkout: CHECKOUT });
  });

  it("error 와 rejectCode 가 있으면 그 code 로 rejected 다", () => {
    expect(checkoutStartOutcomeOf({ error: "막힘", rejectCode: "sale_unavailable" })).toEqual({
      kind: "rejected",
      code: "sale_unavailable",
    });
  });

  it("error 만 있으면 code 가 unknown 인 rejected 다", () => {
    expect(checkoutStartOutcomeOf({ error: "막힘" })).toEqual({ kind: "rejected", code: "unknown" });
  });

  it("결제 값도 error 도 없으면 unknown 인 rejected 다", () => {
    expect(checkoutStartOutcomeOf({})).toEqual({ kind: "rejected", code: "unknown" });
  });

  it("currency 칸이 없는 옛 모양의 결제 값은 ready 가 아니라 unknown 인 rejected 다", () => {
    const { currency: _currency, ...legacy } = CHECKOUT;
    expect(checkoutStartOutcomeOf({ checkout: legacy })).toEqual({ kind: "rejected", code: "unknown" });
  });
});

describe("checkoutStartOutcomeOfResult", () => {
  it("ready 결과는 purchaseId 를 빼고 결제 값만 ready 로 옮긴다", () => {
    expect(checkoutStartOutcomeOfResult({ status: "ready", purchaseId: "p1", checkout: CHECKOUT })).toEqual({
      kind: "ready",
      checkout: CHECKOUT,
    });
  });

  it("rejected 결과는 code 를 그대로 옮긴다", () => {
    expect(checkoutStartOutcomeOfResult({ status: "rejected", code: "channel_unavailable" })).toEqual({
      kind: "rejected",
      code: "channel_unavailable",
    });
  });
});
