/**
 * 시기 축 스펙 상수. 밴드 경계와 척도는 2026-11-06 보정 CLI(apps/web/scripts/calibrate-timing.ts)가
 * 604명 합성 표본으로 고른 값이다. 설계 스펙 문서의 표지 블록과 같은 값을 유지한다.
 * 두 값의 정의는 calibration.generated.ts 에 있고 여기서 다시 내보낸다.
 */

import { E2_E3_SCALE, TIMING_BAND_CUTS } from "./calibration.generated";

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

export { E2_E3_SCALE, TIMING_BAND_CUTS };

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
