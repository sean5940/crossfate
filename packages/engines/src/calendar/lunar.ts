/**
 * 신년운세가 쓰는 음양력 표와 변환(ADR-0072 2절 1).
 *
 * `../lunar` 의 변환은 없는 음력 달에서 던지고, 날 수를 넘긴 날은 검사 없이 다음 날로
 * 넘긴다. 여기 함수는 둘 다 null 을 돌려준다. 이름이 같아 패키지 진입점은 이 파일의 두
 * 변환을 내보내지 않는다. `newyear/` 는 이 경로에서 읽는다.
 */

import { julianDayNumber } from "../julian";
import { jdnToSolar, type LunarDate, type SolarDate } from "../lunar";
import { LUNAR_YEAR_ROWS, type LunarYearRow } from "./lunar-year-table.generated";

export type { LunarDate, SolarDate } from "../lunar";

/** 지원하는 해. 양 끝을 포함한다. */
export const SUPPORTED_YEAR_RANGE: { readonly min: 1940; readonly max: 2030 } = { min: 1940, max: 2030 };

/** 음력 한 달. `start` 는 그달 1일의 양력 날짜다. */
export type LunarMonthInfo = { month: number; leap: boolean; days: 29 | 30; start: SolarDate };

/** 생성 표의 한 줄을 달 목록으로 편다. 달 머리는 설에 앞 달들의 날 수를 더한 날이다. */
function monthsOf([year, seolMonth, seolDay, leapMonth, sizes]: LunarYearRow): LunarMonthInfo[] {
  let start = julianDayNumber(year, seolMonth, seolDay);
  return [...sizes].map((size, index) => {
    // 윤달은 같은 번호 평달 바로 뒤라 그 자리부터 번호가 하나씩 밀린다.
    const afterLeap = leapMonth !== 0 && index >= leapMonth;
    const days = size === "1" ? 30 : 29;
    const info: LunarMonthInfo = {
      month: afterLeap ? index : index + 1,
      leap: leapMonth !== 0 && index === leapMonth,
      days,
      start: jdnToSolar(start),
    };
    start += days;
    return info;
  });
}

/** 음력 해마다 달을 차례로 담는다. 윤달은 같은 번호의 평달 바로 뒤에 온다. */
export const LUNAR_YEAR_TABLE: Readonly<Record<number, readonly LunarMonthInfo[]>> = Object.fromEntries(
  LUNAR_YEAR_ROWS.map((row) => [row[0], monthsOf(row)]),
);

const dayNumber = ({ year, month, day }: SolarDate) => julianDayNumber(year, month, day);

/** 달력에 있는 양력 날짜인가. 지원하는 해인지는 보지 않는다. */
export function isSolarDate({ year, month, day }: SolarDate): boolean {
  if (![year, month, day].every(Number.isInteger)) return false;
  if (month < 1 || month > 12 || day < 1) return false;
  const back = jdnToSolar(julianDayNumber(year, month, day));
  return back.year === year && back.month === month && back.day === day;
}

/** 양력 날짜를 음력으로 바꾼다. 없는 날이거나 음력 해가 지원하는 해 밖이면 null 이다. */
export function solarToLunar(date: SolarDate): LunarDate | null {
  if (!isSolarDate(date)) return null;
  const jdn = dayNumber(date);

  // 설 전이면 음력으로는 전해다.
  for (const year of [date.year, date.year - 1]) {
    for (const { month, leap, days, start } of LUNAR_YEAR_TABLE[year] ?? []) {
      const day = jdn - dayNumber(start) + 1;
      if (day >= 1 && day <= days) return { year, month, day, leap };
    }
  }
  return null;
}

function findMonth(year: number, month: number, leap: boolean): LunarMonthInfo | undefined {
  return LUNAR_YEAR_TABLE[year]?.find((info) => info.month === month && info.leap === leap);
}

/** 음력 날짜를 양력으로 바꾼다. 없는 날이거나 지원하는 해 밖이면 null 이다. */
export function lunarToSolar({ year, month, day, leap }: LunarDate): SolarDate | null {
  const info = findMonth(year, month, leap);
  if (info === undefined || !Number.isInteger(day) || day < 1 || day > info.days) return null;
  return jdnToSolar(dayNumber(info.start) + day - 1);
}

/** 음력 달의 날 수. 그해에 없는 달이거나 지원하는 해 밖이면 null 이다. */
export function lunarMonthDays(year: number, month: number, leap: boolean): 29 | 30 | null {
  return findMonth(year, month, leap)?.days ?? null;
}
