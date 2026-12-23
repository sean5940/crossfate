/**
 * 태어난 날 366가지와 띠 12가지로 나눈 자기 칸(ADR-0079 2.3).
 *
 * 지금은 이름과 타입만 있다. 칸을 셈하는 함수는 모두 「칸 없음」을 뜻하는 값을 낸다.
 */

import type { SolarDate } from "./calendar/lunar";

/** 366일 × 띠 12. */
export const BIRTH_CELL_COUNT = 4392;

/** 2월 29일에 태어날 수 없는 띠의 칸 번호. */
export const UNREACHABLE_BIRTH_CELLS: readonly number[] = [];

/** `dateIndex` 는 1월 1일이 0, 2월 29일이 59, 12월 31일이 365 다. `ddiBranch` 는 자 0 ~ 해 11 이다. */
export type BirthCell = { month: number; day: number; dateIndex: number; ddiBranch: number; index: number };

/** 윤년 달력에서 그 날의 번호. 없는 날이면 -1 이다. */
export function dateIndexOf(_month: number, _day: number): number {
  return -1;
}

/** 칸 번호. */
export function cellIndexOf(_dateIndex: number, _ddiBranch: number): number {
  return -1;
}

/** 양력 생일과 한국 시각으로 자기 칸을 찾는다. 셀 수 없으면 null 이다. */
export function birthCellOf(
  _birth: SolarDate,
  _birthTime?: { hour: number; minute: number },
): BirthCell | null {
  return null;
}

/** 모든 칸을 번호 순으로 낸다. */
export function allBirthCells(): readonly BirthCell[] {
  return [];
}
