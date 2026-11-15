/* eslint-disable @typescript-eslint/no-unused-vars -- 계산·출력 몸체는 TASK-2 가 채우는 스텁 */
/**
 * 결과 수를 세는 운영 스크립트가 연기 테스트 표지가 붙은 결과를 빼고 세도록 돕는 모듈이다 (ADR-0031 6절).
 *
 * 지금은 스텁이라 계산 함수는 칸마다 기본값을 낸다. 표지 표에서 읽는 칸은 `result_id` 하나뿐이다.
 * 운영자가 Node 로 직접 읽는 파일이라 상대 import 에 `.ts` 확장자를 붙이고 `@/` 별칭을 값 import 에 쓰지 않는다.
 */
import type { ConversionResult } from "./conversion.ts";
import type { LuckDeepPurchaseRow, PersonalResultRow } from "./conversion-source.ts";
import type { Period } from "./period.ts";
import type { YearlyRevisitResult } from "./revisit.ts";
import type { WeeklyViewRow } from "./weekly-views.ts";

/** 결과 수를 세는 운영 스크립트 이름이다. 더 찾으면 더한다. */
export const RESULT_COUNT_SCRIPTS = ["conversion-rate", "yearly-revisit"] as const;

/** 결과 수 스크립트가 표지 표에서 읽는 칸이다. */
export const SMOKE_MARKER_READ_COLUMNS = { smoke_markers: ["result_id"] } as const;

export function excludeSmokeMarked<T extends { id: string }>(
  rows: readonly T[],
  marked: ReadonlySet<string>,
): { kept: T[]; excluded: T[] } {
  return { kept: [], excluded: [] };
}

/** `excludedMarked` 는 기간 안 표지 결과 수다. */
export interface MarkedConversionResult {
  conversion: ConversionResult;
  excludedMarked: number;
}

export function computeConversionExcludingMarked(
  results: readonly PersonalResultRow[],
  purchases: readonly LuckDeepPurchaseRow[],
  period: Period,
  marked: ReadonlySet<string>,
): MarkedConversionResult {
  return {
    conversion: { period, results: 0, convertedResults: 0, ratePercent: null, orphanPaid: 0 },
    excludedMarked: 0,
  };
}

export function formatMarkedConversion(result: MarkedConversionResult): string[] {
  return [];
}

/** `excludedMarked` 는 KST 2026년 표지 결과 수다. */
export interface MarkedYearlyRevisitResult {
  revisit: YearlyRevisitResult;
  excludedMarked: number;
}

export function computeYearlyRevisitExcludingMarked(
  results: ReadonlyArray<{ id: string; createdAt: Date }>,
  rows: readonly WeeklyViewRow[],
  marked: ReadonlySet<string>,
): MarkedYearlyRevisitResult {
  return {
    revisit: { cohortYear: 0, weeks: [], denominator: 0, numerator: 0, ratePercent: null },
    excludedMarked: 0,
  };
}

export function formatMarkedYearlyRevisit(result: MarkedYearlyRevisitResult, ranAt: Date): string[] {
  return [];
}
