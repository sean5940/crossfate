/** 날짜와 시각을 그 언어로 적는다. 서버와 브라우저가 같은 글자를 내야 해서 `Intl` 을 쓰지 않는다. */
import type { BirthYearLocale } from "@/i18n/birth-year-locales";

interface MonthDay {
  month: number;
  day: number;
}

interface Clock {
  hour: number;
  minute: number;
}

const WRITERS: Readonly<Record<BirthYearLocale, { date(date: MonthDay): string; clock(time: Clock): string }>> = {
  ko: {
    date: ({ month, day }) => `${month}월 ${day}일`,
    clock: ({ hour, minute }) => {
      const half = hour < 12 ? "오전" : "오후";
      const shown = hour % 12 === 0 ? 12 : hour % 12;
      return minute === 0 ? `${half} ${shown}시` : `${half} ${shown}시 ${minute}분`;
    },
  },
};

/** 「2월 7일」 */
export function dateText(locale: BirthYearLocale, date: MonthDay): string {
  return WRITERS[locale].date(date);
}

/** 「오전 10시 46분」 */
export function clockText(locale: BirthYearLocale, time: Clock): string {
  return WRITERS[locale].clock(time);
}
