/**
 * 나이표·해 소개·삼재 쪽(`/age`·`/year`·`/samjae`)이 있는 언어다. 주소·사이트맵·언어 이동이 모두 이 목록을 본다.
 * Worker 진입점도 읽으므로 `@/` 별칭과 런타임 import 를 두지 않는다.
 *
 * 언어를 더하는 차례: `i18n/<언어>/birth-year.json` 과 `server/birth-year/rules/<언어>.ts` 를 만든다.
 * 그다음 여기와 `server/birth-year/packs.ts` 의 표에 한 줄씩 더한다. 빠진 줄은 타입 오류로 드러난다.
 */
export const BIRTH_YEAR_LOCALES = ["ko"] as const;

export type BirthYearLocale = (typeof BIRTH_YEAR_LOCALES)[number];

/** 이 묶음의 첫 마디다. 아래 주소까지 모두 같은 언어에만 있다. */
export const BIRTH_YEAR_SECTIONS: ReadonlySet<string> = new Set(["age", "year", "samjae"]);

export function isBirthYearLocale(locale: string | null | undefined): locale is BirthYearLocale {
  return (BIRTH_YEAR_LOCALES as readonly (string | null | undefined)[]).includes(locale);
}
