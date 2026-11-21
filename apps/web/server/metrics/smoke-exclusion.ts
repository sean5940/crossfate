/**
 * 결과 수를 세는 운영 스크립트가 연기 테스트 표지가 붙은 결과를 빼고 세도록 돕는 모듈이다 (ADR-0031 6절).
 *
 * 표지 표에서 읽는 칸은 `result_id` 하나뿐이다. 계산은 기존 `computeConversion`·`computeYearlyRevisit` 를 그대로 부르고
 * 표지 결과를 뺀 목록을 넘긴다. 출력은 기존 `format*` 이 낸 줄에 뺀 수 한 줄과 JSON 칸 하나를 더한다.
 * 운영자가 Node 로 직접 읽는 파일이라 상대 import 에 `.ts` 확장자를 붙이고 `@/` 별칭을 값 import 에 쓰지 않는다.
 */
import { kstYear } from "../fortune-calendar/kst-period.ts";
import { computeConversion, formatConversion } from "./conversion.ts";
import type { ConversionResult } from "./conversion.ts";
import type { LuckDeepPurchaseRow, PersonalResultRow } from "./conversion-source.ts";
import { inPeriod } from "./period.ts";
import type { Period } from "./period.ts";
import { YEARLY_REVISIT_COHORT_YEAR, computeYearlyRevisit, formatYearlyRevisit } from "./revisit.ts";
import type { YearlyRevisitResult } from "./revisit.ts";
import type { WeeklyViewRow } from "./weekly-views.ts";

/** 결과 수를 세는 운영 스크립트 이름이다. 더 찾으면 더한다. */
export const RESULT_COUNT_SCRIPTS = ["conversion-rate", "yearly-revisit"] as const;

/** 결과 수 스크립트가 표지 표에서 읽는 칸이다. */
export const SMOKE_MARKER_READ_COLUMNS = { smoke_markers: ["result_id"] } as const;

/** 입력 순서를 지켜 표지가 없는 것(`kept`)과 있는 것(`excluded`)으로 나눈다. */
export function excludeSmokeMarked<T extends { id: string }>(
  rows: readonly T[],
  marked: ReadonlySet<string>,
): { kept: T[]; excluded: T[] } {
  const kept: T[] = [];
  const excluded: T[] = [];
  for (const row of rows) (marked.has(row.id) ? excluded : kept).push(row);
  return { kept, excluded };
}

/** `excludedMarked` 는 기간 안 표지 결과 수다. */
export interface MarkedConversionResult {
  conversion: ConversionResult;
  excludedMarked: number;
}

/**
 * 표지 결과를 뺀 목록으로 전환을 센다. `orphanPaid` 만 전체 결과 목록으로 센다.
 * 표지 결과에 딸린 구매가 결과 없는 결제로 바뀌지 않게 하려는 것이다.
 */
export function computeConversionExcludingMarked(
  results: readonly PersonalResultRow[],
  purchases: readonly LuckDeepPurchaseRow[],
  period: Period,
  marked: ReadonlySet<string>,
): MarkedConversionResult {
  const { kept, excluded } = excludeSmokeMarked(results, marked);
  return {
    conversion: {
      ...computeConversion(kept, purchases, period),
      orphanPaid: computeConversion(results, purchases, period).orphanPaid,
    },
    excludedMarked: excluded.filter((result) => inPeriod(result.createdAt, period)).length,
  };
}

/** 마지막 JSON 줄 앞에 뺀 수 줄을 끼우고 JSON 끝에 `excludedMarked` 칸을 붙인다. 앞 줄은 그대로다. */
function withExcludedMarked(lines: string[], excludedMarked: number): string[] {
  const json = JSON.parse(lines[lines.length - 1] as string) as Record<string, unknown>;
  return [
    ...lines.slice(0, -1),
    `뺀 표지 결과 수: ${excludedMarked}`,
    JSON.stringify({ ...json, excludedMarked }),
  ];
}

export function formatMarkedConversion(result: MarkedConversionResult): string[] {
  return withExcludedMarked(formatConversion(result.conversion), result.excludedMarked);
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
  const { kept, excluded } = excludeSmokeMarked(results, marked);
  return {
    revisit: computeYearlyRevisit(kept, rows),
    excludedMarked: excluded.filter((result) => kstYear(result.createdAt) === YEARLY_REVISIT_COHORT_YEAR).length,
  };
}

export function formatMarkedYearlyRevisit(result: MarkedYearlyRevisitResult, ranAt: Date): string[] {
  return withExcludedMarked(formatYearlyRevisit(result.revisit, ranAt), result.excludedMarked);
}
