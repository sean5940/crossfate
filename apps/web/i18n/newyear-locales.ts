/**
 * 신년 운세 글이 있는 언어다. 주소·메뉴·첫 화면 입구·사이트맵·언어 이동이 모두 이 목록을 본다.
 * Worker 진입점도 읽으므로 `@/` 별칭과 런타임 import 를 두지 않는다.
 *
 * 언어를 더하는 차례: `i18n/<언어>/newyear.json` 과 `content/newyear/tojeong/<언어>/` 를 만들고
 * 여기와 `server/newyear/locale-packs.ts`·`texts.ts` 의 표에 한 줄씩 더한다. 빠진 줄은 타입 오류로 드러난다.
 */
export const NEWYEAR_LOCALES = ["ko", "en", "ja", "zh-hant", "th", "vi"] as const;

export type NewyearLocale = (typeof NEWYEAR_LOCALES)[number];

/** 한국어·영어 밖의 언어다. 글이 `i18n/<언어>/newyear.json` 한 파일에 모여 있다. */
export type NewyearPackLocale = Exclude<NewyearLocale, "ko" | "en">;

export function isNewyearLocale(locale: string | null | undefined): locale is NewyearLocale {
  return (NEWYEAR_LOCALES as readonly (string | null | undefined)[]).includes(locale);
}
