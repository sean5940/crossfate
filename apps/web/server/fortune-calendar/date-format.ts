/**
 * 이번 주·올해·그룹 화면의 날짜를 화면 언어로 적는다. 한국어 틀은 `kst-period.ts` 가 정본이다.
 * 다른 언어는 화면 문구 파일의 `dates` 틀을 채운다. 서버와 브라우저가 같은 글자를 내도록 `Intl` 을 쓰지 않는다.
 * `dates` 가 undefined 면 한국어다. 클라이언트 묶음에 실리므로 문구 파일은 타입만 가져온다.
 */

import type { FortuneScreens } from "@/i18n/fortune-calendar-screens";
import { fillTemplate } from "@/lib/fill-template";

import {
  formatMonthDayKo,
  formatMonthDayWeekdayKo,
  formatWeekRangeKo,
  formatYearMonthDayKo,
  kstDateKey,
  weekDays,
} from "./kst-period";
import type { DateKey, WeekKey } from "./kst-period";

export type DateTemplates = FortuneScreens["dates"];

/** 화면에 적을 해다. 태국어는 불기로 적어 서기에 543 을 더한다. 주소와 저장 값의 해는 서기 그대로 쓴다. */
export function screenYear(dates: DateTemplates, year: number): number {
  return year + dates.yearOffset;
}

function partsOf(dates: DateTemplates, date: DateKey): { year: number; month: string; day: number; weekday: string } {
  const [year = 0, month = 1, day = 1] = date.split("-").map(Number);
  // getUTCDay 는 일요일이 0 이고 문구 파일의 요일은 월요일이 첫 칸이다.
  const weekday = (new Date(Date.UTC(year, month - 1, day)).getUTCDay() + 6) % 7;
  return { year: screenYear(dates, year), month: dates.months[month - 1] ?? "", day, weekday: dates.weekdays[weekday] ?? "" };
}

export function formatMonthDay(dates: DateTemplates | undefined, date: DateKey): string {
  return dates === undefined ? formatMonthDayKo(date) : fillTemplate(dates.monthDay, partsOf(dates, date));
}

export function formatMonthDayWeekday(dates: DateTemplates | undefined, date: DateKey): string {
  return dates === undefined ? formatMonthDayWeekdayKo(date) : fillTemplate(dates.monthDayWeekday, partsOf(dates, date));
}

/** 월요일부터 일요일까지 */
export function formatWeekRange(dates: DateTemplates | undefined, week: WeekKey): string {
  if (dates === undefined) return formatWeekRangeKo(week);
  const days = weekDays(week);
  return fillTemplate(dates.weekRange, {
    start: formatMonthDayWeekday(dates, days[0] ?? week),
    end: formatMonthDayWeekday(dates, days[6] ?? week),
  });
}

/** KST 날짜로 적는다. 그룹 만든 날짜 표시 */
export function formatYearMonthDay(dates: DateTemplates | undefined, at: Date): string {
  return dates === undefined ? formatYearMonthDayKo(at) : fillTemplate(dates.yearMonthDay, partsOf(dates, kstDateKey(at)));
}
