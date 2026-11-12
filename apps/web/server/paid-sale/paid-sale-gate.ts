import { DEFAULT_LOCALE } from "@/i18n/config";

/**
 * 유료 판매를 여는 언어인가(ADR-0021). 한국어만 연다.
 * 판매 스위치(`GLOBAL_SALES`)를 보는 판정은 여기 두지 않는다. 판매 맥락이 있는 동적 페이지는
 * `isPaidSaleOpenFor`, 접속 나라를 읽지 않는 정적 페이지는 `paidEntryOpenForLocale` 을 부른다(ADR-0012 2절).
 */
export function isPaidSaleOpen(locale: string): boolean {
  return locale === DEFAULT_LOCALE;
}

export const PAID_LOCALE_CLOSED = "paid_locale_closed";

export function shouldOmitPaidOffer(locale: string, purchased: boolean): boolean {
  return !purchased && !isPaidSaleOpen(locale);
}

/**
 * 판매가 닫힌 언어의 결제 시작을 거절한다. `unlockReport` 는 판매 스위치가 꺼져 있을 때만 부른다.
 * 켜져 있으면 판매 제안 판정(`decideUnlockCheckout`·`startCheckout`)만 따른다.
 */
export function paidCheckoutRejection(
  locale: FormDataEntryValue | string | null | undefined,
): { error: "paid_locale_closed" } | null {
  if (typeof locale === "string" && isPaidSaleOpen(locale)) return null;
  return { error: PAID_LOCALE_CLOSED };
}
