/**
 * 기준값 묶음과 새 빌드를 견주는 함수다. TC-004·006·008 과 TC-015 가 같은 함수를 쓴다.
 * 여기서는 단언하지 않는다. 어긋난 자리를 글로 돌려주고 시험이 빈 목록인지 본다.
 * 루트 `node_modules` 에는 `@crossfate/*` 가 없어 패키지 값은 소스 경로로 읽는다.
 */

import type { BirthInput, Branch, Stem, TenGod } from "@crossfate/engines";

export const loadEngines = () => import("../../../../packages/engines/src/index");
export const loadGanzhi = () => import("../../../../packages/engines/src/saju/ganzhi");
export const loadAxes = () => import("../../../../packages/axes/src/index");
/** 시계 이력·경도·23시 갈래를 골라 끄는 계산 입구다(ADR-0080 2.7). */
export const loadEnginesCorrections = () => import("../../../../packages/engines/src/internal/corrections");
export const loadAxesCorrections = () => import("../../../../packages/axes/src/internal/corrections");
export const loadAxesTimingSign = () => import("../../../../packages/axes/src/timing/sign");
export const loadAxesTimingJudge = () => import("../../../../packages/axes/src/timing/judge");
export const loadAxesTimingIndicators = () => import("../../../../packages/axes/src/timing/indicators");
export const loadTimingReconcile = () => import("../../../../packages/narrate/src/timing-reconcile");
export const loadReadingAccuracy = () => import("@/test-support/reading-accuracy");

/** 점검 표본과 상승궁 계산이 쓰는 서울 좌표다. */
export const SEOUL = { lat: 37.5665, lon: 126.978, tzOffsetMinutes: 540 } as const;

/** 달 황경이 기준값과 벌어져도 되는 가장 큰 각도다. */
export const MOON_TOLERANCE_DEG = 0.5;

export interface BranchTenGodRow {
  dayMaster: Stem;
  branch: Branch;
  tenGod: TenGod;
}

export interface ThaiDayRow {
  date: string;
  time: string;
  key: string;
}

export interface MoonRow {
  utc: string;
  longitude: number;
}

/** 십신이 기준값과 다른 칸을 낸다. */
export async function branchTenGodMismatches(rows: readonly BranchTenGodRow[]): Promise<string[]> {
  const { branchTenGod } = await loadEngines();
  return rows.flatMap(({ dayMaster, branch, tenGod }) => {
    const actual = branchTenGod(dayMaster, branch);
    return actual === tenGod ? [] : [`${dayMaster}${branch}: 기준 ${tenGod}, 실제 ${actual}`];
  });
}

/** 요일이 기준값과 다른 행을 낸다. 요일 함수와 체계 계산을 둘 다 본다. */
export async function thaiDayMismatches(rows: readonly ThaiDayRow[]): Promise<string[]> {
  const { computeThai, thaiDayKeyOf } = await loadEngines();
  return rows.flatMap(({ date, time, key }) => {
    const input: BirthInput = { date, time, gender: "female", ...SEOUL };
    const actual = { thaiDayKeyOf: thaiDayKeyOf(date, time), computeThai: computeThai(input).raw.day.key };
    return Object.entries(actual)
      .filter(([, value]) => value !== key)
      .map(([name, value]) => `${date} ${time} ${name}: 기준 ${key}, 실제 ${value}`);
  });
}

/** 원 위에서 잰 두 각도의 거리다. */
export function circularDistance(a: number, b: number): number {
  const gap = Math.abs(a - b);
  return Math.min(gap, 360 - gap);
}

/** 가장 가까운 별자리 경계(30도 배수)까지의 거리다. */
export function distanceToSignBoundary(longitude: number): number {
  const rest = longitude % 30;
  return Math.min(rest, 30 - rest);
}

export interface MoonComparison {
  tooFar: string[];
  wrongSign: string[];
  /** 별자리까지 견준 시각의 수다. */
  signCompared: number;
  maxError: number;
  maxErrorAt: string;
}

/** 달 황경 오차와 별자리를 기준값과 견준다. */
export async function compareMoon(rows: readonly MoonRow[]): Promise<MoonComparison> {
  const { moonLongitudeAt, zodiacIndexOf } = await loadReadingAccuracy();
  const result: MoonComparison = { tooFar: [], wrongSign: [], signCompared: 0, maxError: -1, maxErrorAt: "" };
  for (const { utc, longitude } of rows) {
    const actual = moonLongitudeAt(new Date(utc));
    const error = circularDistance(actual, longitude);
    // NaN 이 나와도 어긋난 것으로 센다.
    if (!(error <= MOON_TOLERANCE_DEG)) result.tooFar.push(`${utc}: 기준 ${longitude}, 실제 ${actual}`);
    if (error > result.maxError) {
      result.maxError = error;
      result.maxErrorAt = utc;
    }
    if (distanceToSignBoundary(longitude) > MOON_TOLERANCE_DEG) {
      result.signCompared += 1;
      // 기준 쪽 별자리는 구현 함수를 쓰지 않고 여기서 센다.
      if (zodiacIndexOf(actual) !== Math.floor(longitude / 30)) result.wrongSign.push(utc);
    }
  }
  return result;
}
