import "server-only";

/**
 * 기간 상세 본문을 만드는 유일한 길의 스텁이다 (ADR-0006 6절 `deep-content.ts`). TASK-2·9 이후 채운다.
 *
 * Source 배치 확인(impl 문서 N절 행 4): 기존 luck-deep·match-deep 본문은 `computeAll(input)` 을 `now` 없이 불러 시계를 읽는다
 * (`server/open-step/report-content-source.ts:51,69-70`). 이 task 가 `computeAll` 기본값을 기준 날짜로 고정했다.
 */

import type { ReportSection } from "@/server/open-step/report-content-source";
import type { GroupDeepBody } from "@/server/groups/group-deep-content";
import type { PeriodProduct } from "@/server/purchases/purchase-store";

import type { WeeklyDeepSections } from "./weekly-content";

export type PeriodDeepBody =
  | { product: "week-deep"; sections: WeeklyDeepSections }
  | { product: "year-deep"; sections: readonly ReportSection[] };

/** 부르는 곳은 `period-deep-view.ts`·`open-period-deep.ts` 뿐이다. */
export async function loadPeriodDeepBody(_input: {
  product: "week-deep" | "year-deep";
  subjectId: string;
  periodKey: string;
}): Promise<PeriodDeepBody | null> {
  return null;
}

/** ADR-0007 `groupDeepMembers` 를 부른다. 부르는 곳은 `group-deep-view.ts`·`group-actions.ts`(굳히기)·`open-period-deep.ts` 뿐이다. */
export async function loadGroupDeepBody(input: {
  groupId: string;
  viewerResultId: string;
  year: number;
}): Promise<GroupDeepBody> {
  return { year: input.year, members: [] };
}

/** 목차·담긴 것 항목 이름이다. week -> `WEEK_DEEP_SECTION_TITLES`, year -> `YEAR_DEEP_SECTION_TITLES`, group -> `GROUP_DEEP_SECTION_TITLES`. */
export function deepOutline(_product: PeriodProduct): readonly string[] {
  return [];
}
