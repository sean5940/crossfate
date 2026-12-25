/**
 * 결과 글을 모두 갖춘 언어 목록이다.
 *
 * 한국어·영어 글은 코드와 언어 묶음에 있고 그 밖의 언어는 `data/<언어>/*.json` 여섯 개에 있다.
 * 언어를 더하려면 자료 여섯 개를 넣고 여기 `RICH_LOCALES` 에 이름을 적는다. 그러면 타입 검사가
 * `timing-packs.ts` 와 `sentence-packs.ts` 의 빠진 등록 줄을 짚는다.
 * 목록에 없는 언어는 세부형 문장 없이 언어 묶음의 영역 문장을 그대로 쓴다.
 */

export const RICH_LOCALES = ["ja", "zh-hant", "th", "vi"] as const;
export type RichLocale = (typeof RICH_LOCALES)[number];

/** 글이 코드에 있는 두 언어다. */
export type BaseNarrateLocale = "ko" | "en";

/** 세부형 문장·유형 화면 문장·시기 문장이 모두 있는 언어다. */
export type NarrateLocale = BaseNarrateLocale | RichLocale;

export const NARRATE_LOCALES: readonly NarrateLocale[] = ["ko", "en", ...RICH_LOCALES];

export function isNarrateLocale(locale: string): locale is NarrateLocale {
  return (NARRATE_LOCALES as readonly string[]).includes(locale);
}
