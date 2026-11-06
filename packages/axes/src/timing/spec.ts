/**
 * 시기 축 스펙 상수. 밴드 경계와 척도는 2026-11-06 보정 CLI(apps/web/scripts/calibrate-timing.ts)가
 * 604명 합성 표본으로 고른 값이다. 설계 스펙 문서의 표지 블록과 같은 값을 유지한다.
 */

export interface TimingAxisSpec {
  inputs: {
    withGender: readonly ["luckStartBand", "luckDirection", "goodLuckIndex", "goodLuckCount", "lifeCycles"];
    withoutGender: readonly ["lifeCycles"];
  };
  luckStartBandAges: { early: readonly [0, 3]; mid: readonly [4, 6]; late: readonly [7, null] };
  bandCutsWithGender: readonly [number, number];
  bandWithoutGender: "peakCycle";
  scale: number;
  weights: { saju: 0.75; numerology: 0.25 };
}

export const TIMING_BAND_CUTS: Readonly<{ withGender: readonly [number, number] }> = {
  withGender: [0.2, 0.356],
};

export const E2_E3_SCALE: number = 0.5;

export const TIMING_AXIS_SPEC: TimingAxisSpec = {
  inputs: {
    withGender: ["luckStartBand", "luckDirection", "goodLuckIndex", "goodLuckCount", "lifeCycles"],
    withoutGender: ["lifeCycles"],
  },
  luckStartBandAges: { early: [0, 3], mid: [4, 6], late: [7, null] },
  bandCutsWithGender: TIMING_BAND_CUTS.withGender,
  bandWithoutGender: "peakCycle",
  scale: E2_E3_SCALE,
  weights: { saju: 0.75, numerology: 0.25 },
};
