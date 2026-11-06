// 시그니처는 ADR-0012 6절 그대로.
import { products } from "@crossfate/narrate";

import type { AppLocale } from "@/i18n/config";
import { classifyAccess, normalizeCountry, type AccessKind } from "@/lib/geo/sale-region";
import { isPaidSaleOpen } from "@/server/paid-sale/paid-sale-gate";
import { formatMajorAmount, type Currency, type PayChannel } from "@/server/payment/channel";
import type { PremiumProduct } from "@/server/purchases/purchase-store";

export interface SaleContext {
  access: AccessKind;
  country: string | null;
  locale: AppLocale;
  salesOpen: boolean;
  /**
   * 해외 결제 스위치(`OVERSEAS_SALES=on`). 판매 스위치(`salesOpen`)가 켜졌을 때만 뜻이 있다.
   * 꺼져 있거나 없으면 한국 밖 접속은 판매 불가(`overseas_closed`)다.
   */
  overseasSales?: boolean;
}

/**
 * 판매 불가 이유. `overseas_closed` 는 해외 결제 스위치가 꺼져 한국 밖 접속에 팔지 않는다는 뜻이다.
 * `locale_closed` 는 판매 스위치가 꺼진 영어 화면이고 화면은 안내 자리를 아예 그리지 않는다.
 * 나머지 이유는 화면이 이유와 상관없이 같은 결제 불가 안내를 보인다.
 */
export type SaleUnavailableReason = "eu_uk" | "blocked" | "overseas_closed" | "locale_closed";

export type SaleOffer =
  | { kind: "sell"; product: PremiumProduct; channel: PayChannel; currency: Currency; amount: number }
  | { kind: "unavailable"; product: PremiumProduct; reason: SaleUnavailableReason };

/** 해외 결제 스위치 환경값 이름. */
export const OVERSEAS_SALES_ENV = "OVERSEAS_SALES";

/**
 * 해외 결제 스위치. 환경값 `OVERSEAS_SALES` 가 'on' 일 때만 켠다. 서버(판매 제안 판정)만 읽는다.
 * KG이니시스 해외카드 특약 승인 뒤에 켠다(2026-11-01 사용자 결정). 영어판 스위치 `GLOBAL_LAUNCH` 와 따로 켠다.
 */
export function isOverseasSalesEnabled(env?: Readonly<Record<string, string | undefined>>): boolean {
  return (env ? env[OVERSEAS_SALES_ENV] : process.env.OVERSEAS_SALES) === "on";
}

/**
 * 엑심베이(USD) 판매가. 2026-11-01 해외 갈래를 KG이니시스 원화로 바꾸면서 판매 제안은 이 값을 더 내지 않는다.
 * 이미 만들어진 엑심베이 구매의 대조(`settle-eximbay`)와 나중에 엑심베이로 돌아갈 때를 위해 남긴다.
 */
export const USD_PRICE_MINOR = 199;

/**
 * 해외 접속(EU·영국·막는 나라 제외)에 파는 원화 가격. 두 상품이 같다(2026-11-01 사용자 결정).
 * 국내와 같은 KG이니시스 채널로 결제하므로 결제 확인(`verifyPayment`)이 이 금액도 받아들인다.
 */
export const OVERSEAS_PRICE_KRW = 2900;

/**
 * 해외 원화 가격(`OVERSEAS_PRICE_KRW`)의 달러 참고 금액. 영어 화면이 실제 청구 원화 앞에 "About US$2" 로 붙인다(2026-11-01 사용자 결정).
 * KG이니시스 해외카드는 원화로만 승인·정산돼 달러로 청구할 수 없다. 그래서 이 값은 청구 금액이 아니라 참고이고 실시간 환율도 받지 않는다.
 * 2,900원은 원/달러 1,400원 안팎(2025~2026)에서 US$2.07 쯤이라 "about" 을 붙여 US$2 로 적는다.
 * 원화 가격을 바꾸거나 환율이 1,320원 아래·1,610원 위로 움직여 US$2 와 10% 넘게 벌어지면 이 값을 고친다.
 */
export const OVERSEAS_PRICE_USD_REFERENCE = "US$2";

/** 국내 가격은 상품 가격표에서 읽는다. 가격은 언어와 상관없다. */
export function domesticPriceKrw(product: PremiumProduct): number {
  return products("ko")[product].price;
}

export function saleContextFor(input: {
  country: string | null | undefined;
  locale: AppLocale;
  salesOpen: boolean;
  overseasSales?: boolean;
}): SaleContext {
  return {
    access: classifyAccess(input.country),
    country: normalizeCountry(input.country),
    locale: input.locale,
    salesOpen: input.salesOpen,
    overseasSales: input.overseasSales === true,
  };
}

/**
 * 판매 스위치(`GLOBAL_SALES`)가 꺼졌으면 ADR-0021 언어 판정과 같은 값을 낸다. 한국어 화면은 접속 나라와 상관없이
 * 국내 KRW 로 팔고(EU·영국도 막지 않는다) 영어 화면은 `locale_closed` 로 팔지 않는다. 해외 결제 스위치는 보지 않는다.
 * 켜졌으면 ADR-0012 2절 표를 따르되 해외 갈래는 엑심베이 USD 대신 국내와 같은 KG이니시스 채널에서
 * 원화 `OVERSEAS_PRICE_KRW` 로 판다(2026-11-01). 해외 결제 스위치가 꺼져 있으면 해외 갈래는 판매 불가다.
 */
export function resolveSaleOffer(ctx: SaleContext, product: PremiumProduct): SaleOffer {
  const domestic: SaleOffer = {
    kind: "sell",
    product,
    channel: "domestic",
    currency: "KRW",
    amount: domesticPriceKrw(product),
  };
  if (!ctx.salesOpen) {
    return ctx.locale === "ko" ? domestic : { kind: "unavailable", product, reason: "locale_closed" };
  }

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
  // 해외 결제를 열기 전에는 한국어 화면의 해외 접속(여행 중이거나 해외에 사는 한국 카드 사용자)을 영어판을 켜기 전처럼 국내 1,000원으로 판다(2026-11-01)
  if (!ctx.overseasSales) {
    return ctx.locale === "ko" ? domestic : { kind: "unavailable", product, reason: "overseas_closed" };
  }
  return { kind: "sell", product, channel: "domestic", currency: "KRW", amount: OVERSEAS_PRICE_KRW };
}

/**
 * 이 판매 맥락에서 상품을 파는가. 판매 맥락을 만드는 동적 페이지(결과·궁합·결제 화면)가
 * ADR-0021 `isPaidSaleOpen` 대신 부른다(ADR-0012 2절 「ADR-0021 과의 경계」).
 */
export function isPaidSaleOpenFor(ctx: SaleContext, product: PremiumProduct): boolean {
  return resolveSaleOffer(ctx, product).kind === "sell";
}

/**
 * 판매 스위치가 꺼진 영어 화면처럼 언어 때문에 팔지 않는 제안인가. 이 갈래는 유료 안내 자리와 결제 화면 자리를
 * 아예 그리지 않는다(결제 불가 안내도 없다, UXDR-0018). EU·영국 같은 나라 때문의 판매 불가는 여기에 들지 않는다.
 */
export function isLocaleClosedOffer(offer: SaleOffer): boolean {
  return offer.kind === "unavailable" && offer.reason === "locale_closed";
}

/**
 * 이 언어 화면에서 결제 진입 링크를 여는가. 접속 나라를 읽지 않는 정적 페이지가 부른다.
 * 판매 스위치가 켜졌으면 en·ko 모두 열고(나라 판정은 링크가 데려가는 결과·궁합·결제 화면이 한다)
 * 꺼졌으면 ADR-0021 `isPaidSaleOpen(locale)` 과 같다.
 */
export function paidEntryOpenForLocale(locale: AppLocale, salesOpen: boolean): boolean {
  return salesOpen || isPaidSaleOpen(locale);
}

/** 국내 가격표 가격과 다른 값으로 파는가. 해외 원화 가격이나 USD 로 팔 때 참이다. */
export function isOffListPrice(offer: Extract<SaleOffer, { kind: "sell" }>): boolean {
  return offer.currency !== "KRW" || offer.amount !== domesticPriceKrw(offer.product);
}

/** 해외 원화 가격(2,900원)으로 파는 제안인가. 달러 참고 표시와 환산 고지는 이 갈래에만 붙는다. */
export function isOverseasKrwOffer(offer: SaleOffer): offer is Extract<SaleOffer, { kind: "sell" }> {
  return offer.kind === "sell" && offer.currency === "KRW" && offer.amount === OVERSEAS_PRICE_KRW && isOffListPrice(offer);
}

/**
 * 판매 제안 금액 글. 영어 화면의 해외 원화 판매는 달러 참고 금액을 앞에 두고 실제 청구 원화를 함께 적는다
 * ("About US$2, charged as ₩2,900"). 달러만 적으면 달러로 청구한다고 읽히기 때문이다.
 * 한국어 화면과 그 밖의 판매는 `formatPrice` 그대로다. 문장 가운데에 넣을 때는 `sentenceStart` 를 거짓으로 넘긴다.
 */
export function formatOfferAmount(
  offer: Extract<SaleOffer, { kind: "sell" }>,
  locale: AppLocale,
  sentenceStart = true,
): string {
  const price = formatPrice(offer.currency, offer.amount, locale);
  if (locale === "ko" || !isOverseasKrwOffer(offer)) return price;
  return `${sentenceStart ? "About" : "about"} ${OVERSEAS_PRICE_USD_REFERENCE}, charged as ${price}`;
}

/**
 * 해외 원화 판매의 결제 직전 환산 고지. 결제 버튼 바로 위에 둔다. 해외 원화 판매가 아니면 null 이다.
 * 영어 화면은 달러로 보고 들어온 손님에게 실제 청구가 원화이고 명세서 금액이 다를 수 있다는 것을 밝힌다.
 * 한국어 화면도 해외 접속이면 해외 발급 카드로 낼 수 있어 같은 내용을 적는다. 국내 발급 카드는 환산이 없어 조건을 붙였다.
 */
export function overseasChargeNotice(offer: SaleOffer, locale: AppLocale): string | null {
  if (!isOverseasKrwOffer(offer)) return null;
  const price = formatPrice("KRW", offer.amount, locale);
  return locale === "ko"
    ? `결제 금액은 원화 ${price}입니다. 해외에서 발급한 카드는 카드사가 그 나라 돈으로 바꿔 청구해서 명세서 금액이 조금 다를 수 있고 해외 결제 수수료가 붙을 수 있어요.`
    : `Your card is charged ${price} (Korean won). Your card company converts it, so the amount on your statement may differ slightly. Your card may also add a foreign transaction fee.`;
}

/**
 * 판매 제안 가격 줄. 한국어 화면에서 국내 가격으로 팔 때는 null 이고 화면이 상품 가격표 문구를 그대로 쓴다.
 * 국내 가격표와 다른 가격(해외 원화·USD)은 한국어 화면에서도 줄을 낸다.
 */
export function formatPriceLine(offer: Extract<SaleOffer, { kind: "sell" }>, locale: AppLocale): string | null {
  if (locale === "ko" && !isOffListPrice(offer)) return null;
  const price = formatOfferAmount(offer, locale);
  return locale === "ko" ? `${price} · 한 번만 결제` : `${price} · One-time payment`;
}

/**
 * 사전 문장에 박힌 국내 원화 가격(en "₩1,000")을 판매 제안 가격으로 바꾼다. 결과 화면 궁합 안내 줄이 쓴다.
 * 사전은 아홉 언어가 같은 자리 표시를 지켜야 해서(`scripts/i18n/check-locale`) 가격 자리를 따로 두지 않았다.
 * 국내 가격표와 다른 가격으로 팔 때만 바꾸고 국내 판매·판매 스위치 끔(`locale_closed`)은 문장을 그대로 돌려준다.
 * 영어 화면의 해외 원화 판매는 `formatOfferAmount` 대로 달러 참고와 청구 원화를 함께 넣는다.
 * 판매 불가(EU·영국·막는 나라·해외 결제 꺼짐)면 가격이 든 ` · ` 조각을 떼어 낸다. 살 수 없는 손님에게 가격을 보이면
 * 살 수 있다고 읽히기 때문이다(2026-11-01 영어 문구 검수).
 */
export function withOfferPrice(text: string, offer: SaleOffer, locale: AppLocale): string {
  // 판매 스위치가 꺼진 영어 화면은 지금 운영(ADR-0021) 문장 그대로 둔다(ADR-0012 2절).
  if (isLocaleClosedOffer(offer)) return text;
  const domesticPrice = formatPrice("KRW", domesticPriceKrw(offer.product), locale);
  if (offer.kind === "unavailable") return withoutPriceSegment(text, domesticPrice);
  if (!isOffListPrice(offer)) return text;
  return text.replace(domesticPrice, formatOfferAmount(offer, locale, text.startsWith(domesticPrice)));
}

/** ` · ` 로 나눈 조각 가운데 가격이 든 조각을 뺀다. 가격 조각이 없거나 문장 전체가 가격이면 그대로 둔다. */
function withoutPriceSegment(text: string, price: string): string {
  const segments = text.split(" · ");
  const kept = segments.filter((segment) => !segment.includes(price));
  if (kept.length === segments.length || kept.length === 0) return text;
  return kept.join(" · ");
}

/**
 * 상품 가격표를 판매 제안 가격으로 맞춘다. 성별 고르기 구획처럼 판매 제안을 받지 않고 상품 가격표를 그리는 화면이 쓴다.
 * 국내 가격표와 다른 원화 가격(해외 2,900원)으로 팔 때만 `price` 와 `priceLabel` 을 바꾸고 나머지는 그대로 돌려준다.
 */
export function withOfferProduct<T extends { price: number; priceLabel: string }>(
  product: T,
  offer: SaleOffer,
  locale: AppLocale,
): T {
  if (offer.kind !== "sell" || offer.currency !== "KRW" || !isOffListPrice(offer)) return product;
  return {
    ...product,
    price: offer.amount,
    priceLabel: withOfferPrice(product.priceLabel, offer, locale),
  };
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
