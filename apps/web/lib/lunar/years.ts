/** 10년치 양력 날짜다. 해는 음력 해가 아니라 양력 해로 묶는다. 서버와 브라우저가 같은 셈을 한다. */
import { nextLeapYear, occurrences, type LeapRule, type LunarDay, type Occurrence } from "@crossfate/engines/anniversary";

import { readingYear } from "@/lib/date-tools/today";

const YEARS = 10;

/** 아무것도 넣지 않았을 때 보이는 추석이다. */
export const CHUSEOK: LunarDay = { month: 8, day: 15, leap: false };

/** 1~10월에는 올해부터, 11~12월에는 이듬해부터다. */
export function tenYearsOf(today: string): { first: number; last: number } {
  const first = readingYear(today);
  return { first, last: first + YEARS - 1 };
}

export interface DayRule {
  leapRule: LeapRule;
  /** 전날 밤에 모이는가. */
  eve: boolean;
}

export interface YearPanel {
  year: number;
  days: readonly Occurrence[];
}

export interface TenYears {
  panels: readonly YearPanel[];
  /** 11~12월에만 있다. 10년치에 들지 않는 올해의 남은 날이다. */
  leftover: readonly Occurrence[];
}

export function tenYears(day: LunarDay, { leapRule, eve }: DayRule, today: string): TenYears {
  const { first, last } = tenYearsOf(today);
  const thisYear = Number(today.slice(0, 4));
  const found = occurrences(day, { from: thisYear, to: last, leapRule, eve });
  const of = (year: number) => found.filter(({ date }) => date.startsWith(String(year)));
  return {
    panels: Array.from({ length: YEARS }, (_, i) => ({ year: first + i, days: of(first + i) })),
    leftover: thisYear < first ? of(thisYear).filter(({ date }) => date >= today) : [],
  };
}

/**
 * 그 윤달이 다음에 드는 양력 해다. 지난 윤달은 세지 않고 2100년까지 없으면 null 이다.
 * 윤11월은 양력 새해에 걸치므로 음력 해가 아니라 그달 첫날의 양력 해를 낸다.
 */
export function comingLeapYear(month: number, today: string): number | null {
  let from = Number(today.slice(0, 4)) - 1;
  for (;;) {
    const lunarYear = nextLeapYear(month, from);
    if (lunarYear === null) return null;
    const first = occurrences({ month, day: 1, leap: true }, { from: lunarYear, to: lunarYear + 1, leapRule: "leap", eve: false }).find(
      (found) => found.leap && found.lunarYear === lunarYear,
    );
    if (first !== undefined && first.date >= today) return Number(first.date.slice(0, 4));
    from = lunarYear + 1;
  }
}

/** 1900~2100년에 윤1월과 윤12월은 없다. */
export const hasNoLeap = (month: number): boolean => month === 1 || month === 12;
