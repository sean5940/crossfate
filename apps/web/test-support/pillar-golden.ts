// 시험 도움 모듈이라 운영 코드가 import 하지 않는다.
//
// 기둥 골든(코드를 돌리지 않고 절입 시각·60갑자 순환·자시 규칙으로 손으로 계산한 기둥)을 읽는다(ADR-0033 6절).
// 골든은 절기 표를 채운 TASK-1 이 손으로 셈해 썼다.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { computeAll, computeBirthReadings, computeSajuBirth } from "@crossfate/engines";
import type { BirthInput, JieTermId, SajuBirthRaw, SajuPillars } from "@crossfate/engines";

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

function textOf(raw: SajuBirthRaw): SajuPillars {
  const text = (pillar: { stem: string; branch: string }) => `${pillar.stem}${pillar.branch}`;
  return { year: text(raw.year), month: text(raw.month), day: text(raw.day), hour: raw.hour === null ? null : text(raw.hour) };
}

/**
 * 두 판정 경로가 실제로 받는 기둥.
 *
 * - 성격 판정: `computeAxes(input)` 는 `crossRead(computeBirthReadings(input))` 를 읽는다. 그 `saju.raw` 의 기둥이다.
 * - 개인 운세 판정: 올해·이번 주 운세는 `person-source.ts` 의 `toPerson` 이 `computeSajuBirth(input).raw` 의 일간을 읽고
 *   결과 화면의 운세 문장은 `computeAll(input, now)` 의 `saju.raw` 를 읽는다. 둘의 기둥이 다르면 던진다.
 *
 * 세 값 모두 엔진의 `sajuBirthPillars`(`computePillars` 와 같은 자리)에서 온다. 감시 대역은 각 경로가 넘기는 값을 그대로 붙잡는다.
 */
export function pillarsSeenByJudgments(input: BirthInput): Promise<{ personality: SajuPillars; fortune: SajuPillars }> {
  const personality = textOf(computeBirthReadings(input).saju.raw);
  const fortunePerson = textOf(computeSajuBirth(input).raw);
  const fortuneReading = textOf(computeAll(input, FORTUNE_REFERENCE_TIME).saju.raw);
  if (JSON.stringify(fortunePerson) !== JSON.stringify(fortuneReading)) {
    throw new Error(
      `운세 판정 두 경로의 기둥이 다르다: toPerson ${JSON.stringify(fortunePerson)} / computeAll ${JSON.stringify(fortuneReading)}`,
    );
  }
  return Promise.resolve({ personality, fortune: fortunePerson });
}

/** 운세 판정 경로를 부를 때 넘기는 기준 시각(테스트 계획 1절 R0). 기둥은 기준 시각과 상관없다. */
const FORTUNE_REFERENCE_TIME = new Date("2026-11-15T00:00:00+09:00");
