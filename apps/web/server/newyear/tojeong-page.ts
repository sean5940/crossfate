/** 토정비결 조견표 쪽이 그리는 숫자와 이어지는 길이다. 숫자는 모두 엔진이 내고 글에는 자리만 있다. 서버에서만 부른다. */
import { ALL_GUA_KEYS, computeTojeongGua, tojeongTable, type GuaBasis, type GuaNumber, type TojeongTable } from "@crossfate/engines";

import type { NewyearLocale } from "@/i18n/newyear-locales";
import type { TojeongLocale } from "@/i18n/tojeong-locales";
import { publicPageHeading } from "@/server/seo/page-seo";
import { findPublicPage } from "@/server/seo/public-pages";

import { NEWYEAR_INPUT_YEAR_RANGE, NEWYEAR_TARGET_YEAR } from "./constants";
import { tojeongPath } from "./paths";
import { shownYear } from "./shown-year";

/** 표를 따라가며 보여 주는 지어낸 생일이다(음력). */
export const TOJEONG_EXAMPLE = { year: 1988, month: 3, day: 15 } as const;

/** 해마다 번호가 바뀌는 보기다(음력). */
const YEARLY_EXAMPLE = { year: 1990, month: 1, day: 1 } as const;

/** 한 자리를 내는 셈이다. `rest` 가 0 이면 나눈 수가 그 자리다. */
export interface TojeongStep {
  a: number;
  b: number;
  sum: number;
  divisor: number;
  rest: number;
  digit: number;
}

export interface TojeongPageView {
  table: TojeongTable;
  example: { gua: GuaNumber; basis: GuaBasis; steps: Readonly<Record<"upper" | "middle" | "lower", TojeongStep>> };
  /** 같은 생일의 작년 번호와 올해 번호다. */
  yearly: { before: number; beforeKey: string; after: number; afterKey: string };
  total: number;
  /** 올해 둘째 자리에 나오지 않는 숫자다. */
  absentMiddle: readonly number[];
}

function guaOf(birth: { year: number; month: number; day: number }, targetYear: number) {
  const result = computeTojeongGua({ calendar: "lunar", birth: { ...birth, leap: false }, targetYear });
  if (!result.ok) throw new Error(`보기 생일을 셈하지 못했다: ${result.error}`);
  return result;
}

const step = (a: number, b: number, divisor: number, digit: number): TojeongStep => ({
  a,
  b,
  sum: a + b,
  divisor,
  rest: (a + b) % divisor,
  digit,
});

export function tojeongPageView(): TojeongPageView {
  const year = NEWYEAR_TARGET_YEAR;
  const table = tojeongTable(year, NEWYEAR_INPUT_YEAR_RANGE);
  const { gua, basis } = guaOf(TOJEONG_EXAMPLE, year);
  const present = new Set<number>(table.months.map(({ middle }) => middle));
  return {
    table,
    example: {
      gua,
      basis,
      steps: {
        upper: step(basis.koreanAge, basis.taese.number, 8, gua.upper),
        middle: step(basis.birthMonthDays, basis.wolgeon.number, 6, gua.middle),
        lower: step(basis.birthDay, basis.iljin.number, 3, gua.lower),
      },
    },
    yearly: {
      before: year - 1,
      beforeKey: guaOf(YEARLY_EXAMPLE, year - 1).gua.key,
      after: year,
      afterKey: guaOf(YEARLY_EXAMPLE, year).gua.key,
    },
    total: ALL_GUA_KEYS.length,
    absentMiddle: [1, 2, 3, 4, 5, 6].filter((digit) => !present.has(digit)),
  };
}

/** 「자주 묻는 것」 의 빈 자리를 채우는 값이다. `month`·`day` 는 그해 설날이다. */
export function tojeongFaqValues(locale: NewyearLocale, { table, yearly }: TojeongPageView): Record<string, string> {
  const seollal = table.months[0]?.first;
  if (seollal === undefined) throw new Error("조견표에 음력 1월이 없다");
  return {
    before: String(shownYear(locale, yearly.before)),
    beforeKey: yearly.beforeKey,
    after: String(shownYear(locale, yearly.after)),
    afterKey: yearly.afterKey,
    month: String(seollal.month),
    day: String(seollal.day),
  };
}

/** 종이에 적는 이 쪽의 주소다. 손으로 치기 쉽게 `https://` 를 뺀다. */
export function tojeongPrintUrl(locale: TojeongLocale): string {
  const { host, pathname } = new URL(tojeongPath(locale), process.env.NEXT_PUBLIC_SITE_URL || "https://crossfate.app");
  return host + pathname;
}

/** 쪽 끝에서 이어지는 길이다. 그 언어에 없는 쪽은 뺀다. */
export function tojeongMoreLinks(locale: TojeongLocale): { name: string; href: string; label: string }[] {
  const year = NEWYEAR_TARGET_YEAR;
  return [
    { name: "newyear", page: "newyear" },
    { name: "ddi_index", page: "newyear_ddi_index" },
    { name: "samjae", page: "samjae" },
    { name: "calendar", page: `calendar:${year}` },
    { name: "year", page: `year_info:${year}` },
  ].flatMap(({ name, page: pageKey }) => {
    const page = findPublicPage(pageKey);
    const href = page?.paths.get(locale);
    return page === null || href === undefined ? [] : [{ name, href, label: publicPageHeading(page, locale) }];
  });
}
