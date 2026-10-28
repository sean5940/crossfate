import { LOCALE_SETTINGS, type SupportedLocale } from "@/i18n/config";

export type SiteLocale = SupportedLocale;

/** 검색에 내놓는 언어. 켜진 언어와 별개로 한국어·영어로 고정한다. 등록표가 켜진 언어와 교집합을 낸다. */
export const SITE_LOCALES: readonly SiteLocale[] = ["ko", "en"];

export const X_DEFAULT_LOCALE: SiteLocale = "ko";

export function isSiteLocale(raw: string): raw is SiteLocale {
  return (SITE_LOCALES as readonly string[]).includes(raw);
}

export function hreflangOf(locale: SiteLocale): string {
  return LOCALE_SETTINGS[locale].lang;
}
