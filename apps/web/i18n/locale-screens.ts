/**
 * 일본어·번체·태국어·베트남어 화면의 문구다. 한국어·영어 문구는 원래 있던 사전에 있다.
 * 네 언어 파일의 모양이 어긋나면 아래 표에서 타입 오류가 난다.
 */
import ja from "./ja/screens.json";
import th from "./th/screens.json";
import vi from "./vi/screens.json";
import zhHant from "./zh-hant/screens.json";
import type { TranslatedLocale } from "./config";

export type LocaleScreens = typeof ja;

export const LOCALE_SCREENS: Readonly<Record<TranslatedLocale, LocaleScreens>> = { ja, "zh-hant": zhHant, th, vi };

/** 네 언어의 문구를 낸다. 그 밖의 언어는 undefined 라 부르는 쪽이 자기 한국어·영어 사전을 쓴다. */
export function localeScreens(locale: string): LocaleScreens | undefined {
  return Object.hasOwn(LOCALE_SCREENS, locale) ? LOCALE_SCREENS[locale as TranslatedLocale] : undefined;
}
