/**
 * 달력·시계 시험이 함께 쓰는 fixture 꼴과 따로 셈하는 함수다.
 * 여기서는 단언하지 않는다. 어긋난 자리를 글로 돌려주고 시험이 빈 목록인지 본다.
 * 루트 `node_modules` 에는 `@crossfate/*` 가 없어 패키지 값은 소스 경로로 읽는다.
 */

import type { CalendarBaseDump, CalendarInputSpec } from "@/test-support/reading-calendar";

export const loadEngines = () => import("../../../../packages/engines/src/index");
export const loadDateTools = () => import("../../../../packages/engines/src/date-tools");
export const loadNarrate = () => import("../../../../packages/narrate/src/index");
export const loadReadingAccuracy = () => import("@/test-support/reading-accuracy");
export const loadReadingCalendar = () => import("@/test-support/reading-calendar");

export interface ClockTransitionRow {
  startsAtWall: string;
  utcOffsetMinutes: number;
  standardOffsetMinutes: number;
  dst: boolean;
}

/** `korea-clock-boundaries.json` 의 한 행. 한국 이력을 쓰지 않는 행은 `expected` 가 null 이다. */
export interface ClockBoundaryRow {
  input: CalendarInputSpec;
  expected: {
    instantUtc: string;
    gap: boolean;
    overlap: boolean;
    pillarClock: { date: string; time: string };
    dayPillar: string;
    hourPillar: string;
  } | null;
}

export interface LongitudeBoundaryRow {
  input: CalendarInputSpec;
  expected: { pillarClock: { date: string; time: string }; dayPillar: string; hourPillar: string };
}

export interface LongitudeBoundaryHead {
  ziRule: { name: string; url: string; checkedAt: string; rule: string };
  birthplaces: { name: string; id: string; lat: number; lon: number }[];
}

export type BaseSample = CalendarBaseDump["samples"][number];

/** 덤프에서 id 로 표본을 찾는다. 없으면 덤프가 잘못된 것이라 던진다. */
export function sampleFinder(dump: CalendarBaseDump): (id: string) => BaseSample {
  const byId = new Map(dump.samples.map((sample) => [sample.id, sample]));
  return (id) => {
    const found = byId.get(id);
    if (found === undefined) throw new Error(`덤프에 표본이 없다: ${id}`);
    return found;
  };
}

// ---------------------------------------------------------------- 간지 따로 셈

const STEMS = "갑을병정무기경신임계";
const BRANCHES = "자축인묘진사오미신유술해";
const DAY_MS = 86_400_000;
/** 1970-01-01 의 율리우스일(정오 기준 정수)이다. */
const UNIX_EPOCH_JDN = 2_440_588;

/** 갑자가 0 인 60갑자 번호. `(율리우스일 + 49) mod 60` 이다. */
function dayIndexOf(date: string): number {
  return (Date.parse(`${date}T00:00:00Z`) / DAY_MS + UNIX_EPOCH_JDN + 49) % 60;
}

export function dayPillarByHand(date: string): string {
  const index = dayIndexOf(date);
  return `${STEMS[index % 10]}${BRANCHES[index % 12]}`;
}

/** 23시대는 다음 날 일간으로 자시의 천간을 센다. */
export function hourPillarByHand(date: string, time: string): string {
  const hour = Number(time.slice(0, 2));
  const branch = Math.floor((hour + 1) / 2) % 12;
  const dayStem = (dayIndexOf(date) + (hour === 23 ? 1 : 0)) % 10;
  return `${STEMS[(dayStem * 2 + branch) % 10]}${BRANCHES[branch]}`;
}

// ---------------------------------------------------------------- 시계 따로 셈

/** 시계 글자(`YYYY-MM-DD`, `HH:MM[:SS.mmm]`)를 견주기 좋은 밀리초로 바꾼다. */
export function wallMs(date: string, time: string): number {
  return Date.parse(`${date}T${time.length === 5 ? `${time}:00` : time}Z`);
}

/** 이력에서 그 벽시계 시각에 쓰던 줄을 찾는다. 겹치거나 빈 시각에는 쓰지 않는다. */
export function clockRowAt(history: readonly ClockTransitionRow[], date: string, time: string): ClockTransitionRow {
  const wall = `${date}T${time}`;
  const row = history.filter(({ startsAtWall }) => startsAtWall <= wall).at(-1);
  if (row === undefined) throw new Error(`이력보다 이른 시각이다: ${wall}`);
  return row;
}

// ---------------------------------------------------------------- 덤프 비교

const FLOAT_TOLERANCE = 1e-9;

/** JSON 으로 옮긴 두 값이 다른 자리를 낸다. 소수만 1e-9 안에서 같다고 본다. */
export function valueDiffs(actual: unknown, expected: unknown, at = ""): string[] {
  if (typeof actual === "number" && typeof expected === "number") {
    const same =
      Number.isInteger(actual) && Number.isInteger(expected)
        ? actual === expected
        : Math.abs(actual - expected) <= FLOAT_TOLERANCE;
    return same ? [] : [`${at}: 기준 ${expected}, 실제 ${actual}`];
  }
  if (actual !== null && expected !== null && typeof actual === "object" && typeof expected === "object") {
    const [a, e] = [actual as Record<string, unknown>, expected as Record<string, unknown>];
    return [...new Set([...Object.keys(e), ...Object.keys(a)])].flatMap((key) => valueDiffs(a[key], e[key], `${at}.${key}`));
  }
  return actual === expected ? [] : [`${at}: 기준 ${JSON.stringify(expected)}, 실제 ${JSON.stringify(actual)}`];
}

export const asJson = (value: unknown): unknown => JSON.parse(JSON.stringify(value));
