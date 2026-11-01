import { products } from "@crossfate/narrate";
import { describe, expect, it } from "vitest";

import type { AppLocale } from "@/i18n/config";
import { BLOCKED_COUNTRY_CODES } from "@/lib/geo/sale-region";
import {
  domesticPriceKrw,
  formatKrwDigits,
  formatPriceLine,
  isOverseasSalesEnabled,
  OVERSEAS_PRICE_KRW,
  resolveSaleOffer,
  saleContextFor,
  type SaleOffer,
} from "@/server/global-launch/sale-offer";
import type { PremiumProduct } from "@/server/purchases/purchase-store";

const PRODUCTS: PremiumProduct[] = ["luck-deep", "match-deep"];
const LOCALES: AppLocale[] = ["en", "ko"];

type Sell = Extract<SaleOffer, { kind: "sell" }>;

function offerFor(
  country: string | null,
  locale: AppLocale,
  product: PremiumProduct,
  globalLaunch = true,
  overseasSales = true,
) {
  return resolveSaleOffer(saleContextFor({ country, locale, globalLaunch, overseasSales }), product);
}

describe("resolveSaleOffer", () => {
  it.each(PRODUCTS.flatMap((product) => LOCALES.map((locale) => ({ product, locale }))))(
    "$product $locale 에서 해외 접속은 국내와 같은 KG이니시스 채널로 원화 2,900원에 판다",
    ({ product, locale }) => {
      expect(offerFor("US", locale, product)).toEqual({
        kind: "sell",
        product,
        channel: "domestic",
        currency: "KRW",
        amount: 2900,
      });
      expect(OVERSEAS_PRICE_KRW).toBe(2900);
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

  it("나라를 모르면 영어 화면은 해외 원화 2,900원으로 판다", () => {
    const offer = offerFor(null, "en", "luck-deep") as Sell;
    expect(offer.channel).toBe("domestic");
    expect(offer.currency).toBe("KRW");
    expect(offer.amount).toBe(OVERSEAS_PRICE_KRW);
  });

  // 영어판 스위치(GLOBAL_LAUNCH) × 해외 결제 스위치(OVERSEAS_SALES) 네 조합을 한국·해외·EU 접속으로 고정한다.
  describe.each([
    { globalLaunch: false, overseasSales: false, kr: "domestic", us: "domestic", de: "domestic" },
    { globalLaunch: false, overseasSales: true, kr: "domestic", us: "domestic", de: "domestic" },
    { globalLaunch: true, overseasSales: false, kr: "domestic", us: "overseas_closed", de: "eu_uk" },
    { globalLaunch: true, overseasSales: true, kr: "domestic", us: "overseas", de: "eu_uk" },
  ] as const)("영어판 $globalLaunch · 해외 결제 $overseasSales", ({ globalLaunch, overseasSales, kr, us, de }) => {
    function verdict(country: string, locale: AppLocale): string {
      const offer = offerFor(country, locale, "luck-deep", globalLaunch, overseasSales);
      if (offer.kind === "unavailable") return offer.reason;
      expect(offer.channel).toBe("domestic");
      expect(offer.currency).toBe("KRW");
      return offer.amount === OVERSEAS_PRICE_KRW ? "overseas" : "domestic";
    }

    it.each(LOCALES)("%s 화면의 한국·해외·EU 접속 판정이 표와 같다", (locale) => {
      expect(verdict("KR", locale)).toBe(kr);
      // 해외 결제를 열기 전 한국어 화면의 해외 접속은 영어판 전과 같이 국내로 판다
      expect(verdict("US", locale)).toBe(us === "overseas_closed" && locale === "ko" ? "domestic" : us);
      expect(verdict("DE", locale)).toBe(de);
    });
  });

  it("해외 결제 스위치를 넘기지 않으면 해외 접속은 판매 불가다", () => {
    const offer = resolveSaleOffer(saleContextFor({ country: "US", locale: "en", globalLaunch: true }), "luck-deep");
    expect(offer).toEqual({ kind: "unavailable", product: "luck-deep", reason: "overseas_closed" });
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

  const overseas: Sell = { kind: "sell", product: "luck-deep", channel: "domestic", currency: "KRW", amount: 2900 };

  it("해외 원화 영어 화면은 ₩2,900 과 일회성 결제 문구다", () => {
    expect(formatPriceLine(overseas, "en")).toBe("₩2,900 · One-time payment");
  });

  it("해외 원화 한국어 화면은 가격표 문구 대신 2,900원 줄을 낸다", () => {
    expect(formatPriceLine(overseas, "ko")).toBe("2,900원 · 한 번만 결제");
  });
});

describe("isOverseasSalesEnabled", () => {
  it.each([
    { value: "on", expected: true },
    { value: "ON", expected: false },
    { value: "1", expected: false },
    { value: "", expected: false },
    { value: undefined, expected: false },
  ])("OVERSEAS_SALES=$value 이면 $expected", ({ value, expected }) => {
    expect(isOverseasSalesEnabled({ OVERSEAS_SALES: value })).toBe(expected);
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
