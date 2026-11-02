import { findProduct } from "@crossfate/narrate";
import { describe, expect, it } from "vitest";

import type { SaleOffer } from "@/server/global-launch/sale-offer";
import { buildCheckoutParams } from "@/server/payment/checkout-params";
import {
  TEST_PORTONE_CONFIG,
  TEST_PORTONE_CONFIG_NO_EXIMBAY,
} from "@/server/payment/portone-config";

type Sell = Extract<SaleOffer, { kind: "sell" }>;

const DOMESTIC: Sell = { kind: "sell", product: "luck-deep", channel: "domestic", currency: "KRW", amount: 1000 };
const EXIMBAY: Sell = { kind: "sell", product: "match-deep", channel: "eximbay", currency: "USD", amount: 199 };

describe("buildCheckoutParams", () => {
  it("국내 요청은 이 에픽 전 CheckoutForm 이 보내던 칸과 값이 같다", () => {
    const params = buildCheckoutParams(
      { offer: DOMESTIC, paymentId: "pay-1", subjectId: "res 1", locale: "ko" },
      TEST_PORTONE_CONFIG,
    );
    expect(params).toEqual({
      storeId: "store-test",
      channelKey: "channel-domestic-test",
      paymentId: "pay-1",
      orderName: findProduct("luck-deep", "ko")?.name,
      totalAmount: 1000,
      currency: "KRW",
      payMethod: "CARD",
      customData: JSON.stringify({ p: "luck-deep", t: "res 1" }),
      redirectUrl: "/api/payment/return/ko/luck-deep/res%201",
    });
    expect(params).not.toHaveProperty("locale");
  });

  // 2026-11-01 부터 해외 판매도 국내 채널(KG이니시스) 원화 2,900원이다. 영어 화면이면 결제창을 영어로 연다.
  it("국내 채널의 영어 화면 요청은 결제창 언어를 EN_US 로 싣고 판매 제안 금액을 그대로 쓴다", () => {
    const overseas: Sell = { ...DOMESTIC, amount: 2900 };
    const params = buildCheckoutParams(
      { offer: overseas, paymentId: "pay-4", subjectId: "res 1", locale: "en" },
      TEST_PORTONE_CONFIG,
    );
    expect(params).toMatchObject({
      channelKey: "channel-domestic-test",
      totalAmount: 2900,
      currency: "KRW",
      payMethod: "CARD",
      locale: "EN_US",
      customData: JSON.stringify({ p: "luck-deep", t: "res 1" }),
    });
  });

  it.each([
    { locale: "en", expected: "EN_US" },
    { locale: "ko", expected: "KO_KR" },
  ] as const)("엑심베이 요청은 USD 199 이고 $locale 화면이면 $expected 다", ({ locale, expected }) => {
    const params = buildCheckoutParams(
      { offer: EXIMBAY, paymentId: "pay-2", subjectId: "m1", locale },
      TEST_PORTONE_CONFIG,
    );
    expect(params).toMatchObject({
      channelKey: "channel-eximbay-test",
      totalAmount: 199,
      currency: "USD",
      locale: expected,
      customData: "",
      redirectUrl: `/api/payment/return/${locale}/match-deep/m1`,
    });
    expect(params).not.toHaveProperty("payMethod");
  });

  it("엑심베이 채널 키가 null 이면 던진다", () => {
    expect(() =>
      buildCheckoutParams(
        { offer: EXIMBAY, paymentId: "pay-3", subjectId: "m1", locale: "en" },
        TEST_PORTONE_CONFIG_NO_EXIMBAY,
      ),
    ).toThrow();
  });
});
