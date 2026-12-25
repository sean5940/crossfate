/** 한국의 셈법이다. 근거는 `packages/engines/src/birth-year/korean-life.ts` 머리글에 있다. */
import { koreanAdulthood, koreanFeasts, koreanSchoolEntry, lunarDayInSolar, type CivilDate } from "@crossfate/engines/birth-year";

import type { BirthYearRules, Holiday, MilestoneKey } from "./types";

/** 설이나 추석 연휴가 일요일과 겹쳐 하루 더 쉬는 날이다. 정부 발표를 확인한 해만 적는다. */
const SUBSTITUTES: Readonly<Record<number, Partial<Record<Holiday["key"], CivilDate>>>> = {
  2027: { newYear: { year: 2027, month: 2, day: 9 } },
};

const LUNAR_DAYS: readonly { key: Holiday["key"]; month: number; day: number }[] = [
  { key: "newYear", month: 1, day: 1 },
  { key: "chuseok", month: 8, day: 15 },
];

const MILESTONES: readonly { key: MilestoneKey; yearOf: (birthYear: number) => number }[] = [
  { key: "school", yearOf: (birthYear) => koreanSchoolEntry(birthYear).year },
  { key: "adult", yearOf: (birthYear) => koreanAdulthood(birthYear).year },
  { key: "hwangap", yearOf: (birthYear) => koreanFeasts(birthYear).hwangap },
  { key: "chilsun", yearOf: (birthYear) => koreanFeasts(birthYear).chilsun },
  { key: "palsun", yearOf: (birthYear) => koreanFeasts(birthYear).palsun },
  { key: "hundred", yearOf: (birthYear) => koreanFeasts(birthYear).hundred },
];

function shifted({ year, month, day }: CivilDate, days: number): CivilDate {
  const at = new Date(Date.UTC(year, month - 1, day + days));
  return { year: at.getUTCFullYear(), month: at.getUTCMonth() + 1, day: at.getUTCDate() };
}

function birthYearFor(year: number, yearOf: (birthYear: number) => number): number {
  for (let birthYear = year; birthYear > year - 120; birthYear -= 1) if (yearOf(birthYear) === year) return birthYear;
  throw new RangeError(`${year}년에 맞는 태어난 해가 없다`);
}

export const KO_RULES: BirthYearRules = {
  calendar: "korean",
  offsetMinutes: 540,
  milestonesIn: (year) => MILESTONES.map(({ key, yearOf }) => ({ key, birthYear: birthYearFor(year, yearOf) })),
  holidaysIn: (year) =>
    LUNAR_DAYS.map(({ key, month, day }) => {
      const date = lunarDayInSolar(year, month, day);
      return { key, date, from: shifted(date, -1), to: shifted(date, 1), substitute: SUBSTITUTES[year]?.[key] ?? null };
    }),
};
