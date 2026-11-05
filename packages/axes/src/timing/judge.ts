/**
 * 시기 축(E2·E3) 판정. 구현 전 스텁이다.
 */

import type { LifeCycles, LuckDirection, LuckStartBand, TimingIndicators } from "./indicators";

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

export function timingScore(_indicators: TimingIndicators): number {
  return 0;
}

export function judgeE2(_indicators: TimingIndicators): E2Judgement {
  return { axis: "E2", value: 0, band: "early", score: 0, basis: { lifeCycles: [0, 0, 0] } };
}

export function judgeE3(_indicators: TimingIndicators): E3Judgement {
  return { axis: "E3", value: 0, basis: { lifeCycles: [0, 0, 0] } };
}
