/** 고른 생일의 답이다. 브라우저에서만 부른다. 시계를 읽지 않고 오늘을 받는다. */
import {
  compareDates,
  countingAge,
  dayOfLife,
  fullAge,
  isCivilDate,
  nextBirthday,
  weekdayOf,
  type CivilDate,
} from "@crossfate/engines/birth-year/age";

import { ribbonOf, signsOfBirthday, type TurnDates } from "./turns";

const HWANGAP_AGE = 60;

export interface BirthdayAnswer {
  age: number;
  counting: number;
  dayNumber: number;
  /** 오늘이 생일이면 그다음 해의 생일이다. */
  next: { date: CivilDate; weekday: number; days: number; age: number };
  isBirthday: boolean;
  signs: ReturnType<typeof signsOfBirthday>;
  beforeNewYear: boolean;
  hwangapYear: number;
  /** 그해의 날짜 띠에서 생일이 놓이는 자리다. 띠 밖이면 null 이다. */
  pin: number | null;
}

export type BirthdayProblem = "no_date" | "future";

export function birthdayAnswer(birth: CivilDate, turn: TurnDates, today: CivilDate): BirthdayAnswer | BirthdayProblem {
  if (!isCivilDate(birth)) return "no_date";
  const age = fullAge(birth, today);
  const dayNumber = dayOfLife(birth, today);
  if (age === null || dayNumber === null) return "future";

  const coming = nextBirthday(birth, today);
  const isBirthday = coming.days === 0;
  const next = isBirthday ? birthdayAfter(birth, today) : coming;
  return {
    age,
    counting: countingAge(birth.year, today.year),
    dayNumber,
    next: { ...next, weekday: weekdayOf(next.date) },
    isBirthday,
    signs: signsOfBirthday(birth, turn),
    beforeNewYear: compareDates(birth, turn.newYear) < 0,
    hwangapYear: birth.year + HWANGAP_AGE,
    pin: ribbonOf(turn).placeOf(birth),
  };
}

/** 오늘이 생일일 때 내년 생일을 오늘부터 센다. */
function birthdayAfter(birth: CivilDate, today: CivilDate): { date: CivilDate; days: number; age: number } {
  const tomorrow = new Date(Date.UTC(today.year, today.month - 1, today.day + 1));
  const from = { year: tomorrow.getUTCFullYear(), month: tomorrow.getUTCMonth() + 1, day: tomorrow.getUTCDate() };
  const next = nextBirthday(birth, from);
  return { ...next, days: next.days + 1 };
}
