/**
 * 네 체계 엔진의 공개 진입점.
 *
 * 이 패키지는 Next도 브라우저도 모른다. 순수 함수만 있으므로 같은 입력이면
 * 언제 어디서 돌려도 같은 결과가 나온다.
 */

export * from "./types.js";
export * from "./julian.js";

export { computeSaju, type SajuRaw, type StageReading, type LifeStage } from "./saju/index.js";
export { computeThai, type ThaiRaw, type TaksaPlacement } from "./thai/index.js";
export { computeWestern, type WesternRaw, type Sign } from "./western/index.js";
export {
  computeNumerology,
  type NumerologyRaw,
  type NumberMeaning,
  type NumberTraits,
} from "./numerology/index.js";

export type {
  Element,
  Polarity,
  Pillar,
  Stem,
  Branch,
} from "./saju/ganzhi.js";
export type { TenGod, TenGodCount, TenGodGroups } from "./saju/tenGods.js";
export type {
  ThaiDay,
  ThaiDayKey,
  TaksaHouseKey,
  PlanetTraits,
} from "./thai/data.js";
export type { ZodiacElement, ZodiacMode } from "./western/index.js";

import { computeSaju } from "./saju/index.js";
import { computeThai } from "./thai/index.js";
import { computeWestern } from "./western/index.js";
import { computeNumerology } from "./numerology/index.js";
import type { BirthInput } from "./types.js";
import type { SajuRaw } from "./saju/index.js";
import type { ThaiRaw } from "./thai/index.js";
import type { WesternRaw } from "./western/index.js";
import type { NumerologyRaw } from "./numerology/index.js";
import type { SystemReading } from "./types.js";

/** 네 체계를 한 번에 돌린 결과. 판정 축은 이 묶음을 입력으로 받는다. */
export interface AllReadings {
  saju: SystemReading<SajuRaw>;
  thai: SystemReading<ThaiRaw>;
  western: SystemReading<WesternRaw>;
  numerology: SystemReading<NumerologyRaw>;
}

export function computeAll(input: BirthInput, now: Date = new Date()): AllReadings {
  return {
    saju: computeSaju(input, now),
    thai: computeThai(input),
    western: computeWestern(input),
    numerology: computeNumerology(input, now),
  };
}
