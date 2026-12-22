/**
 * 시기 축 보정 상수. 손으로 고치지 않는다. apps/web/scripts/regenerate-reading-data.ts 가 쓰는 파일이다.
 * 지금 값은 2026-11-06 보정 CLI(apps/web/scripts/calibrate-timing.ts)가 고른 값을 그대로 옮긴 것이다.
 */

export const TIMING_BAND_CUTS: Readonly<{ withGender: readonly [number, number] }> = {
  withGender: [0.2, 0.356],
};

export const E2_E3_SCALE: number = 0.5;
