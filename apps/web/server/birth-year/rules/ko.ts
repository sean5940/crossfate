/** 한국의 셈법이다. 근거는 `packages/engines/src/birth-year/korean-life.ts` 머리글에 있다. */
import {
  koreanAdulthood,
  koreanFeasts,
  koreanPensionAge,
  koreanSchoolEntry,
  lunarDayInSolar,
  type CivilDate,
} from "@crossfate/engines/birth-year";

import type { BirthYearRules, CareItem, Holiday, LifeStep, MilestoneKey } from "./types";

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

/** 국민학교가 초등학교로 바뀐 해다. */
const RENAMED_SCHOOL = 1996;

function schoolStep(birthYear: number): LifeStep | null {
  const { year, earlyMonths, known } = koreanSchoolEntry(birthYear);
  if (!known) return null;
  return {
    key: "school",
    year,
    name: year < RENAMED_SCHOOL ? "oldSchool" : "school",
    note: earlyMonths === 0 ? "schoolTogether" : earlyMonths === 2 ? "schoolEarly2" : "schoolEarly3",
    noteYear: year - 1,
  };
}

function lifeOf(birthYear: number): readonly LifeStep[] {
  const adult = koreanAdulthood(birthYear);
  const feasts = koreanFeasts(birthYear);
  const feast = (key: keyof typeof feasts): LifeStep => ({ key, year: feasts[key], name: key, note: key });
  const school = schoolStep(birthYear);
  return [
    // 입학한 해를 정하지 못하는 1944년생까지는 미수를 넣어 여덟 폭을 채운다.
    ...(school === null ? [feast("misu")] : [school]),
    {
      key: "adult" as const,
      year: adult.year,
      name: "adult" as const,
      note: birthYear === 1993 ? ("adult1993" as const) : birthYear === 1994 ? ("adult1994" as const) : adult.age === 20 ? ("adult20" as const) : ("adult19" as const),
    },
    feast("hwangap"),
    feast("chilsun"),
    feast("palsun"),
    feast("hundred"),
  ].sort((a, b) => a.year - b.year);
}

/** 국가건강검진은 스무 살부터, 태어난 해와 짝·홀이 같은 해에 받는다. */
const CHECKUP_FROM = 20;

function careOf(birthYear: number, thisYear: number): readonly CareItem[] {
  const pensionAge = koreanPensionAge(birthYear);
  const pensionYear = birthYear + pensionAge;
  const due = (thisYear - birthYear) % 2 === 0;
  const pension: CareItem = {
    key: "pension",
    text: pensionYear > thisYear ? "pensionAhead" : "pension",
    vars: { at: pensionYear, age: pensionAge },
  };
  if (thisYear - birthYear < CHECKUP_FROM) return [pension];
  return [
    {
      key: "checkup",
      text: birthYear % 2 === 0 ? (due ? "checkupEvenNow" : "checkupEven") : due ? "checkupOddNow" : "checkupOdd",
      vars: { year: birthYear, at: due ? thisYear : thisYear + 1, next: thisYear + 2 },
    },
    pension,
  ];
}

export const KO_RULES: BirthYearRules = {
  lifeOf,
  careOf,
  calendar: "korean",
  offsetMinutes: 540,
  milestonesIn: (year) => MILESTONES.map(({ key, yearOf }) => ({ key, birthYear: birthYearFor(year, yearOf) })),
  holidaysIn: (year) =>
    LUNAR_DAYS.map(({ key, month, day }) => {
      const date = lunarDayInSolar(year, month, day);
      return { key, date, from: shifted(date, -1), to: shifted(date, 1), substitute: SUBSTITUTES[year]?.[key] ?? null };
    }),
};
