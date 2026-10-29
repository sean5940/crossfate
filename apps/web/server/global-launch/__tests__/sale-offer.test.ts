import { products } from "@crossfate/narrate";
import { describe, expect, it } from "vitest";

import type { AppLocale } from "@/i18n/config";
import { BLOCKED_COUNTRY_CODES } from "@/lib/geo/sale-region";
import {
  domesticPriceKrw,
  formatKrwDigits,
  formatPriceLine,
  resolveSaleOffer,
  saleContextFor,
  type SaleOffer,
} from "@/server/global-launch/sale-offer";
import type { PremiumProduct } from "@/server/purchases/purchase-store";

const PRODUCTS: PremiumProduct[] = ["luck-deep", "match-deep"];
const LOCALES: AppLocale[] = ["en", "ko"];

type Sell = Extract<SaleOffer, { kind: "sell" }>;

function offerFor(country: string | null, locale: AppLocale, product: PremiumProduct, globalLaunch = true) {
  return resolveSaleOffer(saleContextFor({ country, locale, globalLaunch }), product);
}

describe("resolveSaleOffer", () => {
  it.each(PRODUCTS.flatMap((product) => LOCALES.map((locale) => ({ product, locale }))))(
    "$product $locale 에서 해외 접속은 엑심베이 USD 199 로 판다",
    ({ product, locale }) => {
      expect(offerFor("US", locale, product)).toEqual({
        kind: "sell",
        product,
        channel: "eximbay",
        currency: "USD",
        amount: 199,
      });
    },
  );

  it.each(PRODUCTS.flatMap((product) => LOCALES.map((locale) => ({ product, locale }))))(
    "$product $locale 에서 한국 접속은 국내 KRW 로 판다",
    ({ product, locale }) => {
      expect(offerFor("KR", locale, product)).toEqual({
        kind: "sell",
        product,
        channel: "domestic",
        currency: "KRW",
        amount: domesticPriceKrw(product),
      });
    },
  );

  it("나라를 모르면 영어 화면은 엑심베이 USD 로 판다", () => {
    const offer = offerFor(null, "en", "luck-deep") as Sell;
    expect(offer.channel).toBe("eximbay");
    expect(offer.currency).toBe("USD");
  });

  it("나라를 모르면 한국어 화면은 국내 KRW 로 판다", () => {
    const offer = offerFor(null, "ko", "luck-deep") as Sell;
    expect(offer.channel).toBe("domestic");
    expect(offer.currency).toBe("KRW");
  });

  it.each(LOCALES)("%s 화면에서 EU·영국 접속은 eu_uk 로 판매 불가다", (locale) => {
    expect(offerFor("DE", locale, "match-deep")).toEqual({
      kind: "unavailable",
      product: "match-deep",
      reason: "eu_uk",
    });
  });

  it.each(LOCALES)("%s 화면에서 막는 나라 접속은 blocked 로 판매 불가다", (locale) => {
    const country = BLOCKED_COUNTRY_CODES[0] ?? null;
    expect(offerFor(country, locale, "match-deep")).toEqual({
      kind: "unavailable",
      product: "match-deep",
      reason: "blocked",
    });
  });

  it.each(["DE", "GB", "US", null])("스위치가 꺼지면 %s 접속도 국내 KRW 로 판다", (country) => {
    expect(offerFor(country, "en", "luck-deep", false)).toEqual({
      kind: "sell",
      product: "luck-deep",
      channel: "domestic",
      currency: "KRW",
      amount: domesticPriceKrw("luck-deep"),
    });
  });
});

describe("domesticPriceKrw", () => {
  it.each(PRODUCTS)("%s 가격은 한국어 상품표 가격과 같다", (product) => {
    expect(domesticPriceKrw(product)).toBe(products("ko")[product].price);
  });
});

describe("saleContextFor", () => {
  it("소문자 나라 코드는 대문자로 바꾼다", () => {
    const ctx = saleContextFor({ country: " kr ", locale: "ko", globalLaunch: true });
    expect(ctx.country).toBe("KR");
    expect(ctx.access).toBe("kr");
  });

  it.each(["XX", "T1", "", "korea", undefined, null])("나라 값이 %s 이면 null 이고 접속 갈래는 unknown 이다", (country) => {
    const ctx = saleContextFor({ country, locale: "en", globalLaunch: true });
    expect(ctx.country).toBeNull();
    expect(ctx.access).toBe("unknown");
  });
});

describe("formatPriceLine", () => {
  const usd: Sell = { kind: "sell", product: "luck-deep", channel: "eximbay", currency: "USD", amount: 199 };
  const krw: Sell = { kind: "sell", product: "luck-deep", channel: "domestic", currency: "KRW", amount: 1000 };

  it("USD 영어 화면은 달러 가격과 일회성 결제 문구다", () => {
    expect(formatPriceLine(usd, "en")).toBe("US$1.99 · One-time payment");
  });

  it("USD 한국어 화면은 달러 가격과 한 번만 결제 문구다", () => {
    expect(formatPriceLine(usd, "ko")).toBe("US$1.99 · 한 번만 결제");
  });

  it("KRW 영어 화면은 쉼표를 넣은 원화 가격과 일회성 결제 문구다", () => {
    expect(formatPriceLine(krw, "en")).toBe("₩1,000 · One-time payment");
  });

  it("KRW 한국어 화면은 가격 줄이 없다", () => {
    expect(formatPriceLine(krw, "ko")).toBeNull();
  });
});

describe("formatKrwDigits", () => {
  it.each([
    { amount: 0, expected: "0" },
    { amount: 999, expected: "999" },
    { amount: 1000, expected: "1,000" },
    { amount: 1234567, expected: "1,234,567" },
  ])("$amount 원은 $expected 로 적는다", ({ amount, expected }) => {
    expect(formatKrwDigits(amount)).toBe(expected);
  });
});
