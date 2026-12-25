/**
 * 2027년 한국 달력의 자료와 언어별 글이다. 글은 `copy/<언어>.json` 에 있고 한국어 파일이 곧 타입이다.
 * 여섯 언어 글이 다 딸려 오므로 서버와 스크립트에서만 부른다.
 *
 * 날짜는 우주항공청 월력요항과 한국천문연구원 달력자료에서 옮겼다. 임시공휴일이 정해지면
 * `2027.json` 의 `holidays` 와 `updated` 를 고치고 `calendar:files` 로 인쇄본과 달력 파일을 다시 만든다.
 */
import type { AppLocale } from "@/i18n/config";

import data from "./2027.json";
import en from "./copy/en.json";
import ja from "./copy/ja.json";
import ko from "./copy/ko.json";
import th from "./copy/th.json";
import vi from "./copy/vi.json";
import zhHant from "./copy/zh-hant.json";

export type CalendarCopy = typeof ko;
export type HolidayKey = keyof CalendarCopy["holidayNames"];
export type FolkKey = keyof CalendarCopy["folkNames"];
export type TermKey = keyof CalendarCopy["termNames"];

/** `short` 는 좁은 칸에 드는 이름이다. 비어 있으면 칸에는 표시만 하고 이름은 아래 목록에 적는다. */
export interface DayName {
  name: string;
  short: string;
}

interface CalendarData {
  year: number;
  /** 자료를 마지막으로 고친 날이다. */
  updated: string;
  sources: { official: string; kasi: string; customs: string };
  /** 음력 달과 그 초하루의 양력 날짜다. 2027년에는 윤달이 없다. */
  lunarMonths: readonly { month: number; start: string }[];
  holidays: readonly { date: string; key: HolidayKey; substitute?: boolean }[];
  /** `at` 은 한국 시각이다. */
  terms: readonly { key: TermKey; at: string }[];
  folk: readonly { date: string; key: FolkKey }[];
}

export const CALENDAR_2027 = data as CalendarData;

const COPY: Readonly<Record<AppLocale, CalendarCopy>> = { ko, en, ja, "zh-hant": zhHant, th, vi };

export function calendarCopy(locale: AppLocale): CalendarCopy {
  return COPY[locale];
}
