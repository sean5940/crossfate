/**
 * 나이표·해 소개·삼재 쪽(`/age`·`/year`·`/samjae`)이 있는 언어다. 주소·사이트맵·언어 이동이 모두 이 목록을 본다.
 * Worker 진입점도 읽으므로 `@/` 별칭과 런타임 import 를 두지 않는다.
 *
 * 언어를 더하는 차례: `i18n/<언어>/birth-year.json` 과 `server/birth-year/rules/<언어>.ts` 를 만든다.
 * 그다음 여기와 `server/birth-year/packs.ts` 의 표에 한 줄씩 더한다. 빠진 줄은 타입 오류로 드러난다.
 */
export const BIRTH_YEAR_LOCALES = ["ko"] as const;

export type BirthYearLocale = (typeof BIRTH_YEAR_LOCALES)[number];

/** 이 묶음의 첫 마디다. 아래 주소까지 모두 같은 언어에만 있다. 해 소개(`/year`)는 해마다 언어가 달라 `yearInfoLocales` 가 가른다. */
export const BIRTH_YEAR_SECTIONS: ReadonlySet<string> = new Set(["age", "samjae"]);

export function isBirthYearLocale(locale: string | null | undefined): locale is BirthYearLocale {
  return (BIRTH_YEAR_LOCALES as readonly (string | null | undefined)[]).includes(locale);
}

/**
 * 해외 사람에게 한국 설날을 소개하는 해 쪽의 언어와 해다. 한국 제도인 나이표와 삼재는 이 언어로 열지 않는다.
 * 글은 `content/year-abroad/<언어>.json` 에 있고 2027년에 맞춰 썼다. 해를 더하려면 글부터 고친다.
 */
export const ABROAD_YEAR_LOCALES = ["en", "ja", "zh-hant", "th"] as const;
export const ABROAD_YEARS = [2027] as const;

export type AbroadYearLocale = (typeof ABROAD_YEAR_LOCALES)[number];
export type AbroadYear = (typeof ABROAD_YEARS)[number];
/** 해 소개 쪽을 한 해라도 가진 언어다. */
export type YearInfoLocale = BirthYearLocale | AbroadYearLocale;

export const YEAR_INFO_LOCALES: readonly YearInfoLocale[] = [...BIRTH_YEAR_LOCALES, ...ABROAD_YEAR_LOCALES];

export function isAbroadYearLocale(locale: string | null | undefined): locale is AbroadYearLocale {
  return (ABROAD_YEAR_LOCALES as readonly (string | null | undefined)[]).includes(locale);
}

export function isAbroadYear(year: number): year is AbroadYear {
  return (ABROAD_YEARS as readonly number[]).includes(year);
}

/** `/year/<해>` 가 있는 언어다. */
export function yearInfoLocales(year: number): readonly YearInfoLocale[] {
  return isAbroadYear(year) ? YEAR_INFO_LOCALES : BIRTH_YEAR_LOCALES;
}
