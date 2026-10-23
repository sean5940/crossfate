/**
 * 일진·세운·십신 무리·개인 수 계산의 스텁이다 (ADR-0005 6절 `calendar-math.ts`). TASK-1 이 채운다.
 *
 * 스텁은 반환 타입의 기본값만 돌려주고 throw 하지 않는다.
 * Source 배치 확인(impl 문서 N절 행 1): 기존 일주 식이 ADR 식과 같다. 일주는 `pillarFromIndex(julianDayNumber(y,m,d) + 49)` 이고
 * 순번은 `((n % 60) + 60) % 60`, 천간은 `i % 10`, 지지는 `i % 12` 다. 근거는 `packages/engines/src/saju/ganzhi.ts:58-69`·`julian.ts:80-93`.
 * `@crossfate/engines` 루트는 `dayPillar`·`STEMS` 를 값으로 내보내지 않는다. 열네 날 대조는 `day-pillar-crosscheck.test.ts` 가 맡는다.
 */

import type { DateKey, WeekKey } from "./kst-period";

/** 갑을병정무기경신임계 */
export type Stem = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;

/** 자축인묘진사오미신유술해 */
export type Branch = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11;

export type Element = "wood" | "fire" | "earth" | "metal" | "water";

/** `index` 는 육십갑자 순번 0~59 (0 이 갑자) */
export interface Pillar {
  index: number;
  stem: Stem;
  branch: Branch;
}

/** (JDN + 49) mod 60 */
export function dayPillar(_date: DateKey): Pillar {
  return { index: 0, stem: 0, branch: 0 };
}

/** (year - 4) mod 60. 양력 해 경계 */
export function yearPillar(_year: number): Pillar {
  return { index: 0, stem: 0, branch: 0 };
}

export function stemElement(_stem: Stem): Element {
  return "wood";
}

export type TenGodGroup = "peer" | "output" | "wealth" | "officer" | "resource";

/** 동점 순서이자 `groupIndex` 의 기준이다. */
export const TEN_GOD_GROUP_ORDER: readonly TenGodGroup[] = ["resource", "peer", "output", "wealth", "officer"];

/** `TEN_GOD_GROUP_ORDER` 안 순번 */
export function groupIndex(_group: TenGodGroup): number {
  return 0;
}

export function tenGodGroup(_dayMaster: Stem, _other: Stem): TenGodGroup {
  return "peer";
}

export type TenGod =
  | "bigyeon"
  | "geopjae"
  | "siksin"
  | "sanggwan"
  | "pyeonjae"
  | "jeongjae"
  | "pyeongwan"
  | "jeonggwan"
  | "pyeonin"
  | "jeongin";

/** 음양이 같으면 앞(편), 다르면 뒤(정) */
export function tenGod(_dayMaster: Stem, _other: Stem): TenGod {
  return "bigyeon";
}

/** 1~9 */
export function reduceDigits(_n: number): number {
  return 0;
}

/** 양력 */
export interface BirthDate {
  year: number;
  month: number;
  day: number;
}

export function personalYearNumber(_birth: BirthDate, _year: number): number {
  return 0;
}

export function personalWeekNumber(_birth: BirthDate, _week: WeekKey): number {
  return 0;
}

/** reduce(PY + month) */
export function personalMonthNumber(_birth: BirthDate, _year: number, _month: number): number {
  return 0;
}
