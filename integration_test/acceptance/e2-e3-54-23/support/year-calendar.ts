/**
 * 운세 달력 계산을 시험이 부르는 길이다 (TC-009·012).
 *
 * 기준 커밋의 개인 달력 계산은 `yearFortune`·`yearDeepSections` 뿐이다. 달력 칸은 「달마다 흐름」 섹션의 월 문장 열두 줄로 읽는다.
 * 사람은 `person-source.ts` 의 `toPerson` 식을 `server-only` 를 피해 그대로 옮겼다. 연도는 앱의 `kstYear(기준 시각)` 다.
 * 골든 `year-calendar.<locale>.json` 의 `calendar` 칸과 같은 모양을 낸다.
 *
 * apps/web 의 타입은 `import type` 으로만 가져온다. 서버 모듈은 동적 import 한다.
 */

import type { BirthInput } from "@crossfate/engines";

import type { FortunePerson } from "@/server/fortune-calendar/person-source";

import { loadEngines } from "./axes-access";

const STEM_NAMES = ["갑", "을", "병", "정", "무", "기", "경", "신", "임", "계"];

export interface CalendarCell {
  date: string;
  value: string;
}

export interface YearCalendar {
  year: number;
  yearLine: string;
  sections: { title: string; body: string }[];
  cells: CalendarCell[];
}

/** 출생 입력에서 달력 계산이 받는 사람을 만든다. 일간은 기준 시각과 상관없다. */
export async function personOf(input: BirthInput, referenceTime: Date): Promise<FortunePerson> {
  const { computeSaju } = await loadEngines();
  const dayMaster = STEM_NAMES.indexOf(computeSaju(input, referenceTime).raw.dayStem);
  if (dayMaster < 0) throw new Error(`personOf: 알 수 없는 일간 ${input.date}`);
  const [year = 0, month = 1, day = 1] = input.date.split("-").map(Number);
  return { birth: { year, month, day }, dayMaster: dayMaster as FortunePerson["dayMaster"] };
}

/** 기준 시각이 든 해의 연 문장·세 섹션·달마다 흐름 열두 칸이다. */
export async function calendarOf(input: BirthInput, referenceTime: Date): Promise<YearCalendar> {
  const { yearDeepSections, yearFortune } = await import("@/server/fortune-calendar/year-content");
  const { kstYear } = await import("@/server/fortune-calendar/kst-period");
  const year = kstYear(referenceTime);
  const person = await personOf(input, referenceTime);
  const sections = yearDeepSections(person, year);
  const monthly = sections.find((section) => section.title === "달마다 흐름");
  const lines = (monthly?.body ?? "").split("\n");

  return {
    year,
    yearLine: yearFortune(person, year),
    sections: sections.map(({ title, body }) => ({ title, body })),
    cells: lines.map((value, i) => ({ date: `${year}-${String(i + 1).padStart(2, "0")}`, value })),
  };
}
