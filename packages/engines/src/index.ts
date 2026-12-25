/**
 * 네 체계 엔진의 공개 진입점.
 *
 * 이 패키지는 Next도 브라우저도 모른다. 순수 함수만 있으므로 같은 입력이면
 * 언제 어디서 돌려도 같은 결과가 나온다.
 */

export * from "./types";
export * from "./julian";
export * from "./solarTerms";
export * from "./solar-term-table.generated";
export * from "./pillars";
export * from "./lunar";
export * from "./kst";
// calendar/lunar 의 두 변환은 위 "./lunar" 의 변환과 이름이 같아 여기서 내보내지 않는다.
export {
  SUPPORTED_YEAR_RANGE,
  LUNAR_YEAR_TABLE,
  lunarMonthDays,
  type LunarMonthInfo,
} from "./calendar/lunar";
export * from "./calendar/ganji";
export * from "./newyear/tojeong";
export * from "./newyear/tojeong-table";
export * from "./newyear/ddi";
export * from "./birth-cell";
export * from "./time/korea-clock";
export * from "./time/birthplace";
export * from "./time/birth-instant";
export * from "./time/pillar-clock";
export * from "./thai/source-table";

export {
  computeSaju,
  computeSajuBirth,
  type SajuRaw,
  type SajuBirthRaw,
  type StageReading,
  type LifeStage,
} from "./saju/index";
export {
  computeThai,
  thaiDayKeyOf,
  THAI_DAY_START_HOUR,
  type ThaiRaw,
  type TaksaPlacement,
} from "./thai/index";
export { sunLongitude, moonLongitude, ascendant } from "./western/astro";
export { computeWestern, SIGNS, type WesternRaw, type Sign } from "./western/index";
export {
  computeNumerology,
  computeNumerologyBirth,
  lifeCycleNumbers,
  type NumerologyRaw,
  type NumerologyBirthRaw,
  type NumberMeaning,
  type NumberTraits,
} from "./numerology/index";

export { STEMS, BRANCHES, BRANCH_MAIN_STEM, branchTenGod } from "./saju/ganzhi";
export { isStemUnion } from "./saju/stem-union";
export type {
  Element,
  Polarity,
  Pillar,
  Stem,
  Branch,
} from "./saju/ganzhi";
export type { TenGod, TenGodCount, TenGodGroups } from "./saju/tenGods";
export type {
  ThaiDay,
  ThaiDayKey,
  TaksaHouseKey,
  PlanetTraits,
} from "./thai/data";
// 요일 자료는 해설 화면에서 표로 그대로 보여준다.
export { THAI_DAYS, TAKSA_HOUSES, THAI_ZODIAC } from "./thai/data";
export type { ZodiacElement, ZodiacMode } from "./western/index";

import { computeSaju, computeSajuBirth } from "./saju/index";
import { computeThai } from "./thai/index";
import { computeWestern } from "./western/index";
import { computeNumerology, computeNumerologyBirth } from "./numerology/index";
import type { BirthInput } from "./types";
import type { SajuBirthRaw, SajuRaw } from "./saju/index";
import type { ThaiRaw } from "./thai/index";
import type { WesternRaw } from "./western/index";
import type { NumerologyBirthRaw, NumerologyRaw } from "./numerology/index";
import type { SystemReading } from "./types";

/** 네 체계를 한 번에 돌린 결과. 판정 축은 이 묶음을 입력으로 받는다. */
export interface AllReadings {
  saju: SystemReading<SajuRaw>;
  thai: SystemReading<ThaiRaw>;
  western: SystemReading<WesternRaw>;
  numerology: SystemReading<NumerologyRaw>;
}

/**
 * 기준 시각 없이 정해지는 네 체계 값. 세운·지금 지나는 대운·개인년을 뺀 읽기라
 * 이 묶음으로 도는 계산은 시각을 읽지 않는다.
 */
export interface BirthReadings {
  saju: SystemReading<SajuBirthRaw>;
  thai: SystemReading<ThaiRaw>;
  western: SystemReading<WesternRaw>;
  numerology: SystemReading<NumerologyBirthRaw>;
}

export function computeBirthReadings(input: BirthInput): BirthReadings {
  return {
    saju: computeSajuBirth(input),
    thai: computeThai(input),
    western: computeWestern(input),
    numerology: computeNumerologyBirth(input),
  };
}

/** 기준 시각 `now` 는 필수다. 세운·지금 지나는 대운·개인년의 해는 한국 시각 기준 `kstYear(now)` 로 읽는다. */
export function computeAll(input: BirthInput, now: Date): AllReadings {
  return {
    saju: computeSaju(input, now),
    thai: computeThai(input),
    western: computeWestern(input),
    numerology: computeNumerology(input, now),
  };
}
