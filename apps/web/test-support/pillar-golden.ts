// 시험 도움 모듈이라 운영 코드가 import 하지 않는다.
//
// 기둥 골든(코드를 돌리지 않고 절입 시각·60갑자 순환·자시 규칙으로 손으로 계산한 기둥)을 읽는다(ADR-0033 6절).
// 골든은 절기 표를 채우는 TASK-1 이 쓴다. 지금은 빈 배열이다.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { computePillars } from "@crossfate/engines";
import type { BirthInput, JieTermId, SajuPillars } from "@crossfate/engines";

/** 기둥 골든 경로. 저장소 뿌리 기준이다. */
export const PILLAR_GOLDEN_PATH: string = "apps/web/test-support/__fixtures__/pillar-golden.json";

const REPO_ROOT = fileURLToPath(new URL("../../..", import.meta.url));

export type PillarGoldenKind = "jie_minus_1m" | "jie_plus_1m" | "new_year_minus" | "new_year_plus" | "zi_hour";

export interface PillarGoldenCase {
  id: string;
  kind: PillarGoldenKind;
  input: BirthInput;
  /** `jie_*` 일 때 그 절과 표 시각이다. */
  term: JieTermId | null;
  entryKst: string | null;
  expected: SajuPillars;
  /** 코드를 돌리지 않고 표 시각·60갑자 순환·자시 규칙으로 낸 셈 과정. */
  handComputation: string;
}

export function readPillarGolden(): Promise<readonly PillarGoldenCase[]> {
  const text = readFileSync(resolve(REPO_ROOT, PILLAR_GOLDEN_PATH), "utf8");
  return Promise.resolve(JSON.parse(text) as PillarGoldenCase[]);
}

/**
 * 스텁이다. 판정이 실제로 받은 기둥을 감시 대역으로 읽는 일은 `computePillars` 를 판정 경로에 잇는 TASK-1 이 채운다.
 * 지금은 스텁 `computePillars` 의 빈 기둥을 두 경로 모두에 낸다.
 */
export function pillarsSeenByJudgments(input: BirthInput): Promise<{ personality: SajuPillars; fortune: SajuPillars }> {
  return Promise.resolve({ personality: computePillars(input), fortune: computePillars(input) });
}
