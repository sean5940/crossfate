/** 휴대폰 달력에 넣는 ICS 글이다(RFC 5545). `calendar:files` 가 정적 파일로 만들어 두고 요청 때는 계산하지 않는다. */
import { CALENDAR_2027, calendarCopy } from "@/content/calendar";
import type { AppLocale } from "@/i18n/config";
import { fmt } from "@/i18n/format";
import { publicPath } from "@/i18n/public-path";
import { compactDate, escapeText, icsText, nextDay } from "@/lib/calendar/ics-text";
import { CALENDAR_ORIGIN, CALENDAR_PATH, type CalendarFeed } from "@/lib/calendar/paths";

import { SON_FREE_DAYS } from "./year-calendar";

interface FeedEvent {
  /** 한 번 정하면 바꾸지 않는다. 바꾸면 이미 넣은 사람의 달력에 같은 날이 둘이 된다. */
  uid: string;
  date: string;
  summary: string;
  note?: string;
}

function eventsOf(feed: CalendarFeed, locale: AppLocale): FeedEvent[] {
  const { holidayNames, folkNames, termNames, spoken, sonnal } = calendarCopy(locale);
  if (feed === "holidays") {
    return CALENDAR_2027.holidays.map(({ date, key }) => ({ uid: `2027-holiday-${key}`, date, summary: holidayNames[key].name }));
  }
  if (feed === "sonnal") {
    return SON_FREE_DAYS.map(({ date, lunar }) => ({
      uid: `2027-sonnal-${compactDate(date)}`,
      date,
      summary: sonnal.title,
      note: fmt(spoken.lunar, { m: lunar.month, d: lunar.day }),
    }));
  }
  return [
    ...CALENDAR_2027.folk.map(({ date, key }) => ({ uid: `2027-folk-${key}`, date, summary: folkNames[key].name })),
    ...CALENDAR_2027.terms.map(({ at, key }) => ({ uid: `2027-term-${key}`, date: at.slice(0, 10), summary: termNames[key].name, note: `${at.slice(11)} KST` })),
  ].sort((a, b) => (a.date < b.date ? -1 : 1));
}

export function feedText(feed: CalendarFeed, locale: AppLocale): string {
  const name = calendarCopy(locale).phone.sets[feed].name;
  const page = `${CALENDAR_ORIGIN}${publicPath(locale, CALENDAR_PATH)}`;
  const stamp = `${compactDate(CALENDAR_2027.updated)}T000000Z`;
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    `PRODID:-//crossfate.app//Korean calendar 2027//${locale.toUpperCase()}`,
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `NAME:${escapeText(name)}`,
    `X-WR-CALNAME:${escapeText(name)}`,
    "X-WR-TIMEZONE:Asia/Seoul",
    "REFRESH-INTERVAL;VALUE=DURATION:P1D",
    "X-PUBLISHED-TTL:P1D",
    ...eventsOf(feed, locale).flatMap(({ uid, date, summary, note }) => [
      "BEGIN:VEVENT",
      `UID:${uid}@crossfate.app`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${compactDate(date)}`,
      `DTEND;VALUE=DATE:${compactDate(nextDay(date))}`,
      `SUMMARY:${escapeText(summary)}`,
      `DESCRIPTION:${escapeText([note, page].filter(Boolean).join("\n"))}`,
      "TRANSP:TRANSPARENT",
      "END:VEVENT",
    ]),
    "END:VCALENDAR",
  ];
  return icsText(lines);
}
