// 한 달의 손 없는 날 달력과 그 달에만 맞는 글을 만든다. 손 없는 날 판정은 엔진 것을 그대로 쓴다.
import { isFavoredStem, isSonFreeDay, solarToLunar } from "@crossfate/engines/date-tools";

import { dateWords } from "@/components/date-tools/messages";
import { CALENDAR_2027, calendarCopy } from "@/content/calendar";
import { dateToolCopy, type DateToolCopy } from "@/content/date-tools";
import { stemIdOf, STEMS, type Stem } from "@/content/date-tools/codes";
import { manseDayCopy } from "@/content/date-tools/manse/day";
import type { AppLocale } from "@/i18n/config";
import { fmt } from "@/i18n/format";
import { SONNAL_MONTHS, type SonnalMonth } from "@/lib/date-tools/sonnal";

import { iljinOf } from "./first-look";

type Lunar = NonNullable<ReturnType<typeof solarToLunar>>;

export interface SonnalDay {
  /** 「2027-01-06」 꼴이다. */
  date: string;
  day: number;
  /** 일요일이 0 이다. */
  weekday: number;
  lunar: Lunar;
  sonFree: boolean;
}

export interface SonnalCalendar {
  month: SonnalMonth;
  days: readonly SonnalDay[];
  sonFreeDays: readonly SonnalDay[];
}

export function isWeekend({ weekday }: Pick<SonnalDay, "weekday">): boolean {
  return weekday === 0 || weekday === 6;
}

function lunarOf(date: Date): Lunar {
  const key = date.toISOString().slice(0, 10);
  const lunar = solarToLunar(key);
  if (lunar === null) throw new Error(`${key} 의 음력 날짜를 얻지 못했습니다`);
  return lunar;
}

export function sonnalCalendar(month: SonnalMonth): SonnalCalendar {
  const [year = 0, monthNo = 0] = month.split("-").map(Number);
  const length = new Date(Date.UTC(year, monthNo, 0)).getUTCDate();
  const days = Array.from({ length }, (_, index): SonnalDay => {
    const date = new Date(Date.UTC(year, monthNo - 1, index + 1));
    const lunar = lunarOf(date);
    return {
      date: date.toISOString().slice(0, 10),
      day: index + 1,
      weekday: date.getUTCDay(),
      lunar,
      sonFree: isSonFreeDay(lunar),
    };
  });
  return { month, days, sonFreeDays: days.filter(({ sonFree }) => sonFree) };
}

/** 「2027년 1월」, 「January 2027」 이다. */
export function sonnalMonthName({ date }: DateToolCopy, month: SonnalMonth): string {
  return dateWords(date, month).yearMonth;
}

function lunarMonthName({ sonnal }: DateToolCopy, { month, leap }: Lunar): string {
  return fmt(leap ? sonnal.lunarMonthLeap : sonnal.lunarMonth, { m: month });
}

/** 영어 날짜의 「1st」 꼴이다. 다른 언어 글은 `{day}` 만 쓴다. */
function ordinal(day: number): string {
  const teen = day >= 11 && day <= 13;
  return `${day}${(teen ? undefined : ["th", "st", "nd", "rd"][day % 10]) ?? "th"}`;
}

/** 「6일, 7일, 16일」 이다. */
export function sonnalDates({ sonnal }: DateToolCopy, { sonFreeDays }: SonnalCalendar): string {
  return sonFreeDays.map(({ day }) => fmt(sonnal.dayItem, { day })).join(sonnal.separator);
}

/** 날짜와 헷갈리지 않게 개수는 「여섯 날」 처럼 글로 적는다. 한 달에 다섯에서 일곱 날이 든다. */
export function sonnalCount({ sonnal }: DateToolCopy, { sonFreeDays: { length } }: SonnalCalendar): string {
  return (sonnal.counts as Readonly<Record<string, string>>)[length] ?? String(length);
}

export function sonnalLead(copy: DateToolCopy, calendar: SonnalCalendar): string {
  return fmt(copy.sonnal.lead, { dates: sonnalDates(copy, calendar), count: sonnalCount(copy, calendar) });
}

/** 「16일 토요일과 17일 일요일」 이다. 비어 있으면 null 이다. */
function listOf({ sonnal }: DateToolCopy, names: readonly string[]): string | null {
  const last = names.at(-1);
  if (last === undefined) return null;
  return names.length === 1 ? last : fmt(sonnal.lastJoin, { list: names.slice(0, -1).join(sonnal.separator), last });
}

function weekendFact(copy: DateToolCopy, { sonFreeDays }: SonnalCalendar): string {
  const { sonnal, date } = copy;
  const list = listOf(
    copy,
    sonFreeDays
      .filter(isWeekend)
      .map(({ day, weekday }) =>
        fmt(sonnal.weekendItem, { day, ordinal: ordinal(day), weekday: date.weekdays[weekday] ?? "" }),
      ),
  );
  return list === null ? sonnal.noWeekend : fmt(sonnal.weekendDays, { list });
}

function lunarSpanFact({ sonnal }: DateToolCopy, { days }: SonnalCalendar): string {
  const [first, last] = [days[0], days.at(-1)];
  if (!first || !last) return "";
  const lunarDay = ({ lunar }: SonnalDay) => fmt(sonnal.lunarDay, { m: lunar.month, day: lunar.day });
  return fmt(sonnal.lunarSpan, { from: lunarDay(first), to: lunarDay(last) });
}

/** 이달에 29일이 든 음력 달마다 그 달이 큰달인지 작은달인지 적는다. */
function lunarMonthEndFacts(copy: DateToolCopy, { days }: SonnalCalendar): string[] {
  return days
    .filter(({ lunar }) => lunar.day === 29)
    .map(({ date, lunar }) => {
      const next = new Date(`${date}T00:00:00Z`);
      next.setUTCDate(next.getUTCDate() + 1);
      const { shortMonth, longMonth } = copy.sonnal;
      return fmt(lunarOf(next).day === 30 ? longMonth : shortMonth, { lunarMonth: lunarMonthName(copy, lunar) });
    });
}

function lunarMonthStartFact(copy: DateToolCopy, { days }: SonnalCalendar): string {
  const { monthStart, monthStartItem, separator } = copy.sonnal;
  const starts = days.filter(({ lunar }) => lunar.day === 1);
  if (starts.length === 0) return "";
  const items = starts.map(({ day, lunar }) =>
    fmt(monthStartItem, { lunarMonth: lunarMonthName(copy, lunar), day, ordinal: ordinal(day) }),
  );
  return fmt(monthStart, { items: items.join(separator) });
}

/** 앞 문장 뒤에 두는 빈칸이다. 온점이 한 칸을 차지하는 일본어와 중국어에는 띄어쓰기를 넣지 않는다. */
export const sentenceGap = (sentence: string): string => (sentence.endsWith("\u3002") ? "" : " ");

/** 문장을 잇는다. */
function joinSentences(sentences: readonly string[]): string {
  return sentences.filter((text) => text !== "").reduce((joined, next) => `${joined}${sentenceGap(joined)}${next}`);
}

/** 그 달에만 맞는 글이다. 달마다 글이 달라 같은 쪽이 되풀이되지 않는다. */
export function sonnalFacts(copy: DateToolCopy, calendar: SonnalCalendar): readonly string[] {
  return [
    weekendFact(copy, calendar),
    joinSentences([lunarSpanFact(copy, calendar), lunarMonthStartFact(copy, calendar)]),
    ...lunarMonthEndFacts(copy, calendar),
  ];
}

/** 앞달과 뒷달이다. 목록 밖이면 null 이다. */
export function sonnalNeighbors(month: SonnalMonth): { previous: SonnalMonth | null; next: SonnalMonth | null } {
  const at = SONNAL_MONTHS.indexOf(month);
  return { previous: SONNAL_MONTHS[at - 1] ?? null, next: SONNAL_MONTHS[at + 1] ?? null };
}

/** `step` 달 떨어진 달이다. 쪽을 열지 않은 달도 낸다. */
function monthFrom(month: SonnalMonth, step: number): SonnalMonth {
  const [year = 0, monthNo = 0] = month.split("-").map(Number);
  return new Date(Date.UTC(year, monthNo - 1 + step, 1)).toISOString().slice(0, 7) as SonnalMonth;
}

const isSameYear = (date: string, month: SonnalMonth) => date.slice(0, 4) === month.slice(0, 4);

/** 공휴일 자료는 2027년 것뿐이라 다른 해의 달에는 문장이 없다. */
function holidayFact(locale: AppLocale, { sonFreeDays }: SonnalCalendar): string[] {
  const copy = dateToolCopy(locale);
  const { holidayNames } = calendarCopy(locale);
  const items = sonFreeDays.flatMap(({ date, day }) => {
    const holiday = CALENDAR_2027.holidays.find((item) => item.date === date);
    return holiday ? [fmt(copy.sonnal.holidayItem, { day, ordinal: ordinal(day), name: holidayNames[holiday.key].name })] : [];
  });
  const list = listOf(copy, items);
  return list === null ? [] : [fmt(copy.sonnal.holidayDays, { list })];
}

function neighborFact(locale: AppLocale, { month }: SonnalCalendar): string {
  const { sonnal, date: dateCopy } = dateToolCopy(locale);
  const text = ({ date }: SonnalDay) => {
    const words = dateWords(dateCopy, date);
    return isSameYear(date, month) ? words.monthDayWeekday : words.fullWeekday;
  };
  const previous = sonnalCalendar(monthFrom(month, -1)).sonFreeDays.at(-1);
  const next = sonnalCalendar(monthFrom(month, 1)).sonFreeDays[0];
  if (!previous || !next) throw new Error(`${month} 의 앞뒤 달에서 손 없는 날을 찾지 못했습니다`);
  return fmt(sonnal.neighborDays, { previous: text(previous), next: text(next) });
}

/** 공휴일과 겹치는 날, 그리고 앞뒤 달에서 가장 가까운 손 없는 날이다. */
export function sonnalNearbyFacts(locale: AppLocale, calendar: SonnalCalendar): readonly string[] {
  return [...holidayFact(locale, calendar), neighborFact(locale, calendar)];
}

export interface SonnalPick {
  stem: Stem;
  /** 이달의 손 없는 날 가운데 택일이 이 일간의 이사 날로 고르는 날이다. 비어 있을 수 있다. */
  days: readonly SonnalDay[];
}

function fitsStem(stem: Stem, { date }: SonnalDay): boolean {
  return isFavoredStem("move", stem, iljinOf(date).pillar.stem);
}

export function sonnalPicks({ sonFreeDays }: SonnalCalendar): readonly SonnalPick[] {
  return STEMS.map((stem) => ({ stem, days: sonFreeDays.filter((day) => fitsStem(stem, day)) }));
}

/** 일간마다 `step` 쪽으로 가장 가까운 맞는 날이다. 쪽을 열지 않은 달까지 본다. 어느 일간이든 한 해 안에 맞는 날이 있다. */
function nearestFits(stems: readonly Stem[], month: SonnalMonth, step: 1 | -1): ReadonlyMap<Stem, SonnalDay> {
  const found = new Map<Stem, SonnalDay>();
  for (let away = 1; found.size < stems.length && away <= 12; away += 1) {
    const { sonFreeDays } = sonnalCalendar(monthFrom(month, away * step));
    for (const stem of stems) {
      if (found.has(stem)) continue;
      const fits = (day: SonnalDay) => fitsStem(stem, day);
      const near = step === 1 ? sonFreeDays.find(fits) : sonFreeDays.findLast(fits);
      if (near) found.set(stem, near);
    }
  }
  return found;
}

/** 이달에 맞는 날이 없는 일간에게 앞뒤로 가장 가까운 날을 알리는 문장이다. 알릴 것이 없으면 null 이다. */
export function sonnalPickNear(locale: AppLocale, calendar: SonnalCalendar): string | null {
  const copy = dateToolCopy(locale);
  const { sonnal, date: dateCopy } = copy;
  const { month } = calendar;
  const missing = sonnalPicks(calendar).flatMap(({ stem, days }) => (days.length === 0 ? [stem] : []));
  if (missing.length === 0) return null;

  const before = nearestFits(missing, month, -1);
  const after = nearestFits(missing, month, 1);
  const dayText = ({ date, day }: SonnalDay) => {
    const words = dateWords(dateCopy, date);
    const text = isSameYear(date, month) ? words.monthDay : fmt(dateCopy.full, { year: date.slice(0, 4), month: words.month, day });
    return fmt(sonnal.pickNearDate, { date: text });
  };
  /** 가까운 날이 같은 일간끼리 한 마디로 묶는다. */
  const stemsByDates = new Map<string, string[]>();
  for (const stem of missing) {
    const near = [before.get(stem), after.get(stem)];
    const dates = listOf(copy, near.flatMap((day) => (day ? [dayText(day)] : [])));
    if (dates === null) continue;
    stemsByDates.set(dates, [...(stemsByDates.get(dates) ?? []), manseDayCopy(locale).stems[stemIdOf(stem)].name]);
  }
  const items = [...stemsByDates].map(([dates, stems]) =>
    fmt(sonnal.pickNearItem, { dates, stems: stems.join(sonnal.pickNearStems) }),
  );
  return fmt(sonnal.pickNear, { items: items.join(sonnal.pickNearJoin) });
}
