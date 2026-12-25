import "server-only";

/**
 * 기간 상세 본문을 만드는 유일한 길의 스텁이다 (ADR-0006 6절 `deep-content.ts`). TASK-2·9 이후 채운다.
 *
 * Source 배치 확인(impl 문서 N절 행 4): 기존 luck-deep·match-deep 본문은 `computeAll` 에 앱의 고정 기준 시각
 * `FIXED_READING_REFERENCE_TIME`(`server/reading-reference-time.ts`)을 넘겨 시계를 읽지 않는다
 * (`server/open-step/report-content-source.ts`).
 */

import type { ReportSection } from "@/server/open-step/report-content-source";
import type { GroupDeepBody } from "@/server/groups/group-deep-content";
import type { PeriodProduct } from "@/server/purchases/purchase-store";

import { GROUP_DEEP_SECTION_TITLES, groupDeepMembers } from "@/server/groups/group-deep-content";

import { isWeekKey, isYearKey } from "./kst-period";
import { getPersonSource } from "./person-source";
import type { WeeklyDeepSections } from "./weekly-content";
import { WEEK_DEEP_SECTION_TITLES, weeklyDeepSections } from "./weekly-content";
import { YEAR_DEEP_SECTION_TITLES, yearDeepSections } from "./year-content";

export type PeriodDeepBody =
  | { product: "week-deep"; sections: WeeklyDeepSections }
  | { product: "year-deep"; sections: readonly ReportSection[] };

/**
 * 기간 키 꼴이 맞고 짝(week)이나 사람(year)이 저장소에 있을 때만 본문을 만든다. 아니면 null 이다.
 * 사람 출처를 읽다 던진 오류는 가리지 않는다. 부른 쪽이 `store_failed` 로 바꾼다.
 * 부르는 곳은 `period-deep-view.ts`·`open-period-deep.ts`·`paid-sale/free-open-report.ts`(무료 열기) 뿐이다.
 */
export async function loadPeriodDeepBody(input: {
  product: "week-deep" | "year-deep";
  subjectId: string;
  periodKey: string;
  /** 보는 사람의 화면 언어다. 없으면 한국어다. */
  locale?: string;
}): Promise<PeriodDeepBody | null> {
  if (input.product === "week-deep") {
    if (!isWeekKey(input.periodKey)) return null;
    const pair = await getPersonSource().pair(input.subjectId);
    if (pair === null) return null;
    return { product: "week-deep", sections: weeklyDeepSections(pair, input.subjectId, input.periodKey, input.locale) };
  }
  if (!isYearKey(input.periodKey)) return null;
  const person = await getPersonSource().person(input.subjectId);
  if (person === null) return null;
  return { product: "year-deep", sections: yearDeepSections(person, Number(input.periodKey), input.locale) };
}

/** ADR-0007 `groupDeepMembers` 를 부른다. 부르는 곳은 `group-deep-view.ts`·`group-actions.ts`(굳히기)·`open-period-deep.ts` 뿐이다. */
export async function loadGroupDeepBody(input: {
  groupId: string;
  viewerResultId: string;
  year: number;
  locale?: string;
}): Promise<GroupDeepBody> {
  return { year: input.year, members: await groupDeepMembers(input) };
}

/** 목차·담긴 것 항목 이름이다. 결제가 있는 한국어 화면만 쓰므로 다른 언어는 빈 목록이다. week -> `WEEK_DEEP_SECTION_TITLES`, year -> `YEAR_DEEP_SECTION_TITLES`, group -> `GROUP_DEEP_SECTION_TITLES`. */
export function deepOutline(product: PeriodProduct, locale = "ko"): readonly string[] {
  if (locale !== "ko") return [];
  if (product === "week-deep") return WEEK_DEEP_SECTION_TITLES;
  if (product === "year-deep") return YEAR_DEEP_SECTION_TITLES;
  return GROUP_DEEP_SECTION_TITLES;
}
