/**
 * TASK-0b 시험 파일이 머리에서 부르는 공통 단언이다 (테스트 계획 1절 「공통 규칙」).
 *
 * - 머리 단언은 `beforeAll` 이 아니라 `once` 로 감싼 약속 하나를 `beforeEach` 에서 부른다.
 *   `beforeAll` 이 던지면 vitest 는 그 파일의 시험을 실패가 아니라 건너뜀(skip)으로 바꾼다.
 *   `beforeEach` 로 부르면 머리가 어긋난 파일의 시험 하나하나가 AssertionError 로 실패한다.
 * - `once` 는 같은 약속을 돌려준다. 시험마다 다시 계산하지 않고 실패도 같은 오류로 되풀이된다.
 * - 문구 단언(`TIMING_SENTENCES`·`getTimingMessages`)과 GA4 머리 단언은 이 모듈에 두지 않는다.
 *   그 값을 채우는 task 보다 앞선 task 의 시험이 거기에 묶여 끝까지 빨갛게 남기 때문이다.
 */

import { expect } from "vitest";

/** 골든 파일을 뽑은 기준 커밋이다. epic root 가 main 에서 갈라진 커밋이고 시험은 git 을 부르지 않는다. */
export const GOLDEN_SOURCE_COMMIT = "7734b7f6a19685e34d3bdad4f0d56bcdd0e89255";

/** 같은 약속을 한 번만 만든다. 던졌다면 그 오류가 부를 때마다 되풀이된다. */
export function once(run: () => Promise<void> | void): () => Promise<void> {
  let promise: Promise<void> | null = null;
  return () => {
    promise ??= Promise.resolve().then(run);
    return promise;
  };
}

/** 기준 시각 셋이 한국 시각 2026-09-06·2027-01-01·2031-01-01 0시를 가리키는지 본다. */
export async function assertBoundaryReferenceTimes(): Promise<void> {
  const { BOUNDARY_REFERENCE_TIMES } = await import("@/test-support/timing-sample");

  expect(BOUNDARY_REFERENCE_TIMES.map((at) => at.toISOString())).toEqual([
    "2026-09-05T15:00:00.000Z",
    "2026-12-31T15:00:00.000Z",
    "2030-12-31T15:00:00.000Z",
  ]);
}

/** 골든 파일 머리의 기준 커밋과 뽑은 명령 칸을 본다. */
export function assertGoldenHead(name: string, golden: { source_commit: string; extracted_by: string }): void {
  expect(golden.source_commit, `${name} 의 source_commit`).toBe(GOLDEN_SOURCE_COMMIT);
  expect(golden.extracted_by, `${name} 의 extracted_by`).not.toBe("");
}
