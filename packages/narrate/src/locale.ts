/**
 * 서술 레이어가 다룰 수 있는 언어.
 *
 * 화면에 여는 언어는 웹 쪽 설정(apps/web/i18n/config.ts)이 따로 정한다.
 * 번역을 넣는 중인 언어도 여기에는 있다. 검수가 끝나면 웹에서 연다.
 * 코드는 BCP 47 태그를 주소에 쓰기 좋게 소문자로 적는다.
 */
export const LOCALES = [
  "ko",
  "en",
  "ja",
  "zh-hant",
  "zh-hans",
  "th",
  "vi",
  "id",
  "ar",
] as const;

export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "ko";

export function isLocale(value: string): value is Locale {
  return (LOCALES as readonly string[]).includes(value);
}
