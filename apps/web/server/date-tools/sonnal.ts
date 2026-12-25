// 한 달의 손 없는 날 달력과 그 달에만 맞는 글을 만든다. 손 없는 날 판정은 엔진 것을 그대로 쓴다.
import { isSonFreeDay, solarToLunar } from "@crossfate/engines/date-tools";

import { dateWords } from "@/components/date-tools/messages";
import type { DateToolCopy } from "@/content/date-tools";
import { fmt } from "@/i18n/format";
import { SONNAL_MONTHS, type SonnalMonth } from "@/lib/date-tools/sonnal";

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

function weekendFact({ sonnal, date }: DateToolCopy, { sonFreeDays }: SonnalCalendar): string {
  const names = sonFreeDays
    .filter(isWeekend)
    .map(({ day, weekday }) =>
      fmt(sonnal.weekendItem, { day, ordinal: ordinal(day), weekday: date.weekdays[weekday] ?? "" }),
    );
  const last = names.at(-1);
  if (last === undefined) return sonnal.noWeekend;
  const list =
    names.length === 1 ? last : fmt(sonnal.lastJoin, { list: names.slice(0, -1).join(sonnal.separator), last });
  return fmt(sonnal.weekendDays, { list });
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

/** 문장을 잇는다. 온점이 한 칸을 차지하는 일본어와 중국어에는 띄어쓰기를 넣지 않는다. */
function joinSentences(sentences: readonly string[]): string {
  return sentences.filter((text) => text !== "").reduce((joined, next) => `${joined}${joined.endsWith("\u3002") ? "" : " "}${next}`);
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
