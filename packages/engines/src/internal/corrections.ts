/**
 * 계산을 고친 갈래를 골라 켜고 끄는 길. 고치기 전후를 견주는 시험과 스크립트만 쓴다.
 * 하위 경로 `@crossfate/engines/internal/corrections` 로만 내보내고 화면 코드는 부르지 않는다.
 *
 * `NO_CORRECTIONS` 는 고치기 전 계산과 같고 `ALL_CORRECTIONS` 는 공개 함수와 같다.
 */

import type { Corrections } from "../corrections";
import type { AllReadings, BirthReadings } from "../index";
import { solarToLunarWith as computeLunarWith, type LunarDate, type SolarDate } from "../lunar/months";
import { LUNAR_TABLE_RANGE } from "../lunar/solar-to-lunar";
import type { DateKey } from "../lunar/types";
import { readDate } from "../manse/types";
import { computeNumerology, computeNumerologyBirth } from "../numerology";
import type { SajuPillars } from "../pillars";
import { computeSajuBirthWith, computeSajuWith } from "../saju";
import { sajuBirthPillarsWith } from "../saju/birth-pillars";
import type { Pillar } from "../saju/ganzhi";
import { computeThaiWith } from "../thai";
import type { BirthInput } from "../types";
import { computeWesternWith } from "../western";

export {
  ALL_CORRECTIONS,
  CALC_CORRECTIONS,
  NO_CORRECTIONS,
  type CalcCorrection,
} from "../corrections";

export function computeBirthReadingsWith(input: BirthInput, corrections: Corrections): BirthReadings {
  return {
    saju: computeSajuBirthWith(input, corrections),
    thai: computeThaiWith(input, corrections),
    western: computeWesternWith(input, corrections),
    numerology: computeNumerologyBirth(input),
  };
}

export function computeAllWith(input: BirthInput, now: Date, corrections: Corrections): AllReadings {
  return {
    saju: computeSajuWith(input, now, corrections),
    thai: computeThaiWith(input, corrections),
    western: computeWesternWith(input, corrections),
    numerology: computeNumerology(input, now),
  };
}

const pillarText = ({ stem, branch }: Pillar) => `${stem}${branch}`;

export function computePillarsWith(input: BirthInput, corrections: Corrections): SajuPillars {
  const { year, month, day, hour } = sajuBirthPillarsWith(input, corrections);
  return {
    year: pillarText(year),
    month: pillarText(month),
    day: pillarText(day),
    hour: hour && pillarText(hour),
  };
}

/** 음력으로 바꿀 수 없는 날짜면 null 이다. 날짜 글자는 `LUNAR_TABLE_RANGE` 안만 받는다. */
export function solarToLunarWith(date: SolarDate | DateKey, corrections: Corrections): LunarDate | null {
  let solar: SolarDate;
  if (typeof date === "string") {
    const read = readDate(date);
    if (!read.ok || date < LUNAR_TABLE_RANGE.from || date > LUNAR_TABLE_RANGE.to) return null;
    solar = read.solar;
  } else {
    solar = date;
  }
  try {
    return computeLunarWith(solar, undefined, corrections);
  } catch {
    return null;
  }
}
