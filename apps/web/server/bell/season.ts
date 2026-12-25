/** 종 화면의 날짜다. 설은 엔진의 음력 계산으로 정하고 나라마다 따로 센다(2027년 설은 한국 2월 7일, 홍콩·베트남 2월 6일). */
import { lunarCalendarOffset, lunarToSolar, type LunarCalendar } from "@crossfate/engines";

import type { AppLocale } from "@/i18n/config";
import type { CalendarDay } from "@/lib/bell/when";

const KST_MS = 9 * 3_600_000;

/** 음력 설을 쇠는 언어권의 달력이다. 표에 없는 언어는 설까지 남은 날을 세지 않는다. */
const LUNAR_CALENDAR: Readonly<Partial<Record<AppLocale, LunarCalendar>>> = {
  ko: "korean",
  "zh-hant": "chinese",
  vi: "vietnamese",
};

export function lunarNewYear(calendar: LunarCalendar, year: number): CalendarDay {
  const { month, day } = lunarToSolar({ year, month: 1, day: 1, leap: false }, lunarCalendarOffset(calendar, year));
  return { year, month, day };
}

/** 올해와 다음 해의 설이다. 보는 사람의 시계가 서버와 해가 달라도 맞는 날을 고를 수 있게 둘을 준다. */
export function lunarNewYearsFor(locale: AppLocale, now: Date): readonly CalendarDay[] {
  const calendar = LUNAR_CALENDAR[locale];
  if (calendar === undefined) return [];
  const year = new Date(now.getTime() + KST_MS).getUTCFullYear();
  return [year, year + 1].map((y) => lunarNewYear(calendar, y));
}

/** 첫 화면과 신년 화면이 종으로 잇는 때다. 한국 날짜로 12월 25일부터 소원줄이 걸려 있는 정월대보름까지다. */
export function isBellSeason(now: Date): boolean {
  const kst = new Date(now.getTime() + KST_MS);
  const year = kst.getUTCFullYear(), month = kst.getUTCMonth() + 1, day = kst.getUTCDate();
  if (month === 12) return day >= 25;
  const fullMoon = lunarToSolar({ year, month: 1, day: 15, leap: false }, lunarCalendarOffset("korean", year));
  return month < fullMoon.month || (month === fullMoon.month && day <= fullMoon.day);
}

/** 읽을거리의 「올해 타종」 은 서울시가 알린 행사가 끝나는 때(한국 시각 2027년 1월 1일 0시 25분)까지만 보인다. */
const CEREMONY_END = Date.UTC(2026, 11, 31, 15, 25);

export function isCeremonyAhead(now: Date): boolean {
  return now.getTime() < CEREMONY_END;
}
