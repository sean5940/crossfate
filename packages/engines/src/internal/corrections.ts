/**
 * 계산을 고친 갈래를 골라 켜고 끄는 길. 고치기 전후를 견주는 시험과 스크립트만 쓴다.
 * 하위 경로 `@crossfate/engines/internal/corrections` 로만 내보내고 화면 코드는 부르지 않는다.
 *
 * 지금은 어느 갈래도 계산에 들어 있지 않아 무엇을 넘겨도 현재 계산과 같다.
 */

import { computeBirthReadings, type BirthReadings } from "../index";
import { solarToLunar as computeLunar, type LunarDate, type SolarDate } from "../lunar";
import { solarToLunar as solarToLunarByKey } from "../lunar/solar-to-lunar";
import type { DateKey } from "../lunar/types";
import { computePillars, type SajuPillars } from "../pillars";
import type { BirthInput } from "../types";

export type CalcCorrection = "thai_source" | "lunar_ut" | "clock_history" | "longitude" | "late_zi_rule";

export const CALC_CORRECTIONS: readonly CalcCorrection[] = [
  "thai_source",
  "lunar_ut",
  "clock_history",
  "longitude",
  "late_zi_rule",
];

export const ALL_CORRECTIONS: ReadonlySet<CalcCorrection> = new Set(CALC_CORRECTIONS);
export const NO_CORRECTIONS: ReadonlySet<CalcCorrection> = new Set();

export function computeBirthReadingsWith(
  input: BirthInput,
  _corrections: ReadonlySet<CalcCorrection>,
): BirthReadings {
  return computeBirthReadings(input);
}

export function computePillarsWith(input: BirthInput, _corrections: ReadonlySet<CalcCorrection>): SajuPillars {
  return computePillars(input);
}

/** 음력으로 바꿀 수 없는 날짜면 null 이다. */
export function solarToLunarWith(
  date: SolarDate | DateKey,
  _corrections: ReadonlySet<CalcCorrection>,
): LunarDate | null {
  if (typeof date === "string") return solarToLunarByKey(date);
  try {
    return computeLunar(date);
  } catch {
    return null;
  }
}
