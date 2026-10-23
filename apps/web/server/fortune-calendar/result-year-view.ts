/**
 * 결과 페이지 올해 자리 판정의 스텁이다 (ADR-0006 6절 `result-year-view.ts`). TASK-8 이 채운다. 스텁은 null 을 돌려준다.
 *
 * Source 배치 확인(impl 문서 N절 행 3): 기존 올해 문장은 `thisYearLine(readings, locale)` 이고 결과 페이지가 그린다
 * (`packages/narrate/src/fortune.ts:195-203`·`apps/web/app/[locale]/result/[id]/page.tsx:139`).
 */

import type { PaidMarker } from "./products";
import type { PeriodDeepView, PeriodDeepViewDeps } from "./period-deep-view";

export interface ResultYearView {
  year: number;
  fortune: string;
  nextChangeYear: number;
  current: PeriodDeepView;
  pastYears: readonly number[];
  selected: PeriodDeepView | null;
  paid: PaidMarker | null;
}

export async function getResultYearView(
  _resultId: string,
  _now: Date,
  _query?: { year?: string; paid?: string },
  _deps?: PeriodDeepViewDeps,
): Promise<ResultYearView | null> {
  return null;
}
