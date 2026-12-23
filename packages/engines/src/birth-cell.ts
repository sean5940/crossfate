/**
 * 태어난 날 366가지와 띠 12가지로 나눈 자기 칸(ADR-0079 2.3).
 *
 * 칸 번호는 `dateIndex × 12 + ddiBranch` 다. 띠는 입춘으로 가른다.
 */

import type { SolarDate } from "./calendar/lunar";
import { ipchunDdiOf } from "./newyear/ddi";

/** 366일 × 띠 12. */
export const BIRTH_CELL_COUNT = 4392;

/** 2월 29일에 태어날 수 없는 띠의 칸 번호. 윤년은 쥐·용·원숭이해뿐이다. */
export const UNREACHABLE_BIRTH_CELLS: readonly number[] = [709, 710, 711, 713, 714, 715, 717, 718, 719];

/** `dateIndex` 는 1월 1일이 0, 2월 29일이 59, 12월 31일이 365 다. `ddiBranch` 는 자 0 ~ 해 11 이다. */
export type BirthCell = { month: number; day: number; dateIndex: number; ddiBranch: number; index: number };

const DDI_COUNT = 12;

/** 윤년 달력의 달마다 날 수. */
const LEAP_MONTH_DAYS: readonly number[] = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

/** 윤년의 모든 날을 차례로 편 목록. 자리가 곧 `dateIndex` 다. */
const LEAP_YEAR_DATES: readonly { month: number; day: number }[] = LEAP_MONTH_DAYS.flatMap((days, i) =>
  Array.from({ length: days }, (_, d) => ({ month: i + 1, day: d + 1 })),
);

/** 윤년 달력에서 그 날의 번호. 없는 날이면 -1 이다. */
export function dateIndexOf(month: number, day: number): number {
  return LEAP_YEAR_DATES.findIndex((date) => date.month === month && date.day === day);
}

/** 칸 번호. 날짜 번호나 띠가 범위 밖이면 -1 이다. */
export function cellIndexOf(dateIndex: number, ddiBranch: number): number {
  if (LEAP_YEAR_DATES[dateIndex] === undefined) return -1;
  if (!Number.isInteger(ddiBranch) || ddiBranch < 0 || ddiBranch >= DDI_COUNT) return -1;
  return dateIndex * DDI_COUNT + ddiBranch;
}

/** 양력 생일과 한국 시각으로 자기 칸을 찾는다. 달력에 없는 날이거나 없는 시각이면 null 이다. */
export function birthCellOf(birth: SolarDate, birthTime?: { hour: number; minute: number }): BirthCell | null {
  const ddi = ipchunDdiOf(birth, birthTime);
  if (ddi === null) return null;
  const { month, day } = birth;
  const dateIndex = dateIndexOf(month, day);
  return { month, day, dateIndex, ddiBranch: ddi.branch, index: cellIndexOf(dateIndex, ddi.branch) };
}

/** 모든 칸을 번호 순으로 낸다. 아무도 들지 않는 칸도 담는다. */
export function allBirthCells(): readonly BirthCell[] {
  return LEAP_YEAR_DATES.flatMap(({ month, day }, dateIndex) =>
    Array.from({ length: DDI_COUNT }, (_, ddiBranch) => ({
      month,
      day,
      dateIndex,
      ddiBranch,
      index: cellIndexOf(dateIndex, ddiBranch),
    })),
  );
}
