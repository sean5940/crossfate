/**
 * 저장된 결과의 개인 소축 원값을 `WORK_AXES` 가 묶는 소축 id 마다 모은다 (TASK-22, 행 27).
 *
 * 출처: `crossRead(computeAll(input, 고정 기준 시각))` 가 내는 `verdicts[].axis.id` 와 `verdicts[].average` 다.
 * 값은 -2~+2 실수 원값 그대로이고 자르거나 옮기지 않는다. 0~100 으로 옮기기와 범위 판정은 `subAxisPercent` 한 곳이 한다.
 * 묶인 id 에 판정이 없으면 빈 값이나 부분 값을 내지 않고 `MissingSubAxisError` 를 던진다.
 *
 * `server-only` 를 일부러 import 하지 않는다. 단위 테스트가 모듈 대체 없이 이 함수를 바로 부르게 하려는 것이다.
 * 기준 시각은 `COMPUTE_ALL_REFERENCE_NOW_ISO` 고정이라 현재 시각을 읽지 않는다.
 */

import { crossRead } from "@crossfate/axes";
import { COMPUTE_ALL_REFERENCE_NOW_ISO, computeAll } from "@crossfate/engines";
import type { StoredReading } from "@/lib/db/types";
import { MissingSubAxisError, WORK_AXES } from "@/server/groups/work-axes";
import type { SubAxisValues } from "./person-source";

/** 결과가 없으면 null 이다. */
export function subAxesOfReading(reading: StoredReading | null): SubAxisValues | null {
  if (reading === null) return null;
  const { verdicts } = crossRead(computeAll(reading.input, new Date(COMPUTE_ALL_REFERENCE_NOW_ISO)));
  const values: Record<string, number> = {};
  for (const axis of WORK_AXES) {
    for (const subAxis of axis.subAxes) {
      const verdict = verdicts.find((entry) => entry.axis.id === subAxis);
      if (verdict === undefined) throw new MissingSubAxisError(subAxis);
      values[subAxis] = verdict.average;
    }
  }
  return values;
}
