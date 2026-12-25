/** 토정비결 조견표다. 칸마다 `computeTojeongGua` 를 불러 폼의 결과와 같은 번호를 낸다. */

import type { SolarDate } from "../calendar/lunar";
import {
  ALL_GUA_KEYS,
  computeTojeongGua,
  guaRemainder,
  ILJIN_NUMBER_OTHER_BOOK,
  type GuaBasis,
  type GuaNumber,
} from "./tojeong";

/** 첫 자리 하나와 그 숫자가 나오는 태어난 해다. 해는 최근 것부터 든다. */
export interface TojeongUpperRow {
  upper: GuaNumber["upper"];
  years: readonly number[];
}

export interface TojeongTableDay {
  day: number;
  lower: GuaNumber["lower"];
  /** 일진수를 다르게 적은 책의 숫자다. 같으면 null 이다. */
  otherBook: GuaNumber["lower"] | null;
}

export interface TojeongTableMonth {
  month: number;
  middle: GuaNumber["middle"];
  length: 29 | 30;
  wolgeonNumber: number;
  /** 그 달 초하루의 양력 날짜다. */
  first: SolarDate;
  days: readonly TojeongTableDay[];
}

export interface TojeongTable {
  year: number;
  taeseNumber: number;
  upper: readonly TojeongUpperRow[];
  months: readonly TojeongTableMonth[];
  /** 일진수가 책마다 달라 셋째 자리가 갈리는 날의 수다. */
  splitDays: number;
  /** 그해에 아무에게도 나오지 않는 괘다. */
  absentKeys: readonly string[];
}

const MONTHS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const;
const UPPERS = [1, 2, 3, 4, 5, 6, 7, 8] as const;

function guaOf(targetYear: number, year: number, month: number, day: number): { gua: GuaNumber; basis: GuaBasis } {
  const result = computeTojeongGua({ calendar: "lunar", birth: { year, month, day, leap: false }, targetYear });
  if (!result.ok) throw new Error(`조견표를 셈하지 못했다: ${year}-${month}-${day} ${result.error}`);
  return result;
}

function tableDay(day: number, { gua, basis }: { gua: GuaNumber; basis: GuaBasis }): TojeongTableDay {
  const other = ILJIN_NUMBER_OTHER_BOOK[basis.iljin.ganji.label];
  const lower = other === undefined ? gua.lower : (guaRemainder(day + other, 3) as GuaNumber["lower"]);
  return { day, lower: gua.lower, otherBook: lower === gua.lower ? null : lower };
}

/**
 * `targetYear` 의 조견표다. 첫 자리는 태어난 해, 둘째 자리는 음력 달, 셋째 자리는 음력 달·날로만 정해져
 * 세 표가 서로 독립이다. 둘째·셋째 자리는 그해에 태어난 것으로 셈해도 같다.
 */
export function tojeongTable(targetYear: number, birthYears: { min: number; max: number }): TojeongTable {
  const upper = new Map<number, number[]>(UPPERS.map((digit) => [digit, []]));
  for (let year = birthYears.max; year >= birthYears.min; year -= 1) {
    upper.get(guaOf(targetYear, year, 1, 1).gua.upper)?.push(year);
  }

  const months = MONTHS.map((month): TojeongTableMonth => {
    const first = guaOf(targetYear, targetYear, month, 1);
    const length = first.basis.birthMonthDays;
    return {
      month,
      middle: first.gua.middle,
      length,
      wolgeonNumber: first.basis.wolgeon.number,
      first: first.basis.iljin.solarDate,
      days: Array.from({ length }, (_, index) => tableDay(index + 1, guaOf(targetYear, targetYear, month, index + 1))),
    };
  });

  // 셋째 자리 셋은 모든 달에 다 나오지만 그것도 표에서 세어 확인한다.
  const tails = new Set(months.flatMap(({ middle, days }) => days.map(({ lower }) => `${middle}${lower}`)));
  return {
    year: targetYear,
    taeseNumber: guaOf(targetYear, targetYear, 1, 1).basis.taese.number,
    upper: UPPERS.map((digit) => ({ upper: digit, years: upper.get(digit) ?? [] })),
    months,
    splitDays: months.flatMap(({ days }) => days).filter(({ otherBook }) => otherBook !== null).length,
    absentKeys: ALL_GUA_KEYS.filter((key) => (upper.get(Number(key.charAt(0))) ?? []).length === 0 || !tails.has(key.slice(1))),
  };
}
