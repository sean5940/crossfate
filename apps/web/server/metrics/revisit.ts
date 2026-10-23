/**
 * 재방문율 계산의 스텁이다 (ADR-0008 6절 `revisit.ts`). TASK-9 가 채운다.
 * 스텁은 월요일이 아니어도 throw 하지 않고 빈 결과를 돌려준다.
 *
 * Source 배치 확인(impl 문서 N절 행 16): 결과의 만든 시각은 `readings.created_at` 이고 값은 `new Date().toISOString()` (UTC `Z`) 이다
 * (`migrations/0001_init.sql`·`lib/db/d1.ts:93-103`). 올해 단계 재방문 분모는 이 시각의 KST 연도가 2026 인 결과다.
 */

import type { DateKey, WeekKey } from "@/server/fortune-calendar/kst-period";

import type { ViewKind, WeeklyViewRow } from "./weekly-views";

export const YEARLY_REVISIT_WEEKS = ["2027-01-04", "2027-01-11", "2027-01-18", "2027-01-25"] as const;

export const YEARLY_REVISIT_COHORT_YEAR = 2026;

/** `ratePercent = Math.round(numerator / denominator * 10000) / 100` 이고 분모 0 이면 null 이다. */
export interface RevisitLine {
  kind: ViewKind;
  denominator: number;
  numerator: number;
  ratePercent: number | null;
}

/** `lines` 는 match, result, group 순서 셋이다. */
export interface WeeklyRevisitResult {
  targetWeek: WeekKey;
  previousWeek: WeekKey;
  lines: readonly RevisitLine[];
}

/** targetWeek 가 월요일이 아니면 던지는 것이 설계이고 스텁은 던지지 않는다. */
export function computeWeeklyRevisit(_rows: readonly WeeklyViewRow[], targetWeek: WeekKey): WeeklyRevisitResult {
  return { targetWeek, previousWeek: "", lines: [] };
}

export interface YearlyRevisitResult {
  cohortYear: number;
  weeks: readonly WeekKey[];
  denominator: number;
  numerator: number;
  ratePercent: number | null;
}

/** 분모는 `kstYear(createdAt) === 2026` 이고 분자는 `YEARLY_REVISIT_WEEKS` 에 kind 'result' 기록이 있는 결과다. */
export function computeYearlyRevisit(
  _results: ReadonlyArray<{ id: string; createdAt: Date }>,
  _rows: readonly WeeklyViewRow[],
): YearlyRevisitResult {
  return {
    cohortYear: YEARLY_REVISIT_COHORT_YEAR,
    weeks: YEARLY_REVISIT_WEEKS,
    denominator: 0,
    numerator: 0,
    ratePercent: null,
  };
}

export interface RevisitReportRow {
  report: "weekly" | "yearly";
  target: string;
  kind: ViewKind;
  denominator: number;
  numerator: number;
  ratePercent: number | null;
  ranAt: Date;
}

/** yearly 는 kind 'result' 한 행이다. */
export function toReportRows(_result: WeeklyRevisitResult | YearlyRevisitResult, _ranAt: Date): RevisitReportRow[] {
  return [];
}

/** since~until 의 월요일 가운데 그날 KST 에 ranAt 이 있고 target 이 그 앞 주 월요일인 weekly 행이 없는 날이다. */
export function missingRevisitMondays(_reports: readonly RevisitReportRow[], _since: DateKey, _until: DateKey): DateKey[] {
  return [];
}

/** 첫 줄은 `실행 시각: ` + `formatKst(ranAt)`, 이어 종류마다 한 줄, 끝에 JSON 한 줄이다. */
export function formatWeeklyRevisit(_result: WeeklyRevisitResult, _ranAt: Date): string[] {
  return [];
}

export function formatYearlyRevisit(_result: YearlyRevisitResult, _ranAt: Date): string[] {
  return [];
}
