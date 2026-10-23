/**
 * 궁합 페이지 이번 주 자리 판정의 스텁이다 (ADR-0006 6절 `match-week-view.ts`). TASK-6 이 채운다. 스텁은 null 을 돌려준다.
 *
 * Source 배치 확인(impl 문서 N절 행 9·10): 궁합 페이지는 `app/[locale]/match/[id]/page.tsx` 이고 한국어 주소는 접두어 없이 `/match/<id>` 다
 * (`apps/web/i18n/config.ts:14,24-36,57-61`).
 */

import type { PaidMarker } from "./products";
import type { WeekKey } from "./kst-period";
import type { PeriodDeepView, PeriodDeepViewDeps } from "./period-deep-view";

export interface MatchWeekView {
  week: WeekKey;
  /** `formatWeekRangeKo(week)` */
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

/** 궁합이 없으면 null 이다. */
export async function getMatchWeekView(
  _matchId: string,
  _now: Date,
  _query?: { week?: string; paid?: string },
  _deps?: PeriodDeepViewDeps,
): Promise<MatchWeekView | null> {
  return null;
}
