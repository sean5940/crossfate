/**
 * 음력과 양력 변환.
 *
 * 표를 내장하는 대신 계산으로 구한다. 표는 다루는 해가 정해져 있고 옮겨
 * 적다 틀리면 찾기 어렵다. 계산은 규칙을 그대로 담아서 검산할 수 있다.
 *
 * 규칙은 이렇다. 음력 한 달은 삭이 든 날에 시작한다. 동지가 든 달을 열한
 * 번째 달로 삼고, 동지에서 다음 동지 사이에 달이 열셋이면 그 해에 윤달이
 * 있다. 윤달은 중기가 들지 않은 첫 번째 달이다.
 *
 * 날짜는 달력을 쓰는 나라의 표준시로 가른다. 같은 삭이라도 어느 시간대에서
 * 보느냐에 따라 날짜가 하루 달라져서, 한국·중국·베트남 음력은 해에 따라 설날이
 * 하루 어긋난다. 기준을 받지 않으면 한국 표준시로 가른다.
 */

import { julianDayNumber } from "../julian";
import { DEFAULT_TZ_OFFSET } from "../types";
import { approximateK, newMoonJde, solarLongitudeTime } from "./newMoon";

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

export interface LunarDate {
  year: number;
  month: number;
  day: number;
  /** 윤달인가. */
  leap: boolean;
}

export interface SolarDate {
  year: number;
  month: number;
  day: number;
}

/** 율리우스일을 그 표준시 기준 자정으로 내린다. `offset` 은 UTC 기준 분이다. */
function toLocalMidnight(jde: number, offset: number): number {
  return Math.floor(jde + offset / 1440 + 0.5);
}

/** 어떤 해의 동지가 든 날. 태양 황경이 270도가 되는 순간이다. */
function winterSolsticeJdn(year: number, offset: number): number {
  const guess = julianDayNumber(year, 12, 21);
  return toLocalMidnight(solarLongitudeTime(270, guess - 0.5), offset);
}

/** 삭이 든 날들을 차례로 구한다. 시작과 끝을 모두 넣는다. */
function newMoonsBetween(fromJdn: number, toJdn: number, offset: number): number[] {
  const out: number[] = [];
  let k = approximateK(fromJdn) - 2;

  for (let i = 0; i < 40; i += 1) {
    const day = toLocalMidnight(newMoonJde(k), offset);
    if (day > toJdn) break;
    if (day >= fromJdn) out.push(day);
    k += 1;
  }

  return out;
}

/** 그 달에 중기가 들어 있는가. 중기는 태양 황경이 30도 배수가 되는 때다. */
function hasMajorTerm(monthStart: number, nextMonthStart: number, offset: number): boolean {
  // 달 하나가 걸치는 구간에서 30도 배수를 지나는지 본다.
  for (let deg = 0; deg < 360; deg += 30) {
    const t = toLocalMidnight(solarLongitudeTime(deg, monthStart + 0.5), offset);
    if (t >= monthStart && t < nextMonthStart) return true;
  }
  return false;
}

interface MonthSlot {
  start: number;
  month: number;
  leap: boolean;
}

/**
 * 어떤 해를 품는 음력 달들의 자리를 짠다.
 *
 * 앞선 동지가 든 달이 열한 번째 달이고 거기서부터 세어 나간다.
 */
function buildMonths(solarYear: number, offset: number): MonthSlot[] {
  // 지난해 동지부터 올해 동지까지가 한 주기다. 앞뒤로 넉넉히 잡는다.
  const prevSolstice = winterSolsticeJdn(solarYear - 1, offset);
  const nextSolstice = winterSolsticeJdn(solarYear, offset);

  const moons = newMoonsBetween(prevSolstice - 40, nextSolstice + 400, offset);
  if (moons.length === 0) return [];

  // 동지가 든 달을 찾는다. 그 달이 열한 번째 달이다.
  let base = 0;
  for (let i = 0; i < moons.length - 1; i += 1) {
    if (moons[i]! <= prevSolstice && prevSolstice < moons[i + 1]!) {
      base = i;
      break;
    }
  }

  // 동지에서 다음 동지 사이에 달이 몇 개인지로 윤달 유무를 가른다.
  let nextBase = base;
  for (let i = base; i < moons.length - 1; i += 1) {
    if (moons[i]! <= nextSolstice && nextSolstice < moons[i + 1]!) {
      nextBase = i;
      break;
    }
  }
  const hasLeap = nextBase - base === 13;

  const slots: MonthSlot[] = [];
  let monthNo = 11;
  let leapUsed = false;

  for (let i = base; i < moons.length - 1; i += 1) {
    const start = moons[i]!;
    const next = moons[i + 1]!;

    // 윤달은 중기가 들지 않은 첫 달이다. 열한 번째 달 자체는 건너뛴다.
    const isLeap =
      hasLeap && !leapUsed && i > base && !hasMajorTerm(start, next, offset);

    if (isLeap) {
      leapUsed = true;
      // 윤달은 앞 달의 번호를 그대로 쓴다.
      slots.push({ start, month: slots.at(-1)?.month ?? monthNo, leap: true });
      continue;
    }

    slots.push({ start, month: monthNo, leap: false });
    monthNo = monthNo === 12 ? 1 : monthNo + 1;
  }

  return slots;
}

/** 음력 달의 해를 정한다. 11월과 12월은 다음 해에 속한 것으로 센다. */
function lunarYearOf(slot: MonthSlot, solarYear: number, slotIndex: number): number {
  // 자리는 지난해 동지가 든 열한 번째 달에서 시작한다.
  return slot.month >= 11 && slotIndex < 3 ? solarYear - 1 : solarYear;
}

/**
 * 양력을 음력으로 바꾼다.
 *
 * `offset` 은 그 음력을 쓰는 나라의 표준시(UTC 기준 분)다. 한국은 540, 중국은
 * 480 이다.
 */
export function solarToLunar(date: SolarDate, offset = DEFAULT_TZ_OFFSET): LunarDate {
  const jdn = julianDayNumber(date.year, date.month, date.day);

  // 연말 연초는 앞뒤 해의 자리까지 봐야 한다.
  for (const y of [date.year, date.year + 1]) {
    const slots = buildMonths(y, offset);
    for (let i = 0; i < slots.length - 1; i += 1) {
      const slot = slots[i]!;
      const next = slots[i + 1]!;
      if (jdn >= slot.start && jdn < next.start) {
        return {
          year: lunarYearOf(slot, y, i),
          month: slot.month,
          day: jdn - slot.start + 1,
          leap: slot.leap,
        };
      }
    }
  }

  // 여기 오면 계산 범위를 벗어난 것이다.
  throw new Error(`음력으로 바꿀 수 없는 날짜입니다: ${date.year}-${date.month}-${date.day}`);
}

/** 음력을 양력으로 바꾼다. `offset` 은 `solarToLunar` 와 같다. */
export function lunarToSolar(lunar: LunarDate, offset = DEFAULT_TZ_OFFSET): SolarDate {
  // 음력 11월과 12월은 양력으로 다음 해에 걸친다.
  const candidates = lunar.month >= 11
    ? [lunar.year + 1, lunar.year]
    : [lunar.year, lunar.year + 1];

  for (const y of candidates) {
    const slots = buildMonths(y, offset);
    for (let i = 0; i < slots.length; i += 1) {
      const slot = slots[i]!;
      if (slot.month !== lunar.month || slot.leap !== lunar.leap) continue;
      if (lunarYearOf(slot, y, i) !== lunar.year) continue;

      const jdn = slot.start + lunar.day - 1;
      return jdnToSolar(jdn);
    }
  }

  throw new Error(
    `${lunar.year}년 ${lunar.leap ? "윤" : ""}${lunar.month}월 ${lunar.day}일은 음력에 없는 날짜입니다.`,
  );
}

/** 율리우스일을 그레고리력 날짜로 되돌린다. */
export function jdnToSolar(jdn: number): SolarDate {
  const a = jdn + 32044;
  const b = Math.floor((4 * a + 3) / 146097);
  const c = a - Math.floor((146097 * b) / 4);
  const d = Math.floor((4 * c + 3) / 1461);
  const e = c - Math.floor((1461 * d) / 4);
  const m = Math.floor((5 * e + 2) / 153);

  return {
    year: 100 * b + d - 4800 + Math.floor(m / 10),
    month: m + 3 - 12 * Math.floor(m / 10),
    day: e - Math.floor((153 * m + 2) / 5) + 1,
  };
}

/** 그 음력 달에 윤달이 있는지 알려준다. 입력 화면에서 쓴다. */
export function hasLeapMonth(
  lunarYear: number,
  lunarMonth: number,
  offset = DEFAULT_TZ_OFFSET,
): boolean {
  for (const y of [lunarYear, lunarYear + 1]) {
    const slots = buildMonths(y, offset);
    for (let i = 0; i < slots.length; i += 1) {
      const slot = slots[i]!;
      if (
        slot.leap &&
        slot.month === lunarMonth &&
        lunarYearOf(slot, y, i) === lunarYear
      ) {
        return true;
      }
    }
  }
  return false;
}

export * from "./newMoon";
