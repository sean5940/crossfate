/** 해 곁에 적는 그 나라의 해다. 번체는 민국, 태국어는 서기, 일본어는 연호이고 나머지는 null 이다. 연호가 바뀐 해에는 두 연호를 다 적는다. 서버와 브라우저가 같이 쓴다. */
import type { CarefulYearLocale } from "@/i18n/careful-year-locales";
import { besideYear } from "@/server/newyear/shown-year";

/** 레이와, 헤이세이, 쇼와의 첫 해다. */
const ERAS = [
  [2019, "\u4ee4\u548c"],
  [1989, "\u5e73\u6210"],
  [1926, "\u662d\u548c"],
] as const;

function eraYear(year: number): string {
  const at = ERAS.findIndex(([first]) => year >= first);
  const [era, before] = [ERAS[at], ERAS[at + 1]];
  if (era === undefined) throw new RangeError(`연호를 모르는 해다: ${year}`);
  const named = ([first, name]: (typeof ERAS)[number]) => `${name}${year === first ? "\u5143" : year - first + 1}\u5e74`;
  return year === era[0] && before !== undefined ? `${named(before)}\u30fb${named(era)}` : named(era);
}

/** 태국어의 서기는 이름과 숫자가 다른 줄로 갈리지 않게 붙인다. */
export const besideCarefulYear = (locale: CarefulYearLocale, year: number): string | null => (locale === "ja" ? eraYear(year) : (besideYear(locale, year)?.replace(" ", "\u00a0") ?? null));
