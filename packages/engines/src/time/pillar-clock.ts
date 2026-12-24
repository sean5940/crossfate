/**
 * 일주와 시주를 가르는 시계.
 *
 * 고른 도시가 있으면 어느 나라든 그 경도의 평균태양시, 빈 출생지는 한국의 그 시기 표준시다.
 * 해외 도시인데 좌표가 없으면 서머타임만 걷어 낸 표준시다.
 */

import { ALL_CORRECTIONS } from "../corrections";
import type { BirthInput } from "../types";
import { pillarClockWith, type PillarClock } from "./clock";

export { LATE_ZI_HOUR_STEM, PILLAR_CLOCK_MINUTES_PER_DEGREE, type PillarClock } from "./clock";

/** 출생 시각을 모르면 null 이다. */
export function pillarClock(input: BirthInput): PillarClock | null {
  return pillarClockWith(input, ALL_CORRECTIONS);
}
