/** 달력 쪽과 미리 만들어 둔 파일의 주소다. 파일은 `public/calendar/2027/` 에 있고 `calendar:files` 가 만든다. */
import type { AppLocale } from "../../i18n/config";

export const CALENDAR_PATH = "/calendar/2027";

/** 휴대폰 달력에 넣는 파일 셋이다. */
export const CALENDAR_FEEDS = ["holidays", "lunar", "sonnal"] as const;
export type CalendarFeed = (typeof CALENDAR_FEEDS)[number];

export type CalendarSheet = "year" | "months";

const SHEET_NAME: Readonly<Record<CalendarSheet, string>> = { year: "2027-calendar", months: "2027-calendar-monthly" };

export const sheetPdfPath = (sheet: CalendarSheet, locale: AppLocale): string => `${CALENDAR_PATH}/${SHEET_NAME[sheet]}-${locale}.pdf`;
export const sheetPngPath = (locale: AppLocale): string => `${CALENDAR_PATH}/${SHEET_NAME.year}-${locale}.png`;
export const feedPath = (feed: CalendarFeed, locale: AppLocale): string => `${CALENDAR_PATH}/${feed}-${locale}.ics`;

/** 구독 주소는 한 해 내내 남는다. 미리보기에서 눌러도 늘 본 주소를 준다. */
export const CALENDAR_ORIGIN = "https://crossfate.app";

/** 누르면 달력 프로그램이 구독 창을 여는 주소다. `https` 를 `webcal` 로만 바꾼다. */
export function subscribeUrl(absoluteFeedUrl: string): string {
  return absoluteFeedUrl.replace(/^https?:/, "webcal:");
}

/** 구글 캘린더의 「URL 로 추가」 를 바로 여는 주소다. */
export function googleCalendarUrl(absoluteFeedUrl: string): string {
  return `https://calendar.google.com/calendar/r?cid=${encodeURIComponent(subscribeUrl(absoluteFeedUrl))}`;
}
