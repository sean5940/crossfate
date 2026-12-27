/** 묻고 답하기에 적는 해와 날짜다. 손으로 적지 않고 셈해서, 10년치가 해마다 밀리면 글도 함께 밀린다. */
import { nextLeapYear, occurrences, type LunarDay } from "@crossfate/engines/anniversary";

import { lunarDateWords, yearName, yearOf, type LunarWords } from "./words";
import { comingLeapYear, tenYears, tenYearsOf } from "./years";

const PLAIN = { leapRule: "plain", eve: false } as const;
/** 30일이 없는 달, 윤달, 해를 넘기는 날의 예다. 글에 같은 월일이 적혀 있다. */
const THIRTIETH: LunarDay = { month: 8, day: 30, leap: false };
const LEAP_MONTH = 6;
const YEAR_END: LunarDay = { month: 12, day: 3, leap: false };

/** 지난 윤달이 든 해다. */
function pastLeapYear(month: number, before: number): number {
  for (let year = before - 1; ; year -= 1) if (nextLeapYear(month, year) === year) return year;
}

export function faqVars(words: LunarWords, today: string) {
  const { first, last } = tenYearsOf(today);
  const whole = occurrences(THIRTIETH, { from: first, to: last, ...PLAIN }).filter(({ clamped }) => !clamped);
  const { panels } = tenYears(YEAR_END, PLAIN, today);
  const twice = panels.find(({ days }) => days.length === 2);
  const none = panels.find(({ days }) => days.length === 0);
  const leapNext = comingLeapYear(LEAP_MONTH, today);
  if (whole.length === 0 || twice === undefined || none === undefined || leapNext === null) throw new Error(`${first}년부터의 묻고 답하기 예를 찾지 못했습니다`);
  const [a, b] = twice.days.map((found) => lunarDateWords(words, found.date).monthDay);
  return {
    first: yearOf(words, first),
    last: yearOf(words, last),
    clampYears: whole.map((found) => yearName(words, Number(found.date.slice(0, 4)))).join(words.tool.ten.comma),
    leapPrev: yearOf(words, pastLeapYear(LEAP_MONTH, leapNext)),
    leapNext: yearOf(words, leapNext),
    twiceYear: yearOf(words, twice.year),
    twiceA: a ?? "",
    twiceB: b ?? "",
    noneYear: yearOf(words, none.year),
  };
}
