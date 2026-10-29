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
    const price = `US$${formatMajorAmount("USD", offer.amount)}`;
    return locale === "ko" ? `${price} · 한 번만 결제` : `${price} · One-time payment`;
  }
  return locale === "ko" ? null : `₩${formatKrwDigits(offer.amount)} · One-time payment`;
}

/** 뒤에서부터 세 자리마다 쉼표를 넣는다. Intl 은 서버와 브라우저 결과가 갈릴 수 있어 쓰지 않는다. */
export function formatKrwDigits(amount: number): string {
  return String(amount).replace(/\B(?=(\d{3})+$)/g, ",");
}
