/**
 * 계산을 고친 갈래를 골라 유형 키까지 내는 길. 고치기 전후를 견주는 시험과 스크립트만 쓴다.
 * 하위 경로 `@crossfate/axes/internal/corrections` 로만 내보낸다.
 */

import type { BirthInput } from "@crossfate/engines";
import { computeBirthReadingsWith, type CalcCorrection } from "@crossfate/engines/internal/corrections";

import { axesOfReadings, type AxesResult } from "../index";

export function computeAxesWith(input: BirthInput, corrections: ReadonlySet<CalcCorrection>): AxesResult {
  return axesOfReadings(computeBirthReadingsWith(input, corrections));
}
