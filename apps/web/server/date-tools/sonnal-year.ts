// 손 없는 날 모음 쪽이 달을 넘어 보이는 글이다. 날짜와 개수는 모두 달력에서 세고 글 자료에는 적지 않는다.
import type { DateKey } from "@crossfate/engines/date-tools";

import { dateWords } from "@/components/date-tools/messages";
import { CALENDAR_2027, calendarCopy } from "@/content/calendar";
import { dateToolCopy, type DateToolCopy, type SonnalCopy } from "@/content/date-tools";
import type { AppLocale } from "@/i18n/config";
import { fmt } from "@/i18n/format";
import { SONNAL_MONTHS, type SonnalMonth } from "@/lib/date-tools/sonnal";

import { isWeekend, sonnalCalendar, type SonnalCalendar, type SonnalDay } from "./sonnal";

const { year: YEAR } = CALENDAR_2027;

const SATURDAY = 6;
const SUNDAY = 0;

/** 쪽을 연 달의 달력 전부다. 한 번 만들어 아래 함수들이 나눠 쓴다. */
export function sonnalCalendars(): readonly SonnalCalendar[] {
  return SONNAL_MONTHS.map(sonnalCalendar);
}

/** 날짜 하나가 두 줄로 갈리지 않게 빈칸을 묶는다. */
const unbroken = (text: string) => text.replaceAll(" ", "\u00a0");

const inYear = ({ month }: SonnalCalendar) => month.startsWith(`${YEAR}-`);

function yearDays(calendars: readonly SonnalCalendar[]): readonly SonnalDay[] {
  return calendars.filter(inYear).flatMap(({ sonFreeDays }) => sonFreeDays);
}

/** 한 해의 개수다. 검색 설명과 본문이 함께 쓴다. */
export function sonnalYearCounts(calendars: readonly SonnalCalendar[]): { year: number; total: number; weekend: number } {
  const days = yearDays(calendars);
  return { year: YEAR, total: days.length, weekend: days.filter(isWeekend).length };
}

/** `{date}` 자리를 둔 문장과 그 자리에 적을 날짜, 그날이 든 달이다. 화면이 날짜에 그 달로 가는 링크를 단다. */
export interface SonnalNextDay {
  sentence: string;
  date: string;
  month: SonnalMonth;
}

/** 오늘부터 가장 가까운 손 없는 날과 가장 가까운 주말이다. 그날이 주말이면 하나만 낸다. 쪽을 연 달이 다 지나면 비어 있다. */
export function sonnalNext(locale: AppLocale, calendars: readonly SonnalCalendar[], today: DateKey): readonly SonnalNextDay[] {
  const { sonnal, date: dateCopy } = dateToolCopy(locale);
  const ahead = calendars.flatMap(({ month, sonFreeDays }) => sonFreeDays.map((day) => ({ month, day }))).filter(({ day }) => day.date >= today);
  const [first] = ahead;
  if (first === undefined) return [];
  const weekend = ahead.find(({ day }) => isWeekend(day));
  const next = (sentence: string, { month, day }: typeof first): SonnalNextDay => ({
    sentence,
    date: dateWords(dateCopy, day.date).monthDayWeekday,
    month,
  });
  return [
    next(first.day.date === today ? sonnal.nextToday : sonnal.nextDay, first),
    ...(weekend === undefined || weekend === first ? [] : [next(sonnal.nextWeekend, weekend)]),
  ];
}

export interface SonnalOverlap {
  facts: readonly string[];
  /** 「토요일」 과 「일요일」 줄이다. */
  weekdays: readonly { name: string; dates: readonly string[] }[];
  /** 「2월 6일 설 연휴」 꼴이다. */
  holidays: readonly string[];
}

/** 이틀 모두 손 없는 날인 주말이다. 양력 달을 걸친 주말은 없다(시험이 지킨다). */
function fullWeekends(days: readonly SonnalDay[]): readonly { date: DateKey; from: number; to: number }[] {
  return days.flatMap(({ date, day, weekday }, index) => {
    const next = days[index + 1];
    return weekday === SATURDAY && next?.weekday === SUNDAY && next.day === day + 1 ? [{ date, from: day, to: next.day }] : [];
  });
}

export function sonnalOverlap(locale: AppLocale, calendars: readonly SonnalCalendar[]): SonnalOverlap {
  const { sonnal, date: dateCopy } = dateToolCopy(locale);
  const { holidayNames } = calendarCopy(locale);
  const days = yearDays(calendars);
  const monthDay = (date: DateKey) => dateWords(dateCopy, date).monthDay;
  const pairs = fullWeekends(days).map(({ date, from, to }) =>
    unbroken(fmt(sonnal.overlapPairItem, { month: dateWords(dateCopy, date).month, from, to })),
  );
  return {
    facts: [
      fmt(sonnal.overlapCount, sonnalYearCounts(calendars)),
      fmt(sonnal.overlapPairs, { list: pairs.join(sonnal.separator) }),
    ],
    weekdays: [SATURDAY, SUNDAY].map((weekday) => ({
      name: dateCopy.weekdays[weekday] ?? "",
      dates: days.filter((day) => day.weekday === weekday).map(({ date }) => monthDay(date)),
    })),
    holidays: CALENDAR_2027.holidays
      .filter(({ date }) => days.some((day) => day.date === date))
      .map(({ date, key }) => fmt(sonnal.overlapHolidayItem, { date: monthDay(date), name: holidayNames[key].name })),
  };
}

/** 가장 많이 든 달이다. 2027년에는 하나뿐이다(시험이 지킨다). */
function busiestMonth(calendars: readonly SonnalCalendar[]): SonnalCalendar {
  return calendars.filter(inYear).reduce((most, calendar) => (calendar.sonFreeDays.length > most.sonFreeDays.length ? calendar : most));
}

/** 「틀리기 쉬운 것」 의 글이다. */
export function sonnalMixUps({ sonnal, date: dateCopy }: DateToolCopy, calendars: readonly SonnalCalendar[]): readonly string[] {
  const solarToo = yearDays(calendars).filter(({ day }) => day % 10 === 9 || day % 10 === 0);
  const most = busiestMonth(calendars);
  return [
    fmt(sonnal.mixLunar, { year: YEAR, count: solarToo.length }),
    fmt(sonnal.mixLength, { year: YEAR, month: dateWords(dateCopy, most.month).month, n: most.sonFreeDays.length }),
    sonnal.mixEveryone,
  ];
}

type Side = keyof SonnalCopy["directionSides"];

/** 음력 날짜의 끝자리마다 손이 있다고 본 쪽이다. 한국민속대백과사전 「손 없는 날」 을 2026-12-29 에 열어 옮겼다. */
const SIDE_DIGITS: Readonly<Record<Side, readonly [number, number]>> = {
  east: [1, 2],
  south: [3, 4],
  west: [5, 6],
  north: [7, 8],
  none: [9, 10],
};

/** 「1, 2, 11, 12, 21, 22일」 이다. */
function daysOf(side: Side, { directionDaysItem, separator }: SonnalCopy): string {
  const days = [0, 10, 20].flatMap((tens) => SIDE_DIGITS[side].map((digit) => tens + digit));
  return fmt(directionDaysItem, { days: days.join(separator) });
}

export interface SonnalDirection {
  side: Side;
  name: string;
  days: string;
}

export function sonnalDirections({ sonnal }: DateToolCopy): readonly SonnalDirection[] {
  return (Object.keys(SIDE_DIGITS) as Side[]).map((side) => ({ side, name: sonnal.directionSides[side], days: daysOf(side, sonnal) }));
}

/** 방향까지 따질 때 어떤 날을 빼는지다. 동쪽으로 가는 보기를 든다. */
export function sonnalDirectionNote({ sonnal }: DateToolCopy): string {
  return fmt(sonnal.directionNote, { days: daysOf("east", sonnal) });
}

/** 이사 말고 이날 하는 일이다. 같은 사전에서 옮겼고 한식 날짜만 달력에서 읽는다. */
export function sonnalCustoms({ sonnal, date: dateCopy }: DateToolCopy): readonly string[] {
  const hansik = CALENDAR_2027.folk.find(({ key }) => key === "hansik");
  if (hansik === undefined) throw new Error(`${YEAR}년 달력 자료에 한식이 없다`);
  return sonnal.customs.map((text) => fmt(text, { year: YEAR, hansik: unbroken(dateWords(dateCopy, hansik.date).monthDay) }));
}
