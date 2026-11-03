import { DEFAULT_LOCALE } from "@/i18n/config";

/**
 * 유료 판매를 여는 언어인가. 한국어는 늘 연다.
 * 영어는 해외 판매 스위치(`GLOBAL_LAUNCH`, ADR-0015)가 켜졌을 때만 연다. 스위치를 켜면 en 도 켜진 언어가 된다.
 * 스위치가 켜진 뒤 나라별로 팔 수 있는지(EU·영국 판매 불가)는 `resolveSaleOffer` 가 따로 정한다.
 * 스위치 값은 호출부가 `isGlobalLaunchEnabled()` 로 읽어 넘긴다. 빼면 꺼진 것으로 본다(seo-geo-aeo 의 한국어만 판매).
 */
export function isPaidSaleOpen(locale: string, globalLaunch = false): boolean {
  if (locale === DEFAULT_LOCALE) return true;
  return globalLaunch && locale === "en";
}

export const PAID_LOCALE_CLOSED = "paid_locale_closed";

export function shouldOmitPaidOffer(locale: string, purchased: boolean, globalLaunch = false): boolean {
  return !purchased && !isPaidSaleOpen(locale, globalLaunch);
}

export function paidCheckoutRejection(
  locale: FormDataEntryValue | string | null | undefined,
  globalLaunch = false,
): { error: "paid_locale_closed" } | null {
  if (typeof locale === "string" && isPaidSaleOpen(locale, globalLaunch)) return null;
  return { error: PAID_LOCALE_CLOSED };
}
