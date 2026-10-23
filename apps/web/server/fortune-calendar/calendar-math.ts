/**
 * 일진·세운·십신 무리·개인 수 계산이다 (ADR-0005 6절 `calendar-math.ts`).
 * 일진·세운·십신은 채웠고 개인 수 함수는 아직 스텁이다. 스텁 함수는 반환 타입의 기본값만 돌려주고 throw 하지 않는다.
 * Source 배치 확인(impl 문서 N절 행 1): 기존 일주 식이 ADR 식과 같다. 일주는 `pillarFromIndex(julianDayNumber(y,m,d) + 49)` 이고
 * 순번은 `((n % 60) + 60) % 60`, 천간은 `i % 10`, 지지는 `i % 12` 다. 근거는 `packages/engines/src/saju/ganzhi.ts:58-69`·`julian.ts:80-93`.
 * `@crossfate/engines` 루트는 `dayPillar`·`STEMS` 를 값으로 내보내지 않는다. 열네 날 대조는 `day-pillar-crosscheck.test.ts` 가 맡는다.
 */

import { julianDayNumber } from "@crossfate/engines";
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
export function dayPillar(date: DateKey): Pillar {
  const [year = 0, month = 1, day = 1] = date.split("-").map(Number);
  return pillarFromIndex(julianDayNumber(year, month, day) + 49);
}

/** (year - 4) mod 60. 양력 해 경계 */
export function yearPillar(year: number): Pillar {
  return pillarFromIndex(year - 4);
}

function pillarFromIndex(n: number): Pillar {
  const index = ((n % 60) + 60) % 60;
  return { index, stem: (index % 10) as Stem, branch: (index % 12) as Branch };
}

/** 상생 순서다. 앞이 뒤를 낳고 마지막 수가 처음 목을 낳는다 */
const ELEMENT_ORDER: readonly Element[] = ["wood", "fire", "earth", "metal", "water"];

function elementOrder(stem: Stem): number {
  return Math.floor(stem / 2);
}

export function stemElement(stem: Stem): Element {
  return ELEMENT_ORDER[elementOrder(stem)] ?? "wood";
}

export type TenGodGroup = "peer" | "output" | "wealth" | "officer" | "resource";

/** 동점 순서이자 `groupIndex` 의 기준이다. */
export const TEN_GOD_GROUP_ORDER: readonly TenGodGroup[] = ["resource", "peer", "output", "wealth", "officer"];

/** `TEN_GOD_GROUP_ORDER` 안 순번 */
export function groupIndex(group: TenGodGroup): number {
  return TEN_GOD_GROUP_ORDER.indexOf(group);
}

/** 내 오행에서 그날 오행까지 상생 순서로 센 거리(0~4)에 대응하는 무리다 */
const GROUP_BY_ELEMENT_DISTANCE: readonly TenGodGroup[] = ["peer", "output", "wealth", "officer", "resource"];

function elementDistance(dayMaster: Stem, other: Stem): number {
  return (elementOrder(other) - elementOrder(dayMaster) + 5) % 5;
}

export function tenGodGroup(dayMaster: Stem, other: Stem): TenGodGroup {
  return GROUP_BY_ELEMENT_DISTANCE[elementDistance(dayMaster, other)] ?? "peer";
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
export function tenGod(dayMaster: Stem, other: Stem): TenGod {
  const [sameParity, otherParity] = TEN_GODS_BY_GROUP[tenGodGroup(dayMaster, other)];
  return dayMaster % 2 === other % 2 ? sameParity : otherParity;
}

/** 무리마다 [음양이 같을 때, 다를 때] 순서다 */
const TEN_GODS_BY_GROUP: Record<TenGodGroup, readonly [TenGod, TenGod]> = {
  peer: ["bigyeon", "geopjae"],
  output: ["siksin", "sanggwan"],
  wealth: ["pyeonjae", "jeongjae"],
  officer: ["pyeongwan", "jeonggwan"],
  resource: ["pyeonin", "jeongin"],
};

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
