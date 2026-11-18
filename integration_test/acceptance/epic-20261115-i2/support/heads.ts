/**
 * epic-20261115-i2 인수 시험이 함께 쓰는 상수와 읽기 도움이다(테스트 계획 1절 공통 규칙).
 *
 * - 이 모듈 안에서는 단언하지 않는다. 머리 단언은 각 시험 파일에 둔다(TASK-0d context 4절).
 * - apps/web 모듈은 함수 안에서 동적 import 한다. jsdom 파일이 이 모듈을 가져가도 서버 모듈을 먼저 읽지 않게 하려는 것이다.
 *   워크스페이스 패키지 값은 저장소 안 소스 경로로 읽는다(루트 `node_modules` 에 `@crossfate/*` 가 없다).
 */

import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import type { BirthInput } from "@crossfate/engines";

// jsdom 환경에서는 vite 가 `new URL(<상대 경로>, import.meta.url)` 를 http 주소로 바꿔 fileURLToPath 가 던진다.
// 그래서 이 파일 경로에서 올라가 푼다.
export const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../../..");

export const loadAxes = () => import("../../../../packages/axes/src/index");
export const loadNarrate = () => import("../../../../packages/narrate/src/index");

/** 기준 시각 R0(테스트 계획 1절). 기준 시각을 받는 함수에는 늘 인자로 넘긴다. */
export const R0 = (): Date => new Date("2026-11-17T00:00:00+09:00");

export const LOCALES = ["ko", "en"] as const;

/** 범위 안 판정의 영역(테스트 계획 1절 「대조표와 목록」). */
export const IN_SCOPE_AREAS = ["personality", "wealth", "business"] as const;

/** 출처 줄 Key 다섯(레지스트리 값에서 `uxkey:` 를 뗀 값). TC-001·004 파일 머리에서만 쓴다. */
export const SOURCE_NOTE_KEYS = {
  source_note: "ux.epic_20261115_i2.01.source_note",
  source_judgment: "ux.epic_20261115_i2.01.source_judgment",
  source_title: "ux.epic_20261115_i2.01.source_title",
  source_gist: "ux.epic_20261115_i2.01.source_gist",
  self_interpretation: "ux.epic_20261115_i2.01.self_interpretation",
} as const;

/** 묶음 Key 셋. TC-004 파일 머리에서만 쓴다. */
export const FIXED_JUDGMENT_KEYS = {
  personality_traits: "ux.epic_20261115_i2.01.personality_traits",
  wealth_text: "ux.epic_20261115_i2.01.wealth_text",
  business_text: "ux.epic_20261115_i2.01.business_text",
} as const;

export const AUDIT_SYSTEM_ATTR_VALUE = "data-audit-system";

/** 자체 해석 표기를 찾는 글(UX-epic-20261115-i2-01 3절, 테스트 계획 TC-001). */
export const SELF_INTERPRETATION_MARK = {
  ko: "교차운세 자체 해석",
  en: "Crossfate's own interpretation",
} as const;

/** 대상 판정이 0개라 이 증분에서 서지 않는 AC 의 실패 메시지(하네스 수리 결정 2026-11-18, ADR-0040 N절). */
export const NO_TARGET_JUDGMENT = "대상 판정 0개(ADR-0040 N절) — 이 AC 는 이 증분에서 서지 않는다";

/** TC-007 이 대상 판정 축 반응 항목을 찾지 못했을 때 싣는 메시지(테스트 계획 TC-007 전제). */
export const NO_TARGET_TRAIT_ITEM = "대상 판정 축의 반응 항목이 든 픽스처가 없다(ADR-0040 2.8·N절, hypothesis 3절)";

export interface LegacyJudgmentRow {
  id: string;
  input: BirthInput;
  createdAt: string;
  goldenCaseId: string;
  system: string;
  beforeValue: string;
}

export interface LegacyJudgmentDump {
  baseCommit: string;
  referenceTime: string;
  rows: LegacyJudgmentRow[];
}

/** 픽스처 L 덤프 파일을 읽는다. 경로는 `LEGACY_JUDGMENT_RESULTS_PATH` 다. */
export async function readLegacyJudgmentDump(): Promise<LegacyJudgmentDump> {
  const { LEGACY_JUDGMENT_RESULTS_PATH } = await import("@/test-support/legacy-results");
  return JSON.parse(readFileSync(resolve(REPO_ROOT, LEGACY_JUDGMENT_RESULTS_PATH), "utf8")) as LegacyJudgmentDump;
}

/** 시험 안 임시 디렉터리에 `seedLegacyResults` 가 읽는 꼴의 덤프를 쓴다. */
export function writeLegacyDump(dir: string, rows: readonly { id: string; input: BirthInput }[]): string {
  // 이 모듈을 jsdom 파일도 가져가므로 fs 쓰기는 함수 안에서 Node 내장 모듈로 부른다.
  const fs = process.getBuiltinModule("node:fs");
  const path = process.getBuiltinModule("node:path");
  const file = path.join(dir, `legacy-${rows[0]?.id ?? "none"}-${rows.length}.json`);
  fs.writeFileSync(file, JSON.stringify({ rows: rows.map((row) => ({ ...row, createdAt: "2026-11-16T00:00:00.000Z" })) }));
  return file;
}

type SeedDb = Parameters<typeof import("@/test-support/legacy-results").seedLegacyResults>[0];

/**
 * 출생 입력으로 결과 하나를 시험 D1 에 넣는다. 저장 행은 입력만 담고 열 때마다 지금 규칙으로 다시 계산하므로
 * 지금 코드로 새로 만든 결과와 같은 화면이 나온다(ADR-0016). 부르는 쪽이 `id` 를 겹치지 않게 정한다.
 */
export async function seedNewResult(db: SeedDb, tempDir: string, id: string, input: BirthInput): Promise<string> {
  const { seedLegacyResults } = await import("@/test-support/legacy-results");
  const [row] = await seedLegacyResults(db, writeLegacyDump(tempDir, [{ id, input }]));
  if (row === undefined) throw new Error(`결과 ${id} 를 넣지 못했다`);
  return row.resultId;
}

/**
 * 결과 r 을 시험 D1 에 넣는다(하네스 수리 결정 (4)).
 * L 이 비어 있지 않으면 L 의 첫 결과를 쓴다. L 이 비었으면 `REGRESSION_FIXTURE_INPUTS` 첫 입력으로 지금 코드가 만든 결과 하나를 임시 덤프로 넣는다.
 * 저장소의 L 파일은 바꾸지 않는다.
 * jsdom 파일은 `@/test-support/judgment-regression` 을 읽지 못해(모듈 머리의 `fileURLToPath(new URL(…))` 가 던진다)
 * `regressionFirst` 로 그 첫 입력의 사본을 넘긴다. 사본이 원본과 같은지는 node env 시험이 지킨다.
 */
export async function seedResultR(
  db: SeedDb,
  tempDir: string,
  regressionFirst?: { id: string; input: BirthInput },
): Promise<{ resultId: string; input: BirthInput; from: "L" | "regression-first" }> {
  const { LEGACY_JUDGMENT_RESULTS_PATH, seedLegacyResults } = await import("@/test-support/legacy-results");
  const seeded = await seedLegacyResults(db, LEGACY_JUDGMENT_RESULTS_PATH);
  const first = seeded[0];
  if (first !== undefined) return { ...first, from: "L" };

  const fixture = regressionFirst ?? (await import("@/test-support/judgment-regression")).REGRESSION_FIXTURE_INPUTS[0];
  if (fixture === undefined) throw new Error("REGRESSION_FIXTURE_INPUTS 가 비었다");
  const resultId = await seedNewResult(db, tempDir, `r-${fixture.id}`, fixture.input);
  return { resultId, input: fixture.input, from: "regression-first" };
}
