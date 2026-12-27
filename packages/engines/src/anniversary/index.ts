/**
 * 해마다 돌아오는 음력 날짜(생일·제사)를 양력으로 옮기는 셈이다. 하위 경로 `@crossfate/engines/anniversary` 로 부른다.
 * 음력 달은 `lunar/index.ts` 의 계산을 그대로 쓴다. 그 `lunarToSolar` 는 그달에 없는 30일을 막지 않고 다음 달 1일을 주므로
 * 여기서 달 길이를 먼저 본다. 집마다 갈리는 것은 인자로 받고 어느 쪽이 맞다고 정하지 않는다.
 */

import { julianDayNumber } from "../julian";
import { hasLeapMonth, jdnToSolar, lunarToSolar, solarToLunar, type LunarDate } from "../lunar";

export type { LunarDate };

export interface LunarDay {
  month: number;
  day: number;
  leap: boolean;
}

/** 윤달 날짜만 쓴다. 평달 날짜에는 영향이 없다. */
export type LeapRule = "plain" | "leap" | "both";

export interface Occurrence {
  /** 모이는 날. YYYY-MM-DD */
  date: string;
  lunarYear: number;
  /** 그해에 윤달로 셌는가. */
  leap: boolean;
  /** 30일이 없어 29일로 당겼는가. */
  clamped: boolean;
  /** 전날로 옮기기 전 날짜. */
  baseDate: string;
  /** 중국 음력으로 다른 날이면 그 날짜. */
  chineseDate: string | null;
}

/** 해를 넣는 변환이 받는 범위다. 앞은 음력 1912년 1월 1일이고 그 전에는 하루 늦는 달이 있다. */
export const CONVERT_RANGE = { from: "1912-02-18", to: "2050-12-31", firstYear: 1912, lastYear: 2050 } as const;

/** 윤달을 찾아보는 마지막 해다. */
export const LAST_LEAP_YEAR = 2100;

/** 중국 음력이 날짜를 가르는 표준시(UTC 기준 분). */
const CHINESE_OFFSET = 480;

const two = (n: number): string => String(n).padStart(2, "0");

function dateOfJdn(jdn: number): string {
  const { year, month, day } = jdnToSolar(jdn);
  return `${year}-${two(month)}-${two(day)}`;
}

/** 그 음력 달의 첫날이다. 없는 달이면 null 이다. */
function monthStart(year: number, month: number, leap: boolean, offset?: number): number | null {
  try {
    const first = lunarToSolar({ year, month, day: 1, leap }, offset);
    return julianDayNumber(first.year, first.month, first.day);
  } catch {
    return null;
  }
}

/** 첫날에서 스물아홉 날 뒤가 아직 그달이면 30일까지 있는 달이다. */
const lengthFrom = (start: number, offset?: number): 29 | 30 =>
  solarToLunar(jdnToSolar(start + 29), offset).day === 30 ? 30 : 29;

export function lunarMonthLength(year: number, month: number, leap: boolean): 29 | 30 | null {
  const start = monthStart(year, month, leap);
  return start === null ? null : lengthFrom(start);
}

/** `fromYear` 를 넣어 그 뒤로 그 윤달이 처음 드는 음력 해다. 2100년까지 없으면 null 이다. */
export function nextLeapYear(month: number, fromYear: number): number | null {
  for (let year = fromYear; year <= LAST_LEAP_YEAR; year += 1) if (hasLeapMonth(year, month)) return year;
  return null;
}

/** 그 음력 날의 율리우스일과 29일로 당겼는지다. 없는 달이면 null 이다. */
function dayIn(year: number, month: number, day: number, leap: boolean, offset?: number) {
  const start = monthStart(year, month, leap, offset);
  if (start === null) return null;
  const last = Math.min(day, lengthFrom(start, offset));
  return { jdn: start + last - 1, clamped: last < day };
}

/**
 * `from`~`to` 양력 해에 드는 날을 날짜 차례로 낸다. 해는 전날로 옮긴 뒤의 양력 해로 가른다.
 * 음력 11·12월은 양력 새해에 걸려 한 해에 두 번 들거나 한 번도 들지 않는다.
 */
export function occurrences(
  day: LunarDay,
  { from, to, leapRule, eve }: { from: number; to: number; leapRule: LeapRule; eve: boolean },
): Occurrence[] {
  const found: Occurrence[] = [];
  for (let lunarYear = from - 1; lunarYear <= to + 1; lunarYear += 1) {
    const hasLeap = day.leap && hasLeapMonth(lunarYear, day.month);
    const kinds = !hasLeap || leapRule === "plain" ? [false] : leapRule === "leap" ? [true] : [false, true];
    for (const leap of kinds) {
      const base = dayIn(lunarYear, day.month, day.day, leap);
      if (base === null) continue;
      const date = dateOfJdn(eve ? base.jdn - 1 : base.jdn);
      const year = Number(date.slice(0, 4));
      if (year < from || year > to) continue;
      const chinese = dayIn(lunarYear, day.month, day.day, leap, CHINESE_OFFSET);
      // 중국 그달에만 30일이 없으면 같은 음력 날이 아니라 견주지 않는다.
      const comparable = chinese !== null && (base.clamped || !chinese.clamped);
      found.push({
        date,
        lunarYear,
        leap,
        clamped: base.clamped,
        baseDate: dateOfJdn(base.jdn),
        chineseDate: comparable && chinese.jdn !== base.jdn ? dateOfJdn(chinese.jdn) : null,
      });
    }
  }
  return found.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
}

/** 같은 년·월·일을 음력으로도 양력으로도 읽은 답이다. 그쪽에 없는 날이거나 범위 밖이면 null 이다. */
export interface BothWays {
  /** 음력 평달로 읽었을 때의 양력 날짜. */
  fromLunar: string | null;
  /** 음력 윤달로 읽었을 때의 양력 날짜. */
  fromLeap: string | null;
  /** 양력으로 읽었을 때의 음력 날짜. */
  fromSolar: LunarDate | null;
  /** 음력 그달의 날수. 없는 날짜라고 알릴 때 쓴다. */
  lunarLength: 29 | 30 | null;
  /** 같은 값을 중국식 음력(UTC+8, 대만도 쓴다)으로 읽은 답이다. 위의 답과 같거나 그 달력에 없는 날이면 null 이다. */
  chinese: Pick<BothWays, "fromLunar" | "fromLeap" | "fromSolar">;
}

const sameLunar = (a: LunarDate, b: LunarDate): boolean => a.year === b.year && a.month === b.month && a.day === b.day && a.leap === b.leap;

const inRange = (date: string): string | null => (date >= CONVERT_RANGE.from && date <= CONVERT_RANGE.to ? date : null);

export function readBothWays({ year, month, day }: { year: number; month: number; day: number }): BothWays {
  const lunar = (leap: boolean, offset?: number): string | null => {
    if (leap && !hasLeapMonth(year, month, offset)) return null;
    const found = dayIn(year, month, day, leap, offset);
    return found === null || found.clamped || day < 1 ? null : dateOfJdn(found.jdn);
  };
  const korean = (leap: boolean): string | null => {
    const date = lunar(leap);
    return date === null ? null : inRange(date);
  };
  const chinese = (leap: boolean, mine: string | null): string | null => {
    const date = mine === null ? null : lunar(leap, CHINESE_OFFSET);
    return date === mine ? null : date;
  };
  const jdn = julianDayNumber(year, month, day);
  const solar = inRange(dateOfJdn(jdn));
  // 2월 30일처럼 없는 양력 날짜는 되돌리면 다른 날이 된다.
  const exists = solar === `${year}-${two(month)}-${two(day)}`;
  const [fromLunar, fromLeap] = [korean(false), korean(true)];
  const fromSolar = exists ? solarToLunar({ year, month, day }) : null;
  const chineseLunar = solarToLunar({ year, month, day }, CHINESE_OFFSET);
  return {
    fromLunar,
    fromLeap,
    fromSolar,
    lunarLength: lunarMonthLength(year, month, false),
    chinese: {
      fromLunar: chinese(false, fromLunar),
      fromLeap: chinese(true, fromLeap),
      fromSolar: fromSolar === null || sameLunar(fromSolar, chineseLunar) ? null : chineseLunar,
    },
  };
}

/** 양력 날짜 글(`YYYY-MM-DD`)의 음력 날짜다. */
export function lunarOf(date: string): LunarDate {
  const [year, month, day] = date.split("-").map(Number) as [number, number, number];
  return solarToLunar({ year, month, day });
}
