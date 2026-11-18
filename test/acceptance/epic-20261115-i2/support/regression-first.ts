import type { BirthInput } from "@crossfate/engines";

/**
 * `REGRESSION_FIXTURE_INPUTS[0]`(`apps/web/test-support/judgment-regression.ts`)의 사본이다.
 * jsdom 에서는 그 모듈이 머리에서 `fileURLToPath(new URL(…, import.meta.url))` 로 던져 읽지 못한다.
 * L 이 비었을 때 위젯 TC 의 결과 r 을 이 입력으로 만든다(하네스 수리 결정 2026-11-18 (4)).
 * 원본과 같은지는 node env 시험(`integration_test/acceptance/epic-20261115-i2/env.test.ts`)이 지킨다.
 */
export const REGRESSION_FIRST_FIXTURE: { id: string; input: BirthInput } = {
  id: "r01",
  input: { date: "1990-05-15", time: "14:30", gender: "male" },
};
