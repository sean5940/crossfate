import { products } from "@crossfate/narrate";
import { describe, expect, it } from "vitest";

import type { AppLocale } from "@/i18n/config";
import { BLOCKED_COUNTRY_CODES } from "@/lib/geo/sale-region";
import {
  domesticPriceKrw,
  formatKrwDigits,
  formatOfferAmount,
  formatPriceLine,
  isOverseasKrwOffer,
  isOverseasSalesEnabled,
  overseasChargeNotice,
  OVERSEAS_PRICE_KRW,
  OVERSEAS_PRICE_USD_REFERENCE,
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
  salesOpen = true,
  overseasSales = true,
) {
  return resolveSaleOffer(saleContextFor({ country, locale, salesOpen, overseasSales }), product);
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

  // 판매 스위치(GLOBAL_SALES) × 해외 결제 스위치(OVERSEAS_SALES) 네 조합을 한국·해외·EU 접속으로 고정한다.
  // 판매 스위치가 꺼진 줄의 갈래는 한국어 화면 값이고 영어 화면은 접속 나라와 상관없이 locale_closed 다(ADR-0012 2절).
  describe.each([
    { salesOpen: false, overseasSales: false, kr: "domestic", us: "domestic", de: "domestic" },
    { salesOpen: false, overseasSales: true, kr: "domestic", us: "domestic", de: "domestic" },
    { salesOpen: true, overseasSales: false, kr: "domestic", us: "overseas_closed", de: "eu_uk" },
    { salesOpen: true, overseasSales: true, kr: "domestic", us: "overseas", de: "eu_uk" },
  ] as const)("판매 $salesOpen · 해외 결제 $overseasSales", ({ salesOpen, overseasSales, kr, us, de }) => {
    function verdict(country: string, locale: AppLocale): string {
      const offer = offerFor(country, locale, "luck-deep", salesOpen, overseasSales);
      if (offer.kind === "unavailable") return offer.reason;
      expect(offer.channel).toBe("domestic");
      expect(offer.currency).toBe("KRW");
      return offer.amount === OVERSEAS_PRICE_KRW ? "overseas" : "domestic";
    }

    it.each(LOCALES)("%s 화면의 한국·해외·EU 접속 판정이 표와 같다", (locale) => {
      if (!salesOpen && locale === "en") {
        for (const country of ["KR", "US", "DE"]) expect(verdict(country, locale), country).toBe("locale_closed");
        return;
      }
      expect(verdict("KR", locale)).toBe(kr);
      // 해외 결제를 열기 전 한국어 화면의 해외 접속은 영어판 전과 같이 국내로 판다
      expect(verdict("US", locale)).toBe(us === "overseas_closed" && locale === "ko" ? "domestic" : us);
      expect(verdict("DE", locale)).toBe(de);
    });
  });

  it("해외 결제 스위치를 넘기지 않으면 해외 접속은 판매 불가다", () => {
    const offer = resolveSaleOffer(saleContextFor({ country: "US", locale: "en", salesOpen: true }), "luck-deep");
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

  it.each(["DE", "GB", "US", "KR", null])("판매 스위치가 꺼지면 한국어 화면은 %s 접속도 국내 KRW 로 판다", (country) => {
    expect(offerFor(country, "ko", "luck-deep", false)).toEqual({
      kind: "sell",
      product: "luck-deep",
      channel: "domestic",
      currency: "KRW",
      amount: domesticPriceKrw("luck-deep"),
    });
  });

  it.each(["DE", "GB", "US", "KR", null])("판매 스위치가 꺼지면 영어 화면은 %s 접속도 locale_closed 로 팔지 않는다", (country) => {
    expect(offerFor(country, "en", "luck-deep", false)).toEqual({
      kind: "unavailable",
      product: "luck-deep",
      reason: "locale_closed",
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
    const ctx = saleContextFor({ country: " kr ", locale: "ko", salesOpen: true });
    expect(ctx.country).toBe("KR");
    expect(ctx.access).toBe("kr");
  });

  it.each(["XX", "T1", "", "korea", undefined, null])("나라 값이 %s 이면 null 이고 접속 갈래는 unknown 이다", (country) => {
    const ctx = saleContextFor({ country, locale: "en", salesOpen: true });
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

  it("해외 원화 영어 화면은 달러 참고 금액, 청구 원화 ₩2,900, 일회성 결제 문구다", () => {
    expect(formatPriceLine(overseas, "en")).toBe("About US$2, charged as ₩2,900 · One-time payment");
  });

  it("해외 원화 한국어 화면은 가격표 문구 대신 2,900원 줄을 내고 달러는 없다", () => {
    expect(formatPriceLine(overseas, "ko")).toBe("2,900원 · 한 번만 결제");
  });
});

describe("달러 참고 표시", () => {
  it("달러 참고 금액은 2,900원을 원/달러 1,320~1,610원으로 나눈 값과 10% 안에서 맞는다", () => {
    const usd = Number(OVERSEAS_PRICE_USD_REFERENCE.replace("US$", ""));
    expect(OVERSEAS_PRICE_USD_REFERENCE).toMatch(/^US\$\d+$/);
    // 상수 주석이 적은 환율 범위다. 범위 안에서 참고 금액과 10% 넘게 벌어지지 않아야 "about" 이 정직하다.
    for (const rate of [1320, 1400, 1610]) {
      expect(Math.abs(OVERSEAS_PRICE_KRW / rate - usd) / usd).toBeLessThan(0.1);
    }
  });

  it("해외 원화 판매만 해외 원화 판매로 본다", () => {
    for (const product of PRODUCTS) {
      expect(isOverseasKrwOffer(offerFor("US", "en", product))).toBe(true);
      expect(isOverseasKrwOffer(offerFor("US", "ko", product))).toBe(true);
      expect(isOverseasKrwOffer(offerFor("KR", "en", product))).toBe(false);
      expect(isOverseasKrwOffer(offerFor("US", "en", product, true, false))).toBe(false);
      expect(isOverseasKrwOffer(offerFor("DE", "en", product))).toBe(false);
      expect(isOverseasKrwOffer(offerFor("US", "en", product, false))).toBe(false);
    }
  });

  it("영어 금액 글은 문장 첫머리면 About, 가운데면 about 으로 시작한다", () => {
    const overseas = offerFor("US", "en", "luck-deep") as Sell;
    expect(formatOfferAmount(overseas, "en")).toBe("About US$2, charged as ₩2,900");
    expect(formatOfferAmount(overseas, "en", false)).toBe("about US$2, charged as ₩2,900");
    expect(formatOfferAmount(overseas, "ko")).toBe("2,900원");
  });

  it.each([
    { label: "KR 영어 국내 판매", country: "KR", locale: "en" as const, expected: "₩1,000" },
    { label: "KR 한국어 국내 판매", country: "KR", locale: "ko" as const, expected: "1,000원" },
    { label: "판매 스위치 끔 US 한국어", country: "US", locale: "ko" as const, expected: "1,000원", salesOpen: false },
  ])("$label 금액 글에는 달러가 없다", ({ country, locale, expected, salesOpen }) => {
    const offer = offerFor(country, locale, "luck-deep", salesOpen ?? true) as Sell;
    expect(formatOfferAmount(offer, locale)).toBe(expected);
  });

  it("엑심베이 USD 판매에는 달러 참고를 따로 붙이지 않는다", () => {
    const usd: Sell = { kind: "sell", product: "luck-deep", channel: "eximbay", currency: "USD", amount: 199 };
    expect(formatOfferAmount(usd, "en")).toBe("US$1.99");
    expect(overseasChargeNotice(usd, "en")).toBeNull();
  });

  it("해외 원화 판매의 환산 고지는 영어·한국어 모두 원화 청구 금액과 명세서 차이를 밝힌다", () => {
    expect(overseasChargeNotice(offerFor("US", "en", "match-deep"), "en")).toBe(
      "Your card is charged ₩2,900 (Korean won). Your card company converts it, so the amount on your statement may differ slightly. Your card may also add a foreign transaction fee.",
    );
    const ko = overseasChargeNotice(offerFor("US", "ko", "match-deep"), "ko");
    expect(ko).toContain("결제 금액은 원화 2,900원입니다.");
    expect(ko).toContain("명세서 금액이 조금 다를 수 있고");
    expect(ko).not.toContain("US$");
  });

  it.each([
    { label: "KR 접속", country: "KR", salesOpen: true, overseasSales: true },
    { label: "해외 결제 꺼짐 US 접속", country: "US", salesOpen: true, overseasSales: false },
    { label: "EU 접속", country: "DE", salesOpen: true, overseasSales: true },
    { label: "판매 스위치 끔", country: "US", salesOpen: false, overseasSales: true },
  ])("$label 은 환산 고지가 없다", ({ country, salesOpen, overseasSales }) => {
    for (const locale of LOCALES) {
      expect(overseasChargeNotice(offerFor(country, locale, "luck-deep", salesOpen, overseasSales), locale)).toBeNull();
    }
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
