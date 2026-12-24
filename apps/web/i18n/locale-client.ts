/**
 * 브라우저 부품이 쓰는 일본어·번체·태국어·베트남어 문구다. 브라우저 묶음에 실리므로 화면 문구(`locale-screens.ts`)와 나눠 작게 둔다.
 */
import ja from "./ja/client.json";
import th from "./th/client.json";
import vi from "./vi/client.json";
import zhHant from "./zh-hant/client.json";
import type { TranslatedLocale } from "./config";

export type LocaleClientCopy = typeof ja;

export const LOCALE_CLIENT_COPY: Readonly<Record<TranslatedLocale, LocaleClientCopy>> = { ja, "zh-hant": zhHant, th, vi };

/** 네 언어의 문구를 낸다. 그 밖의 언어는 undefined 다. */
export function localeClientCopy(locale: string): LocaleClientCopy | undefined {
  return Object.hasOwn(LOCALE_CLIENT_COPY, locale) ? LOCALE_CLIENT_COPY[locale as TranslatedLocale] : undefined;
}
