/** `/lunar` 의 글 틀을 채운다. 글은 `content/lunar/copy/<언어>.json` 에 있다. */
import { nextLeapYear, type LunarDay, type Occurrence } from "@crossfate/engines/anniversary";

import { dateWords } from "@/components/date-tools/messages";
import type { DateCopy } from "@/content/date-tools";
import type { LunarToolCopy } from "@/content/lunar";
import { fmt } from "@/i18n/format";

import type { HomeDate } from "./family";

/** 브라우저에 넘기는 한 언어의 글이다. */
export interface LunarWords {
  tool: LunarToolCopy;
  date: DateCopy;
}

export const lunarName = ({ tool: { event } }: LunarWords, { month, day, leap }: LunarDay): string =>
  fmt(leap ? event.lunarLeap : event.lunar, { m: month, d: day });

export const shortLunarName = ({ tool: { event } }: LunarWords, { month, day, leap }: LunarDay): string =>
  fmt(leap ? event.shortLunarLeap : event.shortLunar, { m: month, d: day });

export const dayName = ({ date }: LunarWords, key: string): string => dateWords(date, key).monthDayWeekday;
export const fullDayName = ({ date }: LunarWords, key: string): string => dateWords(date, key).fullWeekday;

/** 요일이 없는 「2035년 1월 11일」 이다. */
export const fullDate = ({ date }: LunarWords, key: string): string =>
  fmt(date.full, { year: Number(key.slice(0, 4)), month: date.months[Number(key.slice(5, 7)) - 1] ?? "", day: Number(key.slice(8)) });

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
