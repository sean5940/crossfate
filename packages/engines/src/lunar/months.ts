/**
 * 음력 달의 자리를 짜는 계산.
 *
 * 규칙은 이렇다. 음력 한 달은 삭이 든 날에 시작한다. 동지가 든 달을 열한
 * 번째 달로 삼고, 동지에서 다음 동지 사이에 달이 열셋이면 그 해에 윤달이
 * 있다. 윤달은 중기가 들지 않은 첫 번째 달이다.
 *
 * 삭과 중기는 지구시로 나오므로 ΔT 를 빼 세계시로 바꾼 뒤 날짜를 가른다.
 * 갈래를 받는 함수라 `index.ts` 에서 내보내지 않는다.
 */

import type { Corrections } from "../corrections";
import { julianDayNumber } from "../julian";
import { DEFAULT_TZ_OFFSET } from "../types";
import {
  approximateK,
  deltaTSeconds,
  lunarDayOffsetMinutes,
  newMoonJde,
  newMoonUtMs,
  solarLongitudeTime,
} from "./newMoon";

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

const DAY_MS = 86_400_000;
/** 유닉스 시각 0 의 율리우스일. */
const UNIX_EPOCH_JD = 2_440_587.5;
const J2000_JD = 2_451_545;

/** 삭과 중기가 든 날을 세는 법. */
interface DayCounter {
  newMoonDay(k: number): number;
  termDay(degree: number, guessJd: number): number;
}

/** 율리우스일을 그 표준시 기준 날짜 번호로 내린다. `offset` 은 UTC 기준 분이다. */
function localDay(jd: number, offset: number): number {
  return Math.floor(jd + offset / 1440 + 0.5);
}

/** `offset` 을 받지 않으면 한국 음력의 오프셋 이력으로 날짜를 가른다. */
function dayCounter(offset: number | undefined, corrections: Corrections): DayCounter {
  if (!corrections.has("lunar_ut")) {
    // 고치기 전 계산이다. 지구시를 세계시로 바꾸지 않는다.
    const fixed = offset ?? DEFAULT_TZ_OFFSET;
    return {
      newMoonDay: (k) => localDay(newMoonJde(k), fixed),
      termDay: (degree, guessJd) => localDay(solarLongitudeTime(degree, guessJd), fixed),
    };
  }

  const dayOfUt = (utcMs: number) =>
    localDay(utcMs / DAY_MS + UNIX_EPOCH_JD, offset ?? lunarDayOffsetMinutes(utcMs));
  return {
    newMoonDay: (k) => dayOfUt(newMoonUtMs(k)),
    termDay: (degree, guessJd) => {
      const tt = solarLongitudeTime(degree, guessJd);
      const deltaT = deltaTSeconds(2000 + (tt - J2000_JD) / 365.25);
      return dayOfUt((tt - UNIX_EPOCH_JD) * DAY_MS - deltaT * 1000);
    },
  };
}

/** 어떤 해의 동지가 든 날. 태양 황경이 270도가 되는 순간이다. */
function winterSolsticeJdn(year: number, days: DayCounter): number {
  return days.termDay(270, julianDayNumber(year, 12, 21) - 0.5);
}

/** 삭이 든 날들을 차례로 구한다. 시작과 끝을 모두 넣는다. */
function newMoonsBetween(fromJdn: number, toJdn: number, days: DayCounter): number[] {
  const out: number[] = [];
  let k = approximateK(fromJdn) - 2;

  for (let i = 0; i < 40; i += 1) {
    const day = days.newMoonDay(k);
    if (day > toJdn) break;
    if (day >= fromJdn) out.push(day);
    k += 1;
  }

  return out;
}

/** 그 달에 중기가 들어 있는가. 중기는 태양 황경이 30도 배수가 되는 때다. */
function hasMajorTerm(monthStart: number, nextMonthStart: number, days: DayCounter): boolean {
  // 달 하나가 걸치는 구간에서 30도 배수를 지나는지 본다.
  for (let deg = 0; deg < 360; deg += 30) {
    const t = days.termDay(deg, monthStart + 0.5);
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
function buildMonths(solarYear: number, days: DayCounter): MonthSlot[] {
  // 지난해 동지부터 올해 동지까지가 한 주기다. 앞뒤로 넉넉히 잡는다.
  const prevSolstice = winterSolsticeJdn(solarYear - 1, days);
  const nextSolstice = winterSolsticeJdn(solarYear, days);

  const moons = newMoonsBetween(prevSolstice - 40, nextSolstice + 400, days);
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
    const isLeap = hasLeap && !leapUsed && i > base && !hasMajorTerm(start, next, days);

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

export function solarToLunarWith(
  date: SolarDate,
  offset: number | undefined,
  corrections: Corrections,
): LunarDate {
  const days = dayCounter(offset, corrections);
  const jdn = julianDayNumber(date.year, date.month, date.day);

  // 연말 연초는 앞뒤 해의 자리까지 봐야 한다.
  for (const y of [date.year, date.year + 1]) {
    const slots = buildMonths(y, days);
    // 올해 동지가 든 달부터는 다음 주기다. 이 자리는 다음 주기의 윤달을 모른 채 번호를 매겨서 2033년 윤11월을 12월로 냈다.
    // 그 달부터는 다음 해의 자리로 읽는다.
    const nextCycle = slots.findIndex(({ month, leap }, i) => i > 0 && month === 11 && !leap);
    const end = corrections.has("lunar_year_seam") && nextCycle > 0 ? nextCycle : slots.length - 1;
    for (let i = 0; i < end; i += 1) {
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

export function lunarToSolarWith(
  lunar: LunarDate,
  offset: number | undefined,
  corrections: Corrections,
): SolarDate {
  const days = dayCounter(offset, corrections);
  // 음력 11월과 12월은 양력으로 다음 해에 걸친다.
  const candidates = lunar.month >= 11
    ? [lunar.year + 1, lunar.year]
    : [lunar.year, lunar.year + 1];

  for (const y of candidates) {
    const slots = buildMonths(y, days);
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

export function hasLeapMonthWith(
  lunarYear: number,
  lunarMonth: number,
  offset: number | undefined,
  corrections: Corrections,
): boolean {
  const days = dayCounter(offset, corrections);
  for (const y of [lunarYear, lunarYear + 1]) {
    const slots = buildMonths(y, days);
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
