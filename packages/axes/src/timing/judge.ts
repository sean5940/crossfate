/**
 * 시기 축(E2·E3) 판정. 지표 하나만 받는 순수 함수다. 기준 시각 인자가 없다.
 *
 * E2 는 「언제 피는가」, E3 는 「피는 흐름의 꼴」이다. 식과 상수는 ADR-0026 2.2·2.3 을 따른다.
 */

import type { LifeCycles, LuckDirection, LuckStartBand, TimingIndicators } from "./indicators";
import { LUCK_START_BAND_AGE } from "./indicators";
import { TIMING_AXIS_SPEC } from "./spec";

export type TimingBand = "early" | "mid" | "late";

export interface TimingBasis {
  luckStartBand?: LuckStartBand;
  luckDirection?: LuckDirection;
  goodLuckIndex?: number;
  goodLuckCount?: number;
  lifeCycles: LifeCycles;
}

export interface E2Judgement {
  axis: "E2";
  value: number;
  band: TimingBand;
  score: number;
  basis: TimingBasis;
}

export interface E3Judgement {
  axis: "E3";
  value: number;
  basis: TimingBasis;
}

/** 후보 척도를 시험해 볼 수 있게 상수를 인자로 받는 안쪽 판정이 쓰는 값이다. */
export interface TimingAxisParams {
  scale: number;
  cuts: readonly [number, number];
}

const PEAK_BANDS: readonly TimingBand[] = ["early", "mid", "late"];

const clamp = (value: number, low: number, high: number): number => Math.min(high, Math.max(low, value));

/** 시기 점수. 0 이 가장 이르고 1 이 가장 늦다. */
export function timingScore(indicators: TimingIndicators): number {
  const sNum = indicators.peakCycle / 2;
  const { saju } = indicators;
  if (saju === null) return sNum;

  const sSaju = clamp((LUCK_START_BAND_AGE[saju.luckStartBand] + 10 * saju.goodLuckIndex) / 80, 0, 1);
  return TIMING_AXIS_SPEC.weights.saju * sSaju + TIMING_AXIS_SPEC.weights.numerology * sNum;
}

function basisOf(indicators: TimingIndicators): TimingBasis {
  const { saju, lifeCycles } = indicators;
  if (saju === null) return { lifeCycles };
  return {
    luckStartBand: saju.luckStartBand,
    luckDirection: saju.luckDirection,
    goodLuckIndex: saju.goodLuckIndex,
    goodLuckCount: saju.goodLuckCount,
    lifeCycles,
  };
}

export function judgeE2With(indicators: TimingIndicators, params: TimingAxisParams): E2Judgement {
  const score = timingScore(indicators);
  const [lowCut, highCut] = params.cuts;

  let band: TimingBand;
  if (indicators.saju === null) band = PEAK_BANDS[indicators.peakCycle] ?? "mid";
  else if (score < lowCut) band = "early";
  else if (score >= highCut) band = "late";
  else band = "mid";

  return {
    axis: "E2",
    value: clamp((1 - 2 * score) * 2 * params.scale, -2, 2),
    band,
    score,
    basis: basisOf(indicators),
  };
}

export function judgeE3With(indicators: TimingIndicators, params: TimingAxisParams): E3Judgement {
  const { saju, lifeCycles } = indicators;
  const nNum = clamp(((lifeCycles[2] ?? 0) - (lifeCycles[0] ?? 0)) / 4, -2, 2);

  let raw = nNum;
  if (saju !== null) {
    const dir = saju.luckDirection === "forward" ? 1 : -1;
    const nSaju = clamp(0.5 * dir + 0.5 * (saju.goodLuckCount - 4), -2, 2);
    raw = TIMING_AXIS_SPEC.weights.saju * nSaju + TIMING_AXIS_SPEC.weights.numerology * nNum;
  }

  return { axis: "E3", value: clamp(raw * params.scale, -2, 2), basis: basisOf(indicators) };
}

const SPEC_PARAMS: TimingAxisParams = {
  scale: TIMING_AXIS_SPEC.scale,
  cuts: TIMING_AXIS_SPEC.bandCutsWithGender,
};

export function judgeE2(indicators: TimingIndicators): E2Judgement {
  return judgeE2With(indicators, SPEC_PARAMS);
}

export function judgeE3(indicators: TimingIndicators): E3Judgement {
  return judgeE3With(indicators, SPEC_PARAMS);
}
