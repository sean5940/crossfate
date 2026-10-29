/**
 * 재열람 비율 계산이다 (ADR-0008 6절 `revisit.ts`). 주간·해 단위 비율과 보고 행, 빠진 월요일, 출력 틀을 둔다.
 *
 * 결과의 만든 시각은 `readings.created_at` 이고 값은 `new Date().toISOString()` (UTC `Z`) 이다
 * (`migrations/0001_init.sql`·`lib/db/d1.ts:93-103`). 올해 단계 재열람 분모는 이 시각의 KST 연도가 2026 인 결과다.
 * 지워진 결과는 표에 없으니 분모에 들지 않는다 (ADR-0008 N절).
 *
 * 운영 스크립트가 Node 로 직접 읽으므로 값 import 는 상대 경로 `.ts` 로 쓴다.
 */

import type { DateKey, WeekKey } from "@/server/fortune-calendar/kst-period";

import {
  isWeekKey,
  kstDateKey,
  kstWeekKey,
  kstYear,
  nextWeekKey,
  previousWeekKey,
  weekStartsAt,
} from "../fortune-calendar/kst-period.ts";
import { formatKst } from "../time.ts";
import type { ViewKind, WeeklyViewRow } from "./weekly-views";

export const YEARLY_REVISIT_WEEKS = ["2027-01-04", "2027-01-11", "2027-01-18", "2027-01-25"] as const;

export const YEARLY_REVISIT_COHORT_YEAR = 2026;

const KINDS: readonly ViewKind[] = ["match", "result", "group"];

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

function ratePercentOf(numerator: number, denominator: number): number | null {
  return denominator === 0 ? null : Math.round((numerator / denominator) * 10000) / 100;
}

/** 분모는 앞 주에 연 주소 수이고 분자는 그 주소 가운데 대상 주에도 연 수다. 월요일이 아닌 주는 던진다. */
export function computeWeeklyRevisit(rows: readonly WeeklyViewRow[], targetWeek: WeekKey): WeeklyRevisitResult {
  if (!isWeekKey(targetWeek)) {
    throw new Error(`대상 주는 월요일의 YYYY-MM-DD 여야 한다: ${targetWeek}`);
  }
  const previousWeek = previousWeekKey(targetWeek);
  const lines = KINDS.map((kind): RevisitLine => {
    const idsOf = (week: WeekKey) =>
      new Set(rows.filter((row) => row.kind === kind && row.week === week).map((row) => row.targetId));
    const previousIds = idsOf(previousWeek);
    const targetIds = idsOf(targetWeek);
    const numerator = [...previousIds].filter((id) => targetIds.has(id)).length;
    return {
      kind,
      denominator: previousIds.size,
      numerator,
      ratePercent: ratePercentOf(numerator, previousIds.size),
    };
  });
  return { targetWeek, previousWeek, lines };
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
  results: ReadonlyArray<{ id: string; createdAt: Date }>,
  rows: readonly WeeklyViewRow[],
): YearlyRevisitResult {
  const cohort = new Set(
    results.filter((result) => kstYear(result.createdAt) === YEARLY_REVISIT_COHORT_YEAR).map((result) => result.id),
  );
  const weeks: readonly string[] = YEARLY_REVISIT_WEEKS;
  const reopened = new Set(
    rows.filter((row) => row.kind === "result" && weeks.includes(row.week) && cohort.has(row.targetId)).map((row) => row.targetId),
  );
  return {
    cohortYear: YEARLY_REVISIT_COHORT_YEAR,
    weeks: YEARLY_REVISIT_WEEKS,
    denominator: cohort.size,
    numerator: reopened.size,
    ratePercent: ratePercentOf(reopened.size, cohort.size),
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
export function toReportRows(result: WeeklyRevisitResult | YearlyRevisitResult, ranAt: Date): RevisitReportRow[] {
  if ("lines" in result) {
    return result.lines.map((line) => ({
      report: "weekly",
      target: result.targetWeek,
      kind: line.kind,
      denominator: line.denominator,
      numerator: line.numerator,
      ratePercent: line.ratePercent,
      ranAt,
    }));
  }
  return [
    {
      report: "yearly",
      target: String(result.cohortYear + 1),
      kind: "result",
      denominator: result.denominator,
      numerator: result.numerator,
      ratePercent: result.ratePercent,
      ranAt,
    },
  ];
}

/** since~until 의 월요일 가운데 그날 KST 에 ranAt 이 있고 target 이 그 앞 주 월요일인 weekly 행이 없는 날이다. */
export function missingRevisitMondays(reports: readonly RevisitReportRow[], since: DateKey, until: DateKey): DateKey[] {
  let monday = kstWeekKey(weekStartsAt(since));
  if (monday < since) monday = nextWeekKey(monday);
  const missing: DateKey[] = [];
  for (; monday <= until; monday = nextWeekKey(monday)) {
    const target = previousWeekKey(monday);
    const done = reports.some(
      (report) => report.report === "weekly" && report.target === target && kstDateKey(report.ranAt) === monday,
    );
    if (!done) missing.push(monday);
  }
  return missing;
}

function percentText(ratePercent: number | null): string {
  return ratePercent === null ? "없음" : `${ratePercent}%`;
}

/** 첫 줄은 `실행 시각: ` + `formatKst(ranAt)`, 이어 종류마다 한 줄, 끝에 JSON 한 줄이다. */
export function formatWeeklyRevisit(result: WeeklyRevisitResult, ranAt: Date): string[] {
  return [
    `실행 시각: ${formatKst(ranAt)}`,
    ...result.lines.map(
      (line) =>
        `${line.kind} (${result.previousWeek} 주 -> ${result.targetWeek} 주): 분모 ${line.denominator}, 분자 ${line.numerator}, 비율 ${percentText(line.ratePercent)}`,
    ),
    JSON.stringify({
      report: "weekly",
      targetWeek: result.targetWeek,
      previousWeek: result.previousWeek,
      ranAt: formatKst(ranAt),
      lines: result.lines.map((line) => ({
        kind: line.kind,
        denominator: line.denominator,
        numerator: line.numerator,
        ratePercent: line.ratePercent,
      })),
    }),
  ];
}

export function formatYearlyRevisit(result: YearlyRevisitResult, ranAt: Date): string[] {
  return [
    `실행 시각: ${formatKst(ranAt)}`,
    `${result.cohortYear}년(KST)에 만든 결과 중 ${result.weeks.join(", ")} 주에 다시 연 결과의 비율이다. 지워진 결과는 분모에 들지 않는다.`,
    `분모 ${result.denominator}, 분자 ${result.numerator}, 비율 ${percentText(result.ratePercent)}`,
    JSON.stringify({
      report: "yearly",
      cohortYear: result.cohortYear,
      weeks: result.weeks,
      ranAt: formatKst(ranAt),
      denominator: result.denominator,
      numerator: result.numerator,
      ratePercent: result.ratePercent,
    }),
  ];
}
