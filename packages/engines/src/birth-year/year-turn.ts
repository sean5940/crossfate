/**
 * 그해의 띠가 바뀌는 두 날이다. 흔히 쓰는 띠는 설날에, 사주의 띠는 입춘 시각에 바뀐다.
 *
 * 설날은 나라마다 하루 다를 수 있어 달력을 받는다. 한국 달력은 1940~2030년 표를 읽고 그 밖은 계산한다.
 */

import { yearGanji, type Ganji } from "../calendar/ganji";
import { LUNAR_YEAR_TABLE } from "../calendar/lunar";
import { lunarCalendarOffset, lunarToSolar, type LunarCalendar } from "../lunar";
import { jieEntry, type SolarTermBasis } from "../solarTerms";
import { koreaClockAt } from "../time/korea-clock";
import { DEFAULT_TZ_OFFSET } from "../types";
import type { CivilDate } from "./age";

export interface ClockTime {
  hour: number;
  minute: number;
}

export interface Ipchun extends ClockTime {
  date: CivilDate;
  /** `kasi` 는 한국천문연구원 표, `computed` 는 우리 계산이다. 계산값은 십여 분 어긋날 수 있다. */
  basis: SolarTermBasis;
}

export interface YearTurn {
  year: number;
  ganji: Ganji;
  previousGanji: Ganji;
  /** 음력 1월 1일의 양력 날짜다. */
  newYear: CivilDate;
  ipchun: Ipchun;
}

const pad = (value: number) => String(value).padStart(2, "0");

/** 음력 평달의 하루를 그 달력으로 양력에 옮긴다. */
export function lunarDayInSolar(
  year: number,
  month: number,
  day: number,
  calendar: LunarCalendar = "korean",
): CivilDate {
  if (calendar !== "korean") {
    return lunarToSolar({ year, month, day, leap: false }, lunarCalendarOffset(calendar, year));
  }
  const start = LUNAR_YEAR_TABLE[year]?.find((info) => info.month === month && !info.leap)?.start;
  if (start === undefined) return lunarToSolar({ year, month, day, leap: false });
  const at = new Date(Date.UTC(start.year, start.month - 1, start.day + day - 1));
  return { year: at.getUTCFullYear(), month: at.getUTCMonth() + 1, day: at.getUTCDate() };
}

/** 그해 입춘을 그 시간대의 날짜와 시각으로 읽는다. */
export function ipchunOf(year: number, offsetMinutes = DEFAULT_TZ_OFFSET): Ipchun {
  const { at, basis } = jieEntry(year, "ipchun");
  const local = new Date(at.getTime() + offsetMinutes * 60_000);
  return {
    date: { year: local.getUTCFullYear(), month: local.getUTCMonth() + 1, day: local.getUTCDate() },
    hour: local.getUTCHours(),
    minute: local.getUTCMinutes(),
    basis,
  };
}

export function yearTurn(
  year: number,
  calendar: LunarCalendar = "korean",
  offsetMinutes = DEFAULT_TZ_OFFSET,
): YearTurn {
  return {
    year,
    ganji: yearGanji(year),
    previousGanji: yearGanji(year - 1),
    newYear: lunarDayInSolar(year, 1, 1, calendar),
    ipchun: ipchunOf(year, offsetMinutes),
  };
}

/**
 * 입춘 무렵 한국 벽시계가 지금 표준시와 달랐으면 그때 시계로 읽은 시각이다. 같으면 null 이다.
 * 1954년 3월부터 1961년 8월까지 표준시가 30분 늦었다.
 */
export function ipchunOnOldKoreanClock({ date, hour, minute }: Ipchun): ClockTime | null {
  const key = `${date.year}-${pad(date.month)}-${pad(date.day)}`;
  const shift = koreaClockAt(key, `${pad(hour)}:${pad(minute)}`).utcOffsetMinutes - DEFAULT_TZ_OFFSET;
  if (shift === 0) return null;
  const total = hour * 60 + minute + shift;
  if (total < 0 || total >= 1440) throw new RangeError(`${key} 의 옛 시각이 다른 날로 넘어간다`);
  return { hour: Math.floor(total / 60), minute: total % 60 };
}
