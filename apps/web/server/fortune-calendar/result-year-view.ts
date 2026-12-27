/**
 * 결과 페이지 올해 자리 판정이다 (ADR-0006 6절 `result-year-view.ts`).
 * 기준 시각은 인자로만 받는다. 단계 표지·소유 쿠키는 읽지 않고 그 판단은 페이지가 뷰를 부르기 전에 한다.
 *
 * Source 배치 확인(impl 문서 N절 행 3): 기존 올해 문장은 `thisYearLine(readings, locale)` 이고 결과 페이지가 그린다
 * (`packages/narrate/src/fortune.ts:195-203`·`apps/web/app/[locale]/result/[id]/page.tsx:139`).
 */

import { getPurchaseStore } from "@/server/purchases/purchase-store";

import { isYearKey, kstYear, nextNewYear } from "./kst-period";
import { getPersonSource } from "./person-source";
import { getPeriodDeepView, listBoughtPastPeriods } from "./period-deep-view";
import type { PeriodDeepView, PeriodDeepViewDeps } from "./period-deep-view";
import { parsePaidMarker } from "./products";
import type { PaidMarker } from "./products";
import { yearFortune } from "./year-content";

export interface ResultYearView {
  year: number;
  fortune: string;
  nextChangeYear: number;
  current: PeriodDeepView;
  pastYears: readonly number[];
  selected: PeriodDeepView | null;
  paid: PaidMarker | null;
}

/** 연 표지이고 그해의 자리가 열기 전이거나 열린 상태일 때만 표지를 돌려준다. */
function paidOf(marker: PaidMarker | null, views: readonly (PeriodDeepView | null)[]): PaidMarker | null {
  if (marker === null || marker.kind !== "year") return null;
  const hit = views.some((view) => view !== null && view.periodKey === String(marker.year) && view.kind !== "not_bought");
  return hit ? marker : null;
}

export async function getResultYearView(
  resultId: string,
  now: Date,
  query?: { year?: string; paid?: string },
  deps?: PeriodDeepViewDeps,
  locale = "ko",
): Promise<ResultYearView | null> {
  const resolved = deps ?? { store: getPurchaseStore() };
  const [person, bought] = await Promise.all([
    getPersonSource().person(resultId),
    listBoughtPastPeriods({ product: "year-deep", subjectId: resultId, now }, resolved),
  ]);
  if (person === null) return null;

  const pastYears = bought.map(Number);
  const year = kstYear(now);
  const current = await getPeriodDeepView({ product: "year-deep", subjectId: resultId, periodKey: String(year), locale }, resolved);

  const picked = query?.year;
  const selected =
    picked !== undefined && isYearKey(picked) && pastYears.includes(Number(picked))
      ? await getPeriodDeepView({ product: "year-deep", subjectId: resultId, periodKey: picked, locale }, resolved)
      : null;

  return {
    year,
    fortune: yearFortune(person, year, locale),
    nextChangeYear: nextNewYear(now),
    current,
    pastYears,
    selected,
    paid: paidOf(parsePaidMarker(query?.paid), [current, selected]),
  };
}
