/**
 * epic-20261115 인수 시험이 함께 쓰는 상수와 파일 머리 단언이다(테스트 계획 1절 공통 규칙).
 *
 * - 머리 단언은 그 파일의 TC 를 가진 task 와 TASK-0a 가 채운 값만 견준다(`plan-qa-07`).
 *   대조표 상수 일치·기둥 행 하나·`fixedJudgmentUxKey` 셋·L 꼴만 둔다. 어느 파일에 무엇을 두는지는 TASK-0d context 3절 표를 따른다.
 * - 목록이 비어 TC 를 세울 수 없을 때는 건너뛰지 않고 실패하며 메시지에 그 사실을 싣는다(테스트 계획 1절 「실패 메시지」).
 * - apps/web 모듈은 함수 안에서 동적 import 한다. jsdom 파일이 이 모듈을 가져가도 서버 모듈을 먼저 읽지 않게 하려는 것이다.
 *   워크스페이스 패키지 값은 저장소 안 소스 경로로 읽는다(루트 `node_modules` 에 `@crossfate/*` 가 없다).
 */

import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { expect } from "vitest";

import type { BirthInput } from "@crossfate/engines";

// jsdom 환경에서는 vite 가 `new URL(<상대 경로>, import.meta.url)` 를 http 주소로 바꿔 fileURLToPath 가 던진다(epic-20261104 jsdom-sqlite.ts 머리 주석).
// 그래서 이 파일 경로에서 올라가 푼다.
export const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../../..");

export const loadEngines = () => import("../../../../packages/engines/src/index");
export const loadAxes = () => import("../../../../packages/axes/src/index");
export const loadNarrate = () => import("../../../../packages/narrate/src/index");

/** 기준 시각 R0(테스트 계획 1절). 기준 시각을 받는 함수에는 늘 인자로 넘긴다. */
export const R0 = (): Date => new Date("2026-11-15T00:00:00+09:00");

export const LOCALES = ["ko", "en"] as const;

/** 이 에픽 Key 셋이다(레지스트리 값에서 `uxkey:` 를 뗀 값). */
export const FIXED_JUDGMENT_KEYS = {
  personality_traits: "ux.epic_20261115.01.personality_traits",
  wealth_text: "ux.epic_20261115.01.wealth_text",
  business_text: "ux.epic_20261115.01.business_text",
} as const;

/** 고친 판정이 0개여서 대조할 행이 없을 때 싣는 실패 메시지다(수리 세션 결정 2026-11-16 00:25 (2)). */
export const NO_VERIFIABLE_ROWS = "근거 보기에 규칙 출처가 없어 대조할 판정이 0개다. 다음 증분";

/**
 * 대조표 상수 일치와 기둥 행 하나를 단언한다.
 * `FIXED_SYSTEMS` 가 `fixedSystems(JUDGMENT_AUDIT)` 와 같고 `DEPENDENT_SYSTEMS` 가 `dependentSystems(JUDGMENT_AUDIT)` 와 같다.
 * 기둥 행(`area === 'pillars'`)은 많아야 하나이고 그 `system` 이 `'pillars'` 다.
 */
export async function assertAuditHead(): Promise<void> {
  const { JUDGMENT_AUDIT, fixedSystems, dependentSystems } = await loadNarrate();
  const { FIXED_SYSTEMS, DEPENDENT_SYSTEMS } = await import("@/server/result-view/fixed-judgments");

  expect([...FIXED_SYSTEMS], "머리: FIXED_SYSTEMS 가 fixedSystems(JUDGMENT_AUDIT) 와 같다").toEqual([...fixedSystems(JUDGMENT_AUDIT)]);
  expect([...DEPENDENT_SYSTEMS], "머리: DEPENDENT_SYSTEMS 가 dependentSystems(JUDGMENT_AUDIT) 와 같다").toEqual([
    ...dependentSystems(JUDGMENT_AUDIT),
  ]);
  const pillarRows = JUDGMENT_AUDIT.filter((row) => row.area === "pillars");
  expect(pillarRows.length, "머리: 기둥 행 수").toBeLessThanOrEqual(1);
  expect(
    pillarRows.map((row) => row.system),
    "머리: 기둥 행의 system",
  ).toEqual(pillarRows.length === 0 ? [] : ["pillars"]);
}

/** `fixedJudgmentUxKey` 셋이 레지스트리 값과 같은 문자열을 낸다. TC-004 파일에만 둔다(테스트 계획 1절 「Key」). */
export async function assertUxKeyHead(): Promise<void> {
  const { fixedJudgmentUxKey } = await import("@/components/result-layout/ux-key");
  for (const [element, key] of Object.entries(FIXED_JUDGMENT_KEYS)) {
    expect(fixedJudgmentUxKey(element as keyof typeof FIXED_JUDGMENT_KEYS), `머리: fixedJudgmentUxKey('${element}')`).toBe(key);
  }
}

/** 고친 판정 행이다. 기둥 행은 문장 출처가 아니라 뺀다(테스트 계획 1절 「기둥 행과 고친 판정」). */
export async function fixedJudgmentSystems(): Promise<readonly string[]> {
  const { FIXED_SYSTEMS } = await import("@/server/result-view/fixed-judgments");
  return FIXED_SYSTEMS.filter((system) => system !== "pillars");
}

export interface LegacyJudgmentRow {
  id: string;
  input: BirthInput;
  createdAt: string;
  goldenCaseId: string;
  system: string;
  beforeValue: string;
}

export interface LegacyJudgmentDump {
  source_commit: string;
  extracted_by: string;
  rows: LegacyJudgmentRow[];
}

/** 픽스처 L 덤프 파일을 읽는다. 경로는 `LEGACY_JUDGMENT_RESULTS_PATH` 다. */
export async function readLegacyJudgmentDump(): Promise<LegacyJudgmentDump> {
  const { LEGACY_JUDGMENT_RESULTS_PATH } = await import("@/test-support/legacy-results");
  return JSON.parse(readFileSync(resolve(REPO_ROOT, LEGACY_JUDGMENT_RESULTS_PATH), "utf8")) as LegacyJudgmentDump;
}

/**
 * 픽스처 L 의 꼴을 단언한다. L 이 비어 있지 않고 행마다 `system` 이 고친 판정 행 안이다.
 * 행마다 `beforeValue` 는 그 `goldenCaseId` 케이스의 `expectedValue` 와 다르다.
 */
export async function assertLegacyHead(): Promise<LegacyJudgmentDump> {
  const dump = await readLegacyJudgmentDump();
  const systems = await fixedJudgmentSystems();
  const { readJudgmentGolden } = await import("@/test-support/judgment-golden");
  const golden = await readJudgmentGolden();

  expect(dump.source_commit.startsWith("bf5ee444"), "머리: L 의 source_commit 이 bf5ee444 로 시작한다").toBe(true);
  expect(
    dump.rows.length,
    `머리: L 이 비어 있지 않다(고친 판정 행 ${JSON.stringify(systems)}). ${NO_VERIFIABLE_ROWS}`,
  ).toBeGreaterThan(0);
  const outside = dump.rows.filter((row) => !systems.includes(row.system)).map((row) => `${row.id}:${row.system}`);
  expect(outside, "머리: system 이 고친 판정 행 밖인 L 행").toEqual([]);
  const missingCase = dump.rows.filter((row) => !golden.some((c) => c.id === row.goldenCaseId)).map((row) => row.id);
  expect(missingCase, "머리: goldenCaseId 가 판정 골든에 없는 L 행").toEqual([]);
  const sameAsGolden = dump.rows
    .filter((row) => golden.find((c) => c.id === row.goldenCaseId)?.expectedValue === row.beforeValue)
    .map((row) => row.id);
  expect(sameAsGolden, "머리: beforeValue 가 골든 expectedValue 와 같은 L 행").toEqual([]);
  return dump;
}

/** 시험 안 임시 디렉터리에 `seedLegacyResults` 가 읽는 꼴의 덤프를 쓴다. */
export function writeLegacyDump(dir: string, rows: readonly { id: string; input: BirthInput }[]): string {
  // 이 모듈을 jsdom 파일도 가져가므로 fs 쓰기는 함수 안에서 Node 내장 모듈로 부른다.
  const fs = process.getBuiltinModule("node:fs");
  const path = process.getBuiltinModule("node:path");
  const file = path.join(dir, `legacy-${rows[0]?.id ?? "none"}.json`);
  fs.writeFileSync(file, JSON.stringify({ rows: rows.map((row) => ({ ...row, createdAt: "2026-11-14T00:00:00.000Z" })) }));
  return file;
}

/**
 * 결과 r 을 시험 D1 에 넣는다(수리 세션 결정 (5)).
 * L 이 비어 있지 않으면 L 의 첫 결과를 쓴다. L 이 비었으면 `REGRESSION_FIXTURE_INPUTS` 첫 입력으로 지금 코드가 만든 결과 하나를 임시 덤프로 넣는다.
 * 저장소의 L 파일은 바꾸지 않는다.
 */
export async function seedResultR(
  db: Parameters<typeof import("@/test-support/legacy-results").seedLegacyResults>[0],
  tempDir: string,
): Promise<{ resultId: string; input: BirthInput; from: "L" | "regression-first" }> {
  const { LEGACY_JUDGMENT_RESULTS_PATH, seedLegacyResults } = await import("@/test-support/legacy-results");
  const seeded = await seedLegacyResults(db, LEGACY_JUDGMENT_RESULTS_PATH);
  const first = seeded[0];
  if (first !== undefined) return { ...first, from: "L" };

  const { REGRESSION_FIXTURE_INPUTS } = await import("@/test-support/judgment-regression");
  const fixture = REGRESSION_FIXTURE_INPUTS[0];
  if (fixture === undefined) throw new Error("REGRESSION_FIXTURE_INPUTS 가 비었다");
  const path = writeLegacyDump(tempDir, [{ id: `r-${fixture.id}`, input: fixture.input }]);
  const [row] = await seedLegacyResults(db, path);
  if (row === undefined) throw new Error("임시 덤프로 결과 r 을 넣지 못했다");
  return { ...row, from: "regression-first" };
}
