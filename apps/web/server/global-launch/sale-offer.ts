// 스텁(TASK-0a). 몸체는 구현 task 가 채운다. 시그니처는 ADR-0012 6절 그대로.
import type { AppLocale } from "@/i18n/config";
import type { AccessKind } from "@/lib/geo/sale-region";
import type { Currency, PayChannel } from "@/server/payment/channel";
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

export function domesticPriceKrw(product: PremiumProduct): number {
  void product;
  return 0;
}

export function saleContextFor(input: {
  country: string | null | undefined;
  locale: AppLocale;
  globalLaunch: boolean;
}): SaleContext {
  return { access: "unknown", country: null, locale: input.locale, globalLaunch: input.globalLaunch };
}

export function resolveSaleOffer(ctx: SaleContext, product: PremiumProduct): SaleOffer {
  void ctx;
  return { kind: "sell", product, channel: "domestic", currency: "KRW", amount: 0 };
}

export function formatPriceLine(offer: Extract<SaleOffer, { kind: "sell" }>, locale: AppLocale): string | null {
  void offer;
  void locale;
  return null;
}

export function formatKrwDigits(amount: number): string {
  void amount;
  return "";
}
