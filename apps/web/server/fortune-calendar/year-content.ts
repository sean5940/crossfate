/**
 * 올해 운세와 그해 문장 조립의 스텁이다 (ADR-0005 6절 `year-content.ts`). TASK-5 가 채운다.
 *
 * Source 배치 확인(impl 문서 N절 행 3): 기존 올해 문장은 `thisYearLine(readings, locale)` 이고 입력은 `readings.saju.raw.currentYear` 다
 * (`packages/narrate/src/fortune.ts:195-203`). 결과 페이지가 `{thisYearLine(readings, locale)}` 로 그린다 (`result/[id]/page.tsx:139`).
 */

import type { ReportSection } from "@/server/open-step/report-content-source";

import { personalMonthNumber, personalYearNumber, tenGod, tenGodGroup, yearPillar } from "./calendar-math";
import type { FortunePair, FortunePerson } from "./person-source";
import {
  YEAR_ADVICE_LINES,
  YEAR_FLOW_GOD_LINES,
  YEAR_FLOW_NUMBER_LINES,
  YEAR_FORTUNE_LINES,
  YEAR_MONTH_LINES,
  YEAR_PLACEHOLDER,
} from "./year-dictionary";

export const YEAR_DEEP_SECTION_TITLES = ["올해의 큰 흐름", "달마다 흐름", "올해의 조언"] as const;

/** 사전 문장의 `{year}` 자리를 그해 숫자로 바꾼다. */
function fillYear(sentence: string, year: number): string {
  return sentence.split(YEAR_PLACEHOLDER).join(String(year));
}

/** '<year>년은 …'. 그해 천간과 일간의 십신 열에서 개인년 수 번째 문장을 꺼낸다. */
export function yearFortune(person: FortunePerson, year: number): string {
  const god = tenGod(person.dayMaster, yearPillar(year).stem);
  const sentence = YEAR_FORTUNE_LINES[god][personalYearNumber(person.birth, year) - 1];
  return sentence === undefined ? "" : fillYear(sentence, year);
}

/** 세 섹션이고 제목은 `YEAR_DEEP_SECTION_TITLES` 순서다. ADR-0006 `deep-content.ts` 만 부른다. */
export function yearDeepSections(person: FortunePerson, year: number): readonly ReportSection[] {
  const yearStem = yearPillar(year).stem;
  const god = tenGod(person.dayMaster, yearStem);
  const number = personalYearNumber(person.birth, year);
  const months = Array.from({ length: 12 }, (_, i) => {
    const month = i + 1;
    return `${month}월 ${YEAR_MONTH_LINES[personalMonthNumber(person.birth, year, month) - 1]}`;
  });
  const [flowTitle, monthTitle, adviceTitle] = YEAR_DEEP_SECTION_TITLES;
  return [
    { title: flowTitle, body: `${YEAR_FLOW_GOD_LINES[god]} ${YEAR_FLOW_NUMBER_LINES[number - 1]}` },
    { title: monthTitle, body: months.join("\n") },
    { title: adviceTitle, body: `${year}년에는 ${YEAR_ADVICE_LINES[tenGodGroup(person.dayMaster, yearStem)]}` },
  ];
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
