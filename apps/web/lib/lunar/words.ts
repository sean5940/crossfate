/** `/lunar` 의 글 틀을 채운다. 글은 `content/lunar/copy/<언어>.json` 에 있다. */
import { nextLeapYear, type LunarDate, type LunarDay, type Occurrence } from "@crossfate/engines/anniversary";

import { dateWords, type DateWords } from "@/components/date-tools/messages";
import type { DateCopy } from "@/content/date-tools";
import type { LunarToolCopy } from "@/content/lunar";
import type { AppLocale } from "@/i18n/config";
import { fmt } from "@/i18n/format";
import { shownYear } from "@/server/newyear/shown-year";

import type { HomeDate } from "./family";

/** 브라우저에 넘기는 한 언어의 글이다. */
export interface LunarWords {
  locale: AppLocale;
  tool: LunarToolCopy;
  date: DateCopy;
}

export const lunarName = ({ tool: { event } }: LunarWords, { month, day, leap }: LunarDay): string =>
  fmt(leap ? event.lunarLeap : event.lunar, { m: month, d: day });

export const shortLunarName = ({ tool: { event } }: LunarWords, { month, day, leap }: LunarDay): string =>
  fmt(leap ? event.shortLunarLeap : event.shortLunar, { m: month, d: day });

/** 다른 날짜 화면과 함께 쓰는 태국어 날짜 틀은 서기(ค.ศ.)다. 해를 불기로 넣고 받는 이 화면에서만 불기(พ.ศ.)로 바꿔 적는다. */
const shownEra = (locale: AppLocale, text: string): string =>
  locale === "th" ? text.replace(/ค\.ศ\. (\d{4})/g, (_, year: string) => `พ.ศ. ${shownYear(locale, Number(year))}`) : text;

/** 이 화면에 적는 날짜 글이다. 해가 든 글은 `dateWords` 를 바로 부르지 않고 여기서 얻는다. */
export function lunarDateWords({ locale, date }: Pick<LunarWords, "locale" | "date">, key: string): DateWords {
  const words = dateWords(date, key);
  return { ...words, yearMonth: shownEra(locale, words.yearMonth), fullWeekday: shownEra(locale, words.fullWeekday) };
}

export const dayName = (words: LunarWords, key: string): string => lunarDateWords(words, key).monthDayWeekday;
export const fullDayName = (words: LunarWords, key: string): string => lunarDateWords(words, key).fullWeekday;

/** 요일이 없는 「2035년 1월 11일」 이다. */
export const fullDate = ({ locale, date }: LunarWords, key: string): string =>
  shownEra(locale, fmt(date.full, { year: Number(key.slice(0, 4)), month: date.months[Number(key.slice(5, 7)) - 1] ?? "", day: Number(key.slice(8)) }));

/** 글 틀의 `{year}` 에 넣는 해다. */
export const yearOf = ({ locale }: LunarWords, year: number): number => shownYear(locale, year);

/** 「2035년」 이다. */
export const yearName = (words: LunarWords, year: number): string => fmt(words.tool.ten.year, { year: yearOf(words, year) });

/** 해까지 적는 음력 날짜다. */
export function fullLunarName(words: LunarWords, { year, month, day, leap }: LunarDate): string {
  const { toLunar, toLunarLeap } = words.tool.convert;
  return fmt(leap ? toLunarLeap : toLunar, { year: yearOf(words, year), m: month, d: day });
}

/** 틀은 `{m}`(9)이나 `{mon}`(Sep) 가운데 그 언어에 맞는 달을 쓴다. */
function shortVars({ date }: LunarWords, key: string) {
  const m = Number(key.slice(5, 7));
  return { m, mon: (date.months[m - 1] ?? "").slice(0, 3), d: Number(key.slice(8)) };
}

/** 「9.15」 꼴이다. */
export const shortDay = (words: LunarWords, key: string): string => fmt(words.tool.ten.short, shortVars(words, key));

/** 종이 한 칸에 적는 「9.15 수」 꼴이다. */
export const printDay = (words: LunarWords, key: string): string =>
  fmt(words.tool.print.cell, { ...shortVars(words, key), weekday: shortWeekday(words, key) });

export const shortWeekday = ({ date }: LunarWords, key: string): string => date.weekdaysShort[new Date(`${key}T00:00:00Z`).getUTCDay()] ?? "";

/** 「어머니 생신」 이다. 웃어른을 부르는 말로 끝나는 이름에만 생신을 쓴다. */
export function eventTitle({ tool: { event } }: LunarWords, { name, kind }: Pick<HomeDate, "name" | "kind">): string {
  const called = name.trim();
  if (called === "") return kind === "jesa" ? event.jesaOnly : event.birthdayOnly;
  if (kind === "jesa") return fmt(event.jesa, { name: called });
  return fmt(event.elders.some((elder) => called.endsWith(elder)) ? event.elderBirthday : event.birthday, { name: called });
}

/** 그해에 다르게 센 까닭이다. */
export function occurrenceNotes({ tool: { family } }: LunarWords, day: LunarDay, found: Occurrence): readonly string[] {
  const { notes } = family;
  const leapMissing = day.leap && !found.leap && nextLeapYear(day.month, found.lunarYear) !== found.lunarYear;
  return [...(found.clamped ? [notes.clamped] : []), ...(leapMissing ? [notes.plain] : []), ...(found.date !== found.baseDate ? [notes.eve] : [])];
}
