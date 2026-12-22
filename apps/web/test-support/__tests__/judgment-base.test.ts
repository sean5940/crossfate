// @vitest-environment node
/**
 * 바꾸기 전 기준 파일 넷과 그것을 읽는 도움 함수를 지킨다(ADR-0040 2.5·6절, TASK-0a V4).
 * 기준 파일은 `dump-judgment-base` 스크립트가 epic root 커밋의 판정 코드로 뽑아 커밋한 것이다.
 * 대체한 것은 server-only·요청 범위(next/headers·next/navigation)·결과 저장소(@/lib/db)다(source-note-screen 이 결과 화면 모듈을 가져온다).
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { JUDGMENT_AUDIT } from "@crossfate/narrate";
import { describe, expect, it, vi } from "vitest";

import { READING_REGEN_GOLDEN_BASE } from "@/scripts/regenerate-reading-data";
import { TARGET_SYSTEMS } from "@/server/result-view/fixed-judgments";

import {
  JUDGMENT_BASE_COMMIT,
  RULE_SOURCE_BASE_PATH,
  SENTENCE_TABLE_BASE_PATH,
  baseJudgmentValue,
  baseRuleSourceText,
  baseSentencesForValue,
  ruleSourceText,
} from "../judgment-base";
import { readJudgmentGolden, sentencesForValue } from "../judgment-golden";
import { LEGACY_JUDGMENT_RESULTS_PATH } from "../legacy-results";
import {
  REGRESSION_BASE_PATH,
  REGRESSION_FIXTURE_INPUTS,
  REGRESSION_PAIRS,
  REGRESSION_REFERENCE_TEXT,
} from "../judgment-regression";
import { fixtureShowingSystem } from "../source-note-screen";

vi.mock("server-only", () => ({}));
vi.mock("next/headers", async () => (await import("../epic-20261104/fixtures")).fixtureHeadersModule);
vi.mock("next/navigation", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useRouter: () => ({ push: () => {}, replace: () => {}, refresh: () => {}, prefetch: () => {} }),
  useSearchParams: () => new URLSearchParams(),
  usePathname: () => "/ko/result/legacy-1",
}));
vi.mock("@/lib/db", async () => (await import("../epic-20261104/fixtures")).fixtureDbModule);

vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

const REPO_ROOT = fileURLToPath(new URL("../../../..", import.meta.url));

function readJson<T>(path: string): T {
  return JSON.parse(readFileSync(resolve(REPO_ROOT, path), "utf8")) as T;
}

interface Head {
  baseCommit: string;
  referenceTime: string;
}

const IN_SCOPE_ROWS = JUDGMENT_AUDIT.filter((row) => row.area !== "pillars");

describe("기준 파일 넷의 머리", () => {
  it.each([
    // 회귀 기준만 재생성 스크립트가 다시 뽑아 그 스크립트가 정한 커밋을 적는다.
    ["회귀 기준", REGRESSION_BASE_PATH, READING_REGEN_GOLDEN_BASE],
    ["문장표 기준", SENTENCE_TABLE_BASE_PATH, JUDGMENT_BASE_COMMIT],
    ["규칙 원문 기준", RULE_SOURCE_BASE_PATH, JUDGMENT_BASE_COMMIT],
    ["바꾸기 전 결과 L", LEGACY_JUDGMENT_RESULTS_PATH, JUDGMENT_BASE_COMMIT],
  ])("%s 파일 머리의 baseCommit 은 뽑은 커밋이고 referenceTime 은 R0 다", (_name, path, commit) => {
    const head = readJson<Head>(path);
    expect(head.baseCommit).toBe(commit);
    expect(head.referenceTime).toBe(REGRESSION_REFERENCE_TEXT);
    expect(head.referenceTime).toBe("2026-11-17T00:00:00+09:00");
  });
});

describe("회귀 픽스처 입력과 궁합 짝", () => {
  it("성별 있음·없음과 출생 시각 있음·없음의 네 조합을 모두 담는다", () => {
    const combos = new Set(
      REGRESSION_FIXTURE_INPUTS.map(
        ({ input }) => `${input.gender === undefined ? "성별 없음" : "성별 있음"}/${input.time === undefined ? "시각 없음" : "시각 있음"}`,
      ),
    );
    expect([...combos].sort()).toEqual([
      "성별 없음/시각 없음",
      "성별 없음/시각 있음",
      "성별 있음/시각 없음",
      "성별 있음/시각 있음",
    ]);
  });

  it("판정 골든 케이스의 입력을 모두 담는다", async () => {
    const fixtureInputs = new Set(REGRESSION_FIXTURE_INPUTS.map(({ input }) => JSON.stringify(input)));
    const goldenInputs = (await readJudgmentGolden()).map((c) => JSON.stringify(c.input));
    expect(goldenInputs.filter((input) => !fixtureInputs.has(input))).toEqual([]);
  });

  it("궁합 짝이 셋 이상이다", () => {
    expect(REGRESSION_PAIRS.length).toBeGreaterThanOrEqual(3);
  });
});

describe("범위 안 행을 보여 주는 픽스처", () => {
  it("범위 안 열다섯 행마다 그 판정의 문장이 나오는 픽스처가 있다", () => {
    expect(IN_SCOPE_ROWS).toHaveLength(15);
    const missing = IN_SCOPE_ROWS.filter((row) => fixtureShowingSystem(row.system) === null).map((row) => row.system);
    expect(missing).toEqual([]);
  });

  it("그 픽스처의 기준 판정 값은 null 이 아니고 그 행 값 목록의 하나다", async () => {
    const outside: string[] = [];
    for (const row of IN_SCOPE_ROWS) {
      const fixture = fixtureShowingSystem(row.system);
      if (fixture === null) continue;
      const value = await baseJudgmentValue(row.system, fixture.inputId, "ko");
      if (value === null || !row.values.some((v) => v.value === value)) outside.push(`${row.system}:${String(value)}`);
    }
    expect(outside).toEqual([]);
  });
});

describe("규칙 원문 기준", () => {
  it("범위 안 행마다 codeRule 이 가리키는 심볼 원문이 비지 않고 기준 파일과 같다", async () => {
    const differing: string[] = [];
    for (const row of IN_SCOPE_ROWS) {
      if (row.codeRule === null) {
        differing.push(`${row.system}: codeRule 없음`);
        continue;
      }
      const text = await ruleSourceText(row.codeRule);
      if (text.trim() === "" || text !== (await baseRuleSourceText(row.system))) differing.push(row.system);
    }
    expect(differing).toEqual([]);
  });

  it("없는 심볼을 가리키면 던진다", async () => {
    await expect(ruleSourceText({ file: "packages/axes/src/index.ts", symbols: ["noSuchRule"] })).rejects.toThrow(
      "noSuchRule",
    );
  });
});

describe("문장표 기준", () => {
  it("범위 안 행의 판정 값마다 한국어·영어 문장이 지금 문장 데이터와 같다(판정 코드가 바뀌지 않았다)", async () => {
    const differing: string[] = [];
    for (const row of IN_SCOPE_ROWS) {
      for (const { value } of row.values) {
        for (const locale of ["ko", "en"] as const) {
          const base = await baseSentencesForValue(row.system, value, locale);
          if (base.length === 0 || JSON.stringify(base) !== JSON.stringify(sentencesForValue(row.system, value, locale))) {
            differing.push(`${row.system}/${value}/${locale}`);
          }
        }
      }
    }
    expect(differing).toEqual([]);
  });
});

describe("판정 골든", () => {
  it("대상 판정마다 판정 값마다 케이스가 있고 경계 앞뒤 케이스와 셈 과정이 있다", async () => {
    const cases = await readJudgmentGolden();
    const lacking: string[] = [];
    for (const system of TARGET_SYSTEMS) {
      const row = JUDGMENT_AUDIT.find((item) => item.system === system);
      for (const { value } of (row?.values ?? []).filter((v) => /_(positive|negative)$/.test(v.value))) {
        const own = cases.filter((c) => c.system === system && c.expectedValue === value);
        if (own.length === 0) lacking.push(`${system}/${value}: 케이스`);
        if (!own.some((c) => c.boundary === "below")) lacking.push(`${system}/${value}: below`);
        if (!own.some((c) => c.boundary === "above")) lacking.push(`${system}/${value}: above`);
        if (own.some((c) => c.handComputation.trim() === "")) lacking.push(`${system}/${value}: 셈 과정`);
      }
    }
    expect(lacking).toEqual([]);
  });
});
