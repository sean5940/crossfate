/**
 * 네 체계 엔진의 공개 진입점.
 *
 * 이 패키지는 Next도 브라우저도 모른다. 순수 함수만 있으므로 같은 입력이면
 * 언제 어디서 돌려도 같은 결과가 나온다.
 */

export * from "./types";
export * from "./julian";
export * from "./solarTerms";
export * from "./lunar";
export * from "./kst";

export { computeSaju, type SajuRaw, type StageReading, type LifeStage } from "./saju/index";
export { computeThai, type ThaiRaw, type TaksaPlacement } from "./thai/index";
export { computeWestern, SIGNS, type WesternRaw, type Sign } from "./western/index";
export {
  computeNumerology,
  lifeCycleNumbers,
  type NumerologyRaw,
  type NumberMeaning,
  type NumberTraits,
} from "./numerology/index";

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

import { computeSaju } from "./saju/index";
import { computeThai } from "./thai/index";
import { computeWestern } from "./western/index";
import { computeNumerology } from "./numerology/index";
import type { BirthInput } from "./types";
import type { SajuRaw } from "./saju/index";
import type { ThaiRaw } from "./thai/index";
import type { WesternRaw } from "./western/index";
import type { NumerologyRaw } from "./numerology/index";
import type { SystemReading } from "./types";

/** 네 체계를 한 번에 돌린 결과. 판정 축은 이 묶음을 입력으로 받는다. */
export interface AllReadings {
  saju: SystemReading<SajuRaw>;
  thai: SystemReading<ThaiRaw>;
  western: SystemReading<WesternRaw>;
  numerology: SystemReading<NumerologyRaw>;
}

/**
 * `computeAll` 이 `now` 를 받지 못했을 때 쓰는 기준 시각이다.
 * 기존 luck-deep·match-deep 본문과 6축 점수가 요청 시각에 따라 바뀌지 않게 2026-09-06 에 고정한다.
 */
export const COMPUTE_ALL_REFERENCE_NOW_ISO = "2026-09-06T00:00:00.000Z";

export function computeAll(input: BirthInput, now: Date = new Date(COMPUTE_ALL_REFERENCE_NOW_ISO)): AllReadings {
  return {
    saju: computeSaju(input, now),
    thai: computeThai(input),
    western: computeWestern(input),
    numerology: computeNumerology(input, now),
  };
}
