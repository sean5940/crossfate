/** 날짜와 시각을 그 언어로 적는다. 서버와 브라우저가 같은 글자를 내야 해서 `Intl` 을 쓰지 않는다. */
import ja from "@/content/year-abroad/dates.ja.json";
import type { AppLocale } from "@/i18n/config";
import { fillTemplate } from "@/lib/fill-template";

interface MonthDay {
  month: number;
  day: number;
}

interface Clock {
  hour: number;
  minute: number;
}

const EN_MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const TH_MONTHS = ["มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน", "พฤษภาคม", "มิถุนายน", "กรกฎาคม", "สิงหาคม", "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม"];

const two = (value: number) => String(value).padStart(2, "0");
const twelveHour = (hour: number) => (hour % 12 === 0 ? 12 : hour % 12);

/** 날짜를 적을 줄 아는 언어다. 해 소개 쪽(`/year`)을 가진 언어보다 넓다. */
export type DateTextLocale = Exclude<AppLocale, "vi">;

const WRITERS: Readonly<Record<DateTextLocale, { date(date: MonthDay): string; clock(time: Clock): string }>> = {
  ko: {
    date: ({ month, day }) => `${month}월 ${day}일`,
    clock: ({ hour, minute }) => {
      const half = hour < 12 ? "오전" : "오후";
      return minute === 0 ? `${half} ${twelveHour(hour)}시` : `${half} ${twelveHour(hour)}시 ${minute}분`;
    },
  },
  en: {
    date: ({ month, day }) => `${EN_MONTHS[month - 1] ?? ""} ${day}`,
    clock: ({ hour, minute }) => `${twelveHour(hour)}:${two(minute)} ${hour < 12 ? "AM" : "PM"}`,
  },
  ja: {
    date: ({ month, day }) => fillTemplate(ja.date, { month, day }),
    clock: ({ hour, minute }) => fillTemplate(minute === 0 ? ja.clockOnHour : ja.clock, { hour, minute }),
  },
  "zh-hant": {
    date: ({ month, day }) => `${month}\u6708${day}\u65e5`,
    clock: ({ hour, minute }) => `${hour}:${two(minute)}`,
  },
  th: {
    date: ({ month, day }) => `${day}\u00a0${TH_MONTHS[month - 1] ?? ""}`,
    clock: ({ hour, minute }) => `${two(hour)}.${two(minute)}\u00a0น.`,
  },
};

/** 「2월 7일」 */
export function dateText(locale: DateTextLocale, date: MonthDay): string {
  return WRITERS[locale].date(date);
}

/** 「오전 10시 46분」 */
export function clockText(locale: DateTextLocale, time: Clock): string {
  return WRITERS[locale].clock(time);
}
