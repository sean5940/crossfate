/**
 * 이번 주 한 줄 운세와 상세 풀이 조립의 스텁이다 (ADR-0005 6절 `weekly-content.ts`). TASK-2 가 채운다.
 * `weeklyDeepSections` 는 ADR-0006 `deep-content.ts` 만 부른다.
 */

import type { WeekKey } from "./kst-period";
import type { LottoLine } from "./lotto";
import type { FortunePair } from "./person-source";
import type { WeeklyBasis } from "./weekly-basis";

export const WEEK_DEEP_SECTION_TITLES = ["상세 풀이", "데이트 코스", "로또 번호 5게임"] as const;

/** 판은 `WEEKLY_LINE_POOLS[weekOrdinal(basis.week) % 2]` 다. */
export function weeklyLine(_basis: WeeklyBasis): string {
  return "";
}

export function weeklyDeepReading(_basis: WeeklyBasis): string {
  return "";
}

/** `timeSlot` = '<요일> <때>', `text` = '<timeSlot> · <placeKind> · <activity>' */
export interface DateCourse {
  timeSlot: string;
  placeKind: string;
  activity: string;
  text: string;
}

export function buildDateCourse(_basis: WeeklyBasis): DateCourse {
  return { timeSlot: "", placeKind: "", activity: "", text: "" };
}

export interface WeeklyDeepSections {
  reading: string;
  dateCourse: DateCourse;
  lotto: readonly LottoLine[];
}

export function weeklyDeepSections(_pair: FortunePair, _matchId: string, _week: WeekKey): WeeklyDeepSections {
  return { reading: "", dateCourse: { timeSlot: "", placeKind: "", activity: "", text: "" }, lotto: [] };
}
