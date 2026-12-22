/**
 * 시기 축 보정 상수. `node apps/web/scripts/regenerate-reading-data.ts` 가 만든다. 손으로 고치지 않는다.
 * 합성 604명 표본으로 정한 값이다(`apps/web/scripts/calibrate-timing.ts`).
 */

export const TIMING_BAND_CUTS: Readonly<{ withGender: readonly [number, number] }> = {
  withGender: [0.2, 0.356],
};

export const E2_E3_SCALE: number = 0.5;
