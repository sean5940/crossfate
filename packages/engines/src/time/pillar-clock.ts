/**
 * 일주와 시주를 가르는 시계.
 *
 * 한국에서 고른 도시는 그 경도의 평균태양시, 빈 출생지는 그 시기 표준시,
 * 해외 출생지는 입력 시각에서 서머타임만 걷어 낸 표준시다.
 */

import { ALL_CORRECTIONS } from "../corrections";
import type { BirthInput } from "../types";
import { pillarClockWith, type PillarClock } from "./clock";

export { LATE_ZI_HOUR_STEM, PILLAR_CLOCK_MINUTES_PER_DEGREE, type PillarClock } from "./clock";

/** 출생 시각을 모르면 null 이다. */
export function pillarClock(input: BirthInput): PillarClock | null {
  return pillarClockWith(input, ALL_CORRECTIONS);
}
