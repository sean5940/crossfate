/**
 * 올해 운세와 그해 문장을 조립한다 (ADR-0005 6절 `year-content.ts`).
 *
 * 그해 궁합(`YEAR_MATCH_LINES`)·일 말투 한 줄(`WORK_YEAR_LINES`)·요령(`WORK_TIP_LINES`)의 판 안 순번 식:
 *   index = (groupIndex(첫째 사람 무리) * 5 + groupIndex(둘째 사람 무리)) * 2 + ((reduceDigits(첫째 개인년 + 둘째 개인년) - 1) % 2)
 * 사전 길이는 50 으로 고정하고 모듈로를 쓰지 않는다. 구현은 `groupSentenceIndex` 다.
 *
 * Source 배치 확인(impl 문서 N절 행 3): 기존 올해 문장은 `thisYearLine(readings, locale)` 이고 입력은 `readings.saju.raw.currentYear` 다
 * (`packages/narrate/src/fortune.ts:195-203`). 결과 페이지가 `{thisYearLine(readings, locale)}` 로 그린다 (`result/[id]/page.tsx:139`).
 */

import type { ReportSection } from "@/server/open-step/report-content-source";

import {
  groupIndex,
  personalMonthNumber,
  personalYearNumber,
  reduceDigits,
  tenGod,
  tenGodGroup,
  calendarYearPillar,
} from "./calendar-math";
import type { FortunePair, FortunePerson } from "./person-source";
import {
  YEAR_ADVICE_LINES,
  YEAR_FLOW_GOD_LINES,
  YEAR_FLOW_NUMBER_LINES,
  YEAR_FORTUNE_LINES,
  YEAR_MATCH_LINES,
  YEAR_MONTH_LINES,
  YEAR_PLACEHOLDER,
  WORK_TIP_LINES,
  WORK_YEAR_LINES,
} from "./year-dictionary";

export const YEAR_DEEP_SECTION_TITLES = ["올해의 큰 흐름", "달마다 흐름", "올해의 조언"] as const;

/** 사전 문장의 `{year}` 자리를 그해 숫자로 바꾼다. */
function fillYear(sentence: string, year: number): string {
  return sentence.split(YEAR_PLACEHOLDER).join(String(year));
}

/** '<year>년은 …'. 그해 천간과 일간의 십신 열에서 개인년 수 번째 문장을 꺼낸다. */
export function yearFortune(person: FortunePerson, year: number): string {
  const god = tenGod(person.dayMaster, calendarYearPillar(year).stem);
  const sentence = YEAR_FORTUNE_LINES[god][personalYearNumber(person.birth, year) - 1];
  return sentence === undefined ? "" : fillYear(sentence, year);
}

/** 세 섹션이고 제목은 `YEAR_DEEP_SECTION_TITLES` 순서다. ADR-0006 `deep-content.ts` 만 부른다. */
export function yearDeepSections(person: FortunePerson, year: number): readonly ReportSection[] {
  const yearStem = calendarYearPillar(year).stem;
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

/**
 * 그해 궁합·일 말투 한 줄·같이 일하는 요령이 쓰는 판 안 순번이다. 사전 셋의 길이는 모두 50(= 25 × 2)이고 모듈로를 쓰지 않는다.
 * 순번 = (groupIndex(첫째 사람 무리) × 5 + groupIndex(둘째 사람 무리)) × 2 + ((reduceDigits(첫째 개인년 + 둘째 개인년) − 1) % 2)
 * 무리는 그해 연주 천간이 각 사람의 일간과 맺는 `tenGodGroup` 이다.
 * 무리 조합이 다른 두 해는 순번이 구조상 달라서 문장이 같을 수 없다. 개인년 수는 같은 조합 안의 두 변형만 가른다.
 * 궁합 사전은 두 사람이 `a`·`b` 순서이고 일 말투·요령 사전은 보는 사람·동료 순서다.
 */
export function groupSentenceIndex(first: FortunePerson, second: FortunePerson, year: number): number {
  const yearStem = calendarYearPillar(year).stem;
  const groups = groupIndex(tenGodGroup(first.dayMaster, yearStem)) * 5 + groupIndex(tenGodGroup(second.dayMaster, yearStem));
  const variant = (reduceDigits(personalYearNumber(first.birth, year) + personalYearNumber(second.birth, year)) - 1) % 2;
  return groups * 2 + variant;
}

/** '<year>년에는 …' */
export function yearMatchLine(pair: FortunePair, year: number): string {
  const sentence = YEAR_MATCH_LINES[groupSentenceIndex(pair.a, pair.b, year)];
  return sentence === undefined ? "" : fillYear(sentence, year);
}

/** 앞의 '<YYYY>년: ' 은 붙이지 않는다. */
export function workYearLine(viewer: FortunePerson, peer: FortunePerson, year: number): string {
  return WORK_YEAR_LINES[groupSentenceIndex(viewer, peer, year)] ?? "";
}

/** `WORK_TIP_LINES` 에서 고른다. ADR-0007 `group-deep-content.ts` 만 부른다. */
export function workTipYearLine(viewer: FortunePerson, peer: FortunePerson, year: number): string {
  return WORK_TIP_LINES[groupSentenceIndex(viewer, peer, year)] ?? "";
}
