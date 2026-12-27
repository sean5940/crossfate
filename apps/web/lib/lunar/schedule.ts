/** 온 집안 날짜를 한 줄로 세우고 달력 파일로 옮긴다. */
import type { LunarDay, Occurrence } from "@crossfate/engines/anniversary";

import { standalone } from "@/components/date-tools/messages";
import { fmt } from "@/i18n/format";
import { compactDate, escapeText, icsText, nextDay } from "@/lib/calendar/ics-text";

import type { HomeDate } from "./family";
import { eventTitle, lunarName, occurrenceNotes, shortLunarName, type LunarWords } from "./words";
import { tenYears, tenYearsOf, type DayRule } from "./years";

export interface HomeEvent {
  home: HomeDate;
  /** 종류와 음력 날짜가 같은 줄 가운데 몇째인가. 한집에 생일이 같은 두 사람이 있을 수 있다. */
  twin: number;
  found: Occurrence;
}

function wholeSpan(day: LunarDay, rule: DayRule, today: string): readonly Occurrence[] {
  const { panels, leftover } = tenYears(day, rule, today);
  return [...leftover, ...panels.flatMap(({ days }) => days)];
}

/** 10년치를 날짜 차례로 세운다. 11~12월에는 올해 남은 날이 앞에 선다. */
export function homeEvents(family: readonly HomeDate[], today: string): readonly HomeEvent[] {
  const sameDay = (a: HomeDate, b: HomeDate) => a.kind === b.kind && a.month === b.month && a.day === b.day && a.leap === b.leap;
  return family
    .flatMap((home, at) => {
      const twin = family.slice(0, at).filter((other) => sameDay(other, home)).length + 1;
      return wholeSpan(home, home, today).map((found) => ({ home, twin, found }));
    })
    .sort((a, b) => (a.found.date < b.found.date ? -1 : a.found.date > b.found.date ? 1 : 0));
}

export interface EventYear {
  year: number;
  events: readonly HomeEvent[];
}

/** 해마다 묶는다. 올해 남은 날이 있으면 올해가 맨 앞에 선다. 날이 없는 해도 빼지 않는다. */
export function eventsByYear(events: readonly HomeEvent[], today: string): readonly EventYear[] {
  const { first, last } = tenYearsOf(today);
  const of = (year: number) => events.filter(({ found }) => found.date.startsWith(String(year)));
  const leftover = of(first - 1);
  return [
    ...(leftover.length > 0 ? [{ year: first - 1, events: leftover }] : []),
    ...Array.from({ length: last - first + 1 }, (_, i) => ({ year: first + i, events: of(first + i) })),
  ];
}

const two = (n: number): string => String(n).padStart(2, "0");

/** 달력 파일에 담는 하루다. */
export interface FeedDay {
  uid: string;
  date: string;
  summary: string;
  notes: readonly string[];
}

/** 같은 명단이면 늘 같은 번호다. 이름은 넣지 않는다. 바꾸면 이미 넣은 사람의 달력에 같은 날이 둘이 된다. */
function uidOf(kind: HomeDate["kind"] | "day", { month, day, leap }: LunarDay, found: Occurrence, twin: number): string {
  return `lunar-${kind}-${two(month)}${two(day)}${leap ? "l" : ""}-${found.lunarYear}${found.leap ? "l" : ""}-${twin}@crossfate.app`;
}

/** 파일에는 오늘부터의 날만 담는다. */
export function homeFeedDays(words: LunarWords, events: readonly HomeEvent[], today: string): readonly FeedDay[] {
  return events
    .filter(({ found }) => found.date >= today)
    .map(({ home, twin, found }) => ({
      uid: uidOf(home.kind, home, found, twin),
      date: found.date,
      summary: fmt(words.tool.event.summary, { title: eventTitle(words, home), lunar: shortLunarName(words, home) }),
      notes: occurrenceNotes(words, home, found),
    }));
}

/** 명단이 비었을 때 화면에 고른 날짜 하나만 담는다. */
export function singleFeedDays(words: LunarWords, day: LunarDay, rule: DayRule, today: string): readonly FeedDay[] {
  return wholeSpan(day, rule, today)
    .filter(({ date }) => date >= today)
    .map((found) => ({
      uid: uidOf("day", day, found, 1),
      date: found.date,
      summary: standalone(fmt(words.tool.event.single ?? "{lunar}", { lunar: lunarName(words, day) })),
      notes: occurrenceNotes(words, day, found),
    }));
}

/** 하루짜리 일정으로만 적는다. 되풀이 규칙과 알림은 달력 프로그램마다 달리 읽어 넣지 않는다. */
export function lunarFeedText({ days, name, pageUrl, now }: { days: readonly FeedDay[]; name: string; pageUrl: string; now: Date }): string {
  const stamp = `${now.toISOString().slice(0, 19).replace(/[-:]/g, "")}Z`;
  return icsText([
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//crossfate.app//Korean lunar dates//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `NAME:${escapeText(name)}`,
    `X-WR-CALNAME:${escapeText(name)}`,
    ...days.flatMap(({ uid, date, summary, notes }) => [
      "BEGIN:VEVENT",
      `UID:${uid}`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${compactDate(date)}`,
      `DTEND;VALUE=DATE:${compactDate(nextDay(date))}`,
      `SUMMARY:${escapeText(summary)}`,
      `DESCRIPTION:${escapeText([...notes, pageUrl].join("\n"))}`,
      "TRANSP:TRANSPARENT",
      "END:VEVENT",
    ]),
    "END:VCALENDAR",
  ]);
}

/** 이름이 같은 줄은 한 사람으로 센다. 이름을 비운 줄은 따로 센다. */
export function peopleCount(family: readonly HomeDate[]): number {
  const names = family.map(({ name }) => name.trim());
  return new Set(names.filter(Boolean)).size + names.filter((name) => name === "").length;
}
