/**
 * 올해 운세와 그해 문장 조립의 스텁이다 (ADR-0005 6절 `year-content.ts`). TASK-5 가 채운다.
 *
 * Source 배치 확인(impl 문서 N절 행 3): 기존 올해 문장은 `thisYearLine(readings, locale)` 이고 입력은 `readings.saju.raw.currentYear` 다
 * (`packages/narrate/src/fortune.ts:195-203`). 결과 페이지가 `{thisYearLine(readings, locale)}` 로 그린다 (`result/[id]/page.tsx:139`).
 */

import type { ReportSection } from "@/server/open-step/report-content-source";

import type { FortunePair, FortunePerson } from "./person-source";

export const YEAR_DEEP_SECTION_TITLES = ["올해의 큰 흐름", "달마다 흐름", "올해의 조언"] as const;

/** '<year>년은 …' */
export function yearFortune(_person: FortunePerson, _year: number): string {
  return "";
}

/** 세 섹션이고 제목은 `YEAR_DEEP_SECTION_TITLES` 순서다. ADR-0006 `deep-content.ts` 만 부른다. */
export function yearDeepSections(_person: FortunePerson, _year: number): readonly ReportSection[] {
  return [];
}

/** '<year>년에는 …' */
export function yearMatchLine(_pair: FortunePair, _year: number): string {
  return "";
}

/** 앞의 '<YYYY>년: ' 은 붙이지 않는다. */
export function workYearLine(_viewer: FortunePerson, _peer: FortunePerson, _year: number): string {
  return "";
}

/** `WORK_TIP_LINES` 에서 고른다. ADR-0007 `group-deep-content.ts` 만 부른다. */
export function workTipYearLine(_viewer: FortunePerson, _peer: FortunePerson, _year: number): string {
  return "";
}
