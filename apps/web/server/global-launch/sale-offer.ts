// 시그니처는 ADR-0012 6절 그대로.
import { products } from "@crossfate/narrate";

import type { AppLocale } from "@/i18n/config";
import { classifyAccess, normalizeCountry, type AccessKind } from "@/lib/geo/sale-region";
import { formatMajorAmount, type Currency, type PayChannel } from "@/server/payment/channel";
import type { PremiumProduct } from "@/server/purchases/purchase-store";

export interface SaleContext {
  access: AccessKind;
  country: string | null;
  locale: AppLocale;
  globalLaunch: boolean;
}

export type SaleOffer =
  | { kind: "sell"; product: PremiumProduct; channel: PayChannel; currency: Currency; amount: number }
  | { kind: "unavailable"; product: PremiumProduct; reason: "eu_uk" | "blocked" };

export const USD_PRICE_MINOR = 199;

/** 국내 가격은 상품 가격표에서 읽는다. 가격은 언어와 상관없다. */
export function domesticPriceKrw(product: PremiumProduct): number {
  return products("ko")[product].price;
}

export function saleContextFor(input: {
  country: string | null | undefined;
  locale: AppLocale;
  globalLaunch: boolean;
}): SaleContext {
  return {
    access: classifyAccess(input.country),
    country: normalizeCountry(input.country),
    locale: input.locale,
    globalLaunch: input.globalLaunch,
  };
}

/** 스위치가 꺼졌으면 어느 갈래든 국내 KRW 로 판다. 켜졌으면 ADR-0012 2절 표를 따른다. */
export function resolveSaleOffer(ctx: SaleContext, product: PremiumProduct): SaleOffer {
  const domestic: SaleOffer = {
    kind: "sell",
    product,
    channel: "domestic",
    currency: "KRW",
    amount: domesticPriceKrw(product),
  };
  if (!ctx.globalLaunch) return domestic;

  switch (ctx.access) {
    case "eu_uk":
      return { kind: "unavailable", product, reason: "eu_uk" };
    case "blocked":
      return { kind: "unavailable", product, reason: "blocked" };
    case "kr":
      return domestic;
    case "unknown":
      if (ctx.locale === "ko") return domestic;
      break;
    case "overseas":
      break;
  }
  return { kind: "sell", product, channel: "eximbay", currency: "USD", amount: USD_PRICE_MINOR };
}

export function formatPriceLine(offer: Extract<SaleOffer, { kind: "sell" }>, locale: AppLocale): string | null {
  if (offer.currency === "USD") {
    const price = formatPrice("USD", offer.amount, locale);
    return locale === "ko" ? `${price} · 한 번만 결제` : `${price} · One-time payment`;
  }
  return locale === "ko" ? null : `${formatPrice("KRW", offer.amount, locale)} · One-time payment`;
}

/**
 * 사전 문장에 박힌 국내 원화 가격(en "₩1,000")을 판매 제안 가격으로 바꾼다. 결과 화면 궁합 안내 줄이 쓴다.
 * 사전은 아홉 언어가 같은 자리 표시를 지켜야 해서(`scripts/i18n/check-locale`) 가격 자리를 따로 두지 않았다.
 * USD 로 팔 때만 바꾸고 국내 판매·판매 불가(EU·영국)·스위치 끔은 문장을 그대로 돌려준다.
 */
export function withOfferPrice(text: string, offer: SaleOffer, locale: AppLocale): string {
  if (offer.kind !== "sell" || offer.currency !== "USD") return text;
  return text.replace(formatPrice("KRW", domesticPriceKrw(offer.product), locale), formatPrice("USD", offer.amount, locale));
}

/**
 * 최소 단위 정수 금액 하나를 화면 표기로 옮긴다. 판매 제안 가격 줄과 계약 내용(영수증) 금액이 함께 쓴다.
 * USD 는 언어와 상관없이 "US$1.99" 다. KRW 는 한국어면 "1,000원" 이고 그 밖의 언어면 "₩1,000" 이다.
 */
export function formatPrice(currency: Currency, amount: number, locale: string): string {
  if (currency === "USD") return `US$${formatMajorAmount("USD", amount)}`;
  return locale === "ko" ? `${formatKrwDigits(amount)}원` : `₩${formatKrwDigits(amount)}`;
}

/** 뒤에서부터 세 자리마다 쉼표를 넣는다. Intl 은 서버와 브라우저 결과가 갈릴 수 있어 쓰지 않는다. */
export function formatKrwDigits(amount: number): string {
  return String(amount).replace(/\B(?=(\d{3})+$)/g, ",");
}
