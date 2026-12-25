/** 찾은 날을 우리말로 적는다. */
import { weekdayOf } from "@crossfate/engines/birth-year/age";
import { civilOf } from "@crossfate/engines/birth-year/feasts";
import type { FeastId } from "@crossfate/engines/birth-year/korean-life";

import type { HwangapFamilyCopy, HwangapToolCopy } from "@/content/hwangap";
import { fmt } from "@/i18n/format";

import { nextWhen, type FeastWhen, type FindInput, type Found, type FoundFeast } from "./find";

export type FeastNames = Readonly<Record<FeastId, { name: string; word: string }>>;

export interface ToolWords {
  tool: HwangapToolCopy;
  family: HwangapFamilyCopy;
  names: FeastNames;
}

export const fullDay = (tool: HwangapToolCopy, date: string): string => fmt(tool.fullDate, { ...civilOf(date) });

export const dayWithWeekday = (tool: HwangapToolCopy, date: string): string => `${fullDay(tool, date)} ${tool.weekdays[weekdayOf(civilOf(date))]}`;

/** 그날과 해가 다르면 해까지 적는다. 연말 생일은 뒤 토요일이 새해에 들 때가 있다. */
function saturdayPair(tool: HwangapToolCopy, { year, saturdays }: FeastWhen): { before: string; after: string } | null {
  if (saturdays === null) return null;
  const text = (date: string) => (civilOf(date).year === year ? fmt(tool.date, { ...civilOf(date) }) : fullDay(tool, date));
  return { before: text(saturdays.before), after: text(saturdays.after) };
}

/** 날짜 아래에 붙는 설명이다. */
export function whenNotes(tool: HwangapToolCopy, when: FeastWhen, calendar: FindInput["calendar"]): readonly string[] {
  if (when.date === null) return calendar === "lunar" ? [fmt(tool.far, { year: when.year })] : [];
  const pair = saturdayPair(tool, when);
  return [
    ...(when.clamped ? [calendar === "lunar" ? tool.clampedLunar : tool.clampedSolar] : []),
    ...(when.holiday === null ? [] : [tool[when.holiday]]),
    ...(pair === null ? [] : [fmt(tool.saturdays, pair)]),
  ];
}

/** 형제 단톡방에 붙여 넣을 글이다. 이미 다 지났거나 양력 날짜를 셈하지 못한 이름은 null 이다. */
export function familyText(words: ToolWords, found: Extract<Found, { kind: "feasts" }>, input: FindInput, today: string): string | null {
  const { tool, family, names } = words;
  const feast: FoundFeast | undefined = found.feasts[0];
  const next = feast === undefined ? null : nextWhen(feast, today);
  if (feast === undefined || next === null) return null;
  const { name, word } = names[feast.id];
  const { when, rule } = next;
  const vars = {
    who: family.who,
    name,
    word,
    year: feast.custom.year,
    full: feast.full?.year ?? feast.custom.year,
    short: String(found.year % 100).padStart(2, "0"),
  };
  if (when.date !== null) {
    const pair = saturdayPair(tool, when);
    const copy = input.calendar === "lunar" ? (rule === "full" ? family.lunarFull : family.lunar) : rule === "full" ? family.solarFull : family.solar;
    return fmt(copy, {
      ...vars,
      date: dayWithWeekday(tool, when.date),
      lunar: fmt(tool.date, { month: input.month, day: input.day }),
      ask: pair === null ? family.weekend : fmt(family.saturdays, pair),
    });
  }
  // 달과 날을 넣었는데 양력 날짜가 없으면 2050년을 넘는 음력 생일이다.
  if (input.calendar === "lunar" && input.month !== "" && input.day !== "") return null;
  if (rule === "full") return fmt(family.yearsFull, vars);
  if (feast.full !== null) return fmt(family.years, vars);
  return fmt(feast.id === "hwangap" ? family.yearsSame : feast.id === "jingap" ? family.yearsPlain : family.yearsOne, vars);
}
