/**
 * 시기 축(E2·E3)이 읽는 지표. 기준 시각을 읽지 않는 순수 함수만 둔다.
 *
 * 구현 전 스텁이다. 몸체는 시기 축 구현 task 가 채운다.
 */

import type { BirthInput } from "@crossfate/engines";

export type LuckStartBand = "early" | "mid" | "late";
export type LuckDirection = "forward" | "backward";

export const LUCK_START_BAND_AGE: Readonly<Record<LuckStartBand, number>> = {
  early: 2,
  mid: 5,
  late: 8,
};

export const LUCK_PILLAR_COUNT = 8;

export function luckStartBandOf(_luckStartAge: number): LuckStartBand {
  return "early";
}

export interface SajuTimingIndicators {
  luckStartAge: number;
  luckStartBand: LuckStartBand;
  luckDirection: LuckDirection;
  pillarScores: readonly number[];
  goodLuckIndex: number;
  goodLuckCount: number;
}

export type LifeCycles = readonly [number, number, number];

export interface TimingIndicators {
  saju: SajuTimingIndicators | null;
  lifeCycles: LifeCycles;
  peakCycle: 0 | 1 | 2;
}

export function lifeCyclesOf(_birthDate: string): LifeCycles {
  return [0, 0, 0];
}

export function computeTimingIndicators(_input: BirthInput): TimingIndicators {
  return { saju: null, lifeCycles: [0, 0, 0], peakCycle: 0 };
}
