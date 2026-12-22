/**
 * 음력과 양력 변환.
 *
 * 표를 내장하는 대신 계산으로 구한다. 표는 다루는 해가 정해져 있고 옮겨
 * 적다 틀리면 찾기 어렵다. 계산은 규칙을 그대로 담아서 검산할 수 있다.
 * 달을 짜는 규칙은 `months.ts` 에 있다.
 *
 * 날짜는 달력을 쓰는 나라의 표준시로 가른다. 같은 삭이라도 어느 시간대에서
 * 보느냐에 따라 날짜가 하루 달라져서, 한국·중국·베트남 음력은 해에 따라 설날이
 * 하루 어긋난다. 기준을 받지 않으면 한국 음력의 오프셋 이력
 * (`LUNAR_DAY_OFFSET_HISTORY`)으로 가른다.
 */

import { ALL_CORRECTIONS } from "../corrections";
import { DEFAULT_TZ_OFFSET } from "../types";
import {
  hasLeapMonthWith,
  lunarToSolarWith,
  solarToLunarWith,
  type LunarDate,
  type SolarDate,
} from "./months";

export { jdnToSolar, type LunarDate, type SolarDate } from "./months";

/** 음력 달력. 나라마다 날짜를 가르는 표준시가 달라서 따로 센다. */
export type LunarCalendar = "korean" | "chinese" | "vietnamese";

/**
 * 그 달력이 날짜를 가르는 표준시(UTC 기준 분).
 *
 * 베트남은 1968년부터 UTC+7 로 음력을 짰고 그 전에는 중국과 같은 UTC+8 이었다.
 * 한국은 지금까지 쓰던 대로 UTC+9 로 둔다.
 */
export function lunarCalendarOffset(calendar: LunarCalendar, year: number): number {
  if (calendar === "chinese") return 480;
  if (calendar === "vietnamese") return year >= 1968 ? 420 : 480;
  return DEFAULT_TZ_OFFSET;
}

/**
 * 양력을 음력으로 바꾼다.
 *
 * `offset` 은 그 음력을 쓰는 나라의 표준시(UTC 기준 분)다. 중국은 480 이다.
 * 주지 않으면 한국 음력이다.
 */
export function solarToLunar(date: SolarDate, offset?: number): LunarDate {
  return solarToLunarWith(date, offset, ALL_CORRECTIONS);
}

/** 음력을 양력으로 바꾼다. `offset` 은 `solarToLunar` 와 같다. */
export function lunarToSolar(lunar: LunarDate, offset?: number): SolarDate {
  return lunarToSolarWith(lunar, offset, ALL_CORRECTIONS);
}

/** 그 음력 달에 윤달이 있는지 알려준다. 입력 화면에서 쓴다. */
export function hasLeapMonth(lunarYear: number, lunarMonth: number, offset?: number): boolean {
  return hasLeapMonthWith(lunarYear, lunarMonth, offset, ALL_CORRECTIONS);
}

export * from "./newMoon";
