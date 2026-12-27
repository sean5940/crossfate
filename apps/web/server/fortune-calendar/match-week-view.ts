/**
 * 궁합 페이지 이번 주 자리 판정이다 (ADR-0006 6절 `match-week-view.ts`).
 * 기준 시각은 인자로만 받는다. `getNow`·단계 표지·소유 쿠키는 읽지 않고 그 판단은 페이지가 뷰를 부르기 전에 한다.
 *
 * Source 배치 확인(impl 문서 N절 행 9·10): 궁합 페이지는 `app/[locale]/match/[id]/page.tsx` 이고 한국어 주소는 접두어 없이 `/match/<id>` 다
 * (`apps/web/i18n/config.ts:14,24-36,57-61`).
 */

import { fortuneScreens } from "@/i18n/fortune-calendar-screens";

import { formatWeekRange } from "./date-format";
import { isWeekKey, kstWeekKey, kstYear, nextChangeMonday } from "./kst-period";
import type { WeekKey } from "./kst-period";
import { getPersonSource } from "./person-source";
import { getPeriodDeepView, listBoughtPastPeriods } from "./period-deep-view";
import type { PeriodDeepView, PeriodDeepViewDeps } from "./period-deep-view";
import { parsePaidMarker } from "./products";
import type { PaidMarker } from "./products";
import { computeWeeklyBasis } from "./weekly-basis";
import { weeklyLine } from "./weekly-content";
import { yearMatchLine } from "./year-content";

export interface MatchWeekView {
  week: WeekKey;
  /** 화면 언어로 적은 월요일~일요일 */
  weekRange: string;
  line: string;
  /** `nextChangeMonday(now)` */
  nextChange: WeekKey;
  yearMatch: { year: number; line: string };
  current: PeriodDeepView;
  pastWeeks: readonly WeekKey[];
  /** selectedWeek 가 pastWeeks 에 있을 때만 값이 있다. */
  selected: PeriodDeepView | null;
  /** paid 인자가 current·selected 가운데 pre_open·opened 인 자리를 가리킬 때만 값이 있다. */
  paid: PaidMarker | null;
}

/** 주 표지이고 그 주의 자리가 열기 전이거나 열린 상태일 때만 표지를 돌려준다. */
function paidOf(marker: PaidMarker | null, views: readonly (PeriodDeepView | null)[]): PaidMarker | null {
  if (marker === null || marker.kind !== "week") return null;
  const hit = views.some((view) => view !== null && view.periodKey === marker.week && view.kind !== "not_bought");
  return hit ? marker : null;
}

/** 궁합이 없으면 null 이다. */
export async function getMatchWeekView(
  matchId: string,
  now: Date,
  query?: { week?: string; paid?: string },
  deps?: PeriodDeepViewDeps,
  locale = "ko",
): Promise<MatchWeekView | null> {
  const [pair, pastWeeks] = await Promise.all([
    getPersonSource().pair(matchId),
    listBoughtPastPeriods({ product: "week-deep", subjectId: matchId, now }, deps),
  ]);
  if (pair === null) return null;

  const week = kstWeekKey(now);
  const year = kstYear(now);
  const current = await getPeriodDeepView({ product: "week-deep", subjectId: matchId, periodKey: week, locale }, deps);

  const picked = query?.week;
  const selected =
    picked !== undefined && isWeekKey(picked) && pastWeeks.includes(picked)
      ? await getPeriodDeepView({ product: "week-deep", subjectId: matchId, periodKey: picked, locale }, deps)
      : null;

  return {
    week,
    weekRange: formatWeekRange(fortuneScreens(locale)?.dates, week),
    line: weeklyLine(computeWeeklyBasis(pair, week), locale),
    nextChange: nextChangeMonday(now),
    yearMatch: { year, line: yearMatchLine(pair, year, locale) },
    current,
    pastWeeks,
    selected,
    paid: paidOf(parsePaidMarker(query?.paid), [current, selected]),
  };
}
