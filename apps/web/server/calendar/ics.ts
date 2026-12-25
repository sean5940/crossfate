/** 휴대폰 달력에 넣는 ICS 글이다(RFC 5545). `calendar:files` 가 정적 파일로 만들어 두고 요청 때는 계산하지 않는다. */
import { CALENDAR_2027, calendarCopy } from "@/content/calendar";
import type { AppLocale } from "@/i18n/config";
import { fmt } from "@/i18n/format";
import { publicPath } from "@/i18n/public-path";
import { CALENDAR_ORIGIN, CALENDAR_PATH, type CalendarFeed } from "@/lib/calendar/paths";

import { SON_FREE_DAYS } from "./year-calendar";

interface FeedEvent {
  /** 한 번 정하면 바꾸지 않는다. 바꾸면 이미 넣은 사람의 달력에 같은 날이 둘이 된다. */
  uid: string;
  date: string;
  summary: string;
  note?: string;
}

const compact = (date: string): string => date.replaceAll("-", "");

function nextDay(date: string): string {
  return new Date(Date.parse(date) + 86_400_000).toISOString().slice(0, 10);
}

const escapeText = (text: string): string => text.replace(/[\\;,]/g, (mark) => `\\${mark}`).replaceAll("\n", "\\n");

/** 한 줄은 75바이트를 넘지 않는다. 넘으면 다음 줄을 빈칸 하나로 시작한다. 글자 가운데를 자르지 않는다. */
function fold(line: string): string {
  const encoder = new TextEncoder();
  const lines: string[] = [];
  let current = "";
  let size = 0;
  for (const letter of line) {
    const bytes = encoder.encode(letter).length;
    if (size + bytes > 75) {
      lines.push(current);
      current = " ";
      size = 1;
    }
    current += letter;
    size += bytes;
  }
  return [...lines, current].join("\r\n");
}

function eventsOf(feed: CalendarFeed, locale: AppLocale): FeedEvent[] {
  const { holidayNames, folkNames, termNames, spoken, sonnal } = calendarCopy(locale);
  if (feed === "holidays") {
    return CALENDAR_2027.holidays.map(({ date, key }) => ({ uid: `2027-holiday-${key}`, date, summary: holidayNames[key].name }));
  }
  if (feed === "sonnal") {
    return SON_FREE_DAYS.map(({ date, lunar }) => ({
      uid: `2027-sonnal-${compact(date)}`,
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
  const stamp = `${compact(CALENDAR_2027.updated)}T000000Z`;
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
      `DTSTART;VALUE=DATE:${compact(date)}`,
      `DTEND;VALUE=DATE:${compact(nextDay(date))}`,
      `SUMMARY:${escapeText(summary)}`,
      `DESCRIPTION:${escapeText([note, page].filter(Boolean).join("\n"))}`,
      "TRANSP:TRANSPARENT",
      "END:VEVENT",
    ]),
    "END:VCALENDAR",
  ];
  return `${lines.map(fold).join("\r\n")}\r\n`;
}
