// 만세력·오늘의 일진·택일 화면의 요소 Key 와 글 틀 채우기. 글 자체는 `content/date-tools` 에 언어마다 있다.
import type { TaekilPurpose } from "@crossfate/engines/date-tools";

import type { DateCopy, DateToolScreenCopy } from "@/content/date-tools";
import { STEM_ELEMENT, type Branch, type Stem } from "@/content/date-tools/codes";
import { fmt } from "@/i18n/format";
import type { DateToolBirthDraft } from "@/lib/date-tools/birth";
import type { DateTool } from "@/lib/date-tools/entries";

const SCREEN_NO: Readonly<Record<DateTool, string>> = { manse: "01", iljin: "02", taekil: "03" };

export function dateToolKey(tool: DateTool, name: string): string {
  return `ux.manse_daily_taekil_i2.${SCREEN_NO[tool]}.${name}`;
}

export const GENDERS = ["female", "male"] as const;

/** 화면에 놓는 차례다. */
export const PURPOSES: readonly TaekilPurpose[] = ["move", "marriage", "opening", "contract"];

export function placeName(place: string): string {
  return place.split("|")[2] ?? "";
}

/** 따로 놓인 날짜 글의 첫 글자를 크게 적는다. 베트남어 「tháng 1」 처럼 문장 속에서 소문자인 이름이 있다. */
export function standalone(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** 넣은 값만 이은 한 줄이다. 시각은 「1400」 으로 들어와도 「14:00」 으로 읽힌다. */
export function birthSummary(copy: DateToolScreenCopy, draft: DateToolBirthDraft): string {
  const time = draft.time.replace(/\D/g, "");
  const { year, month, day, gender } = draft;
  return [
    standalone(
      fmt(copy.date.full, {
        year: Number(year),
        month: copy.date.months[Number(month) - 1] ?? month,
        day: Number(day),
      }),
    ),
    time === "" ? "" : `${time.slice(0, 2)}:${time.slice(2)}`,
    gender === "" ? "" : copy.birth[gender],
    placeName(draft.place),
  ]
    .filter((part) => part !== "")
    .join(" · ");
}

export function lunarText(date: DateCopy, lunar: { month: number; day: number; leap: boolean }): string {
  return fmt(lunar.leap ? date.lunarLeap : date.lunar, { m: lunar.month, day: lunar.day });
}

export interface DateWords {
  yearMonth: string;
  /** 「1월」, 「January」 처럼 달만 적은 글이다. */
  month: string;
  monthDay: string;
  monthDayWeekday: string;
  fullWeekday: string;
  day: number;
  weekday: string;
}

/** `YYYY-MM-DD` 나 `YYYY-MM` 을 화면 글로 나눈다. 기기 시간대와 무관하게 읽는다. */
export function dateWords(copy: DateCopy, key: string): DateWords {
  const date = new Date(`${key.length === 7 ? `${key}-01` : key}T00:00:00Z`);
  const month = copy.months[date.getUTCMonth()] ?? "";
  const weekday = copy.weekdays[date.getUTCDay()] ?? "";
  const vars = { year: date.getUTCFullYear(), month, day: date.getUTCDate(), weekday };
  return {
    yearMonth: fmt(copy.yearMonth, vars),
    month,
    monthDay: fmt(copy.monthDay, vars),
    monthDayWeekday: fmt(copy.monthDayWeekday, vars),
    fullWeekday: fmt(copy.fullWeekday, vars),
    day: vars.day,
    weekday,
  };
}

export function pillarText(copy: DateToolScreenCopy, pillar: { stem: Stem; branch: Branch }): string {
  return fmt(copy.pillar, { stem: copy.names.stems[pillar.stem], branch: copy.names.branches[pillar.branch] });
}

/** 「경진일」 처럼 그날의 간지에 날을 붙인 말이다. */
export function iljinDayText(copy: DateToolScreenCopy, pillar: { stem: Stem; branch: Branch }): string {
  return fmt(copy.iljin.dayName, { pillar: pillarText(copy, pillar) });
}

function stemWithElement(copy: DateToolScreenCopy, stem: Stem): string {
  return fmt(copy.stemElement, { stem: copy.names.stems[stem], element: copy.names.elements[STEM_ELEMENT[stem]] });
}

/** 십신 이름 위에 놓는 줄이다. 한국어 조사는 틀에 적힌 대로 받침을 보고 고른다. */
export function relationLead(copy: DateToolScreenCopy, dayMaster: Stem, dayStem: Stem, isToday: boolean): string {
  return fmt(isToday ? copy.iljin.leadToday : copy.iljin.leadDay, {
    mine: stemWithElement(copy, dayMaster),
    theirs: stemWithElement(copy, dayStem),
  });
}
