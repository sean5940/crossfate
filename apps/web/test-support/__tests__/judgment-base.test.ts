// @vitest-environment node
/**
 * 바꾸기 전 기준 파일 넷과 그것을 읽는 도움 함수를 지킨다(ADR-0040 2.5·6절, TASK-0a V4).
 * 기준 파일은 `dump-judgment-base` 스크립트가 epic root 커밋의 판정 코드로 뽑아 커밋한 것이다.
 * 대체한 것은 server-only·요청 범위(next/headers·next/navigation)·결과 저장소(@/lib/db)다(source-note-screen 이 결과 화면 모듈을 가져온다).
 */
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { JUDGMENT_AUDIT } from "@crossfate/narrate";
import { describe, expect, it, vi } from "vitest";

import { FIXED_SYSTEMS, TARGET_SYSTEMS } from "@/server/result-view/fixed-judgments";

import { sajuJudgmentValueOf } from "../../../../packages/narrate/src/audit/saju-judgment";
import {
  JUDGMENT_BASE_COMMIT,
  RULE_SOURCE_BASE_PATH,
  SENTENCE_TABLE_BASE_PATH,
  baseJudgmentValue,
  baseRuleSourceText,
  baseSajuJudgmentValue,
  baseSentencesForValue,
  ruleSourceDiff,
  ruleSourceText,
} from "../judgment-base";
import { readJudgmentGolden, sentencesForValue } from "../judgment-golden";
import { LEGACY_JUDGMENT_RESULTS_PATH } from "../legacy-results";
import {
  REGRESSION_BASE_PATH,
  REGRESSION_FIXTURE_INPUTS,
  REGRESSION_PAIRS,
  JUDGMENT_REFERENCE_TEXT as REGRESSION_REFERENCE_TEXT,
  diffCompat,
  readRegressionBase,
} from "../judgment-regression";

const SAJU_RULE_FILE = "packages/axes/src/rules/saju.ts";
import { fixtureShowingSystem, fixtureWithTargetReaction } from "../source-note-screen";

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
    ["회귀 기준", REGRESSION_BASE_PATH],
    ["문장표 기준", SENTENCE_TABLE_BASE_PATH],
    ["규칙 원문 기준", RULE_SOURCE_BASE_PATH],
    ["바꾸기 전 결과 L", LEGACY_JUDGMENT_RESULTS_PATH],
  ])("%s 파일 머리의 baseCommit 은 epic root 커밋이고 referenceTime 은 R0 다", (_name, path) => {
    const head = readJson<Head>(path);
    expect(head.baseCommit).toBe(JUDGMENT_BASE_COMMIT);
    expect(head.referenceTime).toBe(REGRESSION_REFERENCE_TEXT);
    expect(head.referenceTime).toBe("2026-12-13T00:00:00+09:00");
  });
});

describe("회귀 기준의 사주 판정 값과 궁합", () => {
  it("readRegressionBase 는 픽스처마다 범위 안 열다섯 행의 사주 판정 값을 담는다", async () => {
    const base = await readRegressionBase();
    expect(Object.keys(base.fixtures).sort()).toEqual(REGRESSION_FIXTURE_INPUTS.map(({ id }) => id).sort());
    const lacking = Object.entries(base.fixtures).flatMap(([id, snapshot]) =>
      IN_SCOPE_ROWS.filter((row) => !(row.system in snapshot.sajuJudgments)).map((row) => `${id}:${row.system}`),
    );
    expect(lacking).toEqual([]);
  });

  it("사주 판정 값은 null 이거나 그 행 값 목록의 하나이고 지금 코드로 다시 센 값과 같다", async () => {
    const outside: string[] = [];
    for (const { id, input } of REGRESSION_FIXTURE_INPUTS) {
      for (const row of IN_SCOPE_ROWS) {
        const value = await baseSajuJudgmentValue(row.system, id);
        if (value !== null && !row.values.some((v) => v.value === value)) outside.push(`${id}:${row.system}:${value}`);
        if (value !== sajuJudgmentValueOf(row.system, input)) outside.push(`${id}:${row.system}: 다시 센 값과 다름`);
      }
    }
    expect(outside).toEqual([]);
  });

  it("궁합 기준의 열쇠는 REGRESSION_PAIRS id 이고 짝마다 두 언어 모두 6축이다", async () => {
    const base = await readRegressionBase();
    expect(Object.keys(base.compat).sort()).toEqual(REGRESSION_PAIRS.map(({ id }) => id).sort());
    const wrong = Object.entries(base.compatByLocale).flatMap(([id, byLocale]) =>
      ["ko", "en"].filter((locale) => byLocale[locale]?.axes.length !== 6).map((locale) => `${id}/${locale}`),
    );
    expect(wrong).toEqual([]);
    expect(Object.values(base.compat).flatMap((c) => diffCompat(c, c))).toEqual([]);
  });

  it("없는 픽스처 id 의 사주 판정 값은 null 이다", async () => {
    expect(await baseSajuJudgmentValue("axis:B2", "no-such-fixture")).toBeNull();
  });
});

describe("바꾸기 전 결과 L", () => {
  it("L 은 비어 있지 않고 행마다 골든 케이스·고친 판정·바꾸기 전 화면 판정 값을 단다", async () => {
    const golden = await readJudgmentGolden();
    const rows = readJson<{ rows: { goldenCaseId: string; system: string; beforeValue: string | null }[] }>(
      LEGACY_JUDGMENT_RESULTS_PATH,
    ).rows;
    expect(rows.length).toBeGreaterThan(0);
    const wrong = rows.filter((row) => {
      const c = golden.find((item) => item.id === row.goldenCaseId);
      return c === undefined || c.system !== row.system || !FIXED_SYSTEMS.includes(row.system);
    });
    expect(wrong).toEqual([]);
  });

  it("(가) 고친 판정마다 바꾸기 전 사주 판정 값이 골든 기대값과 다른 케이스가 L 에 있다", async () => {
    const golden = await readJudgmentGolden();
    const rows = readJson<{ rows: { goldenCaseId: string }[] }>(LEGACY_JUDGMENT_RESULTS_PATH).rows;
    const lacking = FIXED_SYSTEMS.filter(
      (system) =>
        !rows.some((row) => {
          const c = golden.find((item) => item.id === row.goldenCaseId);
          return c?.system === system && sajuJudgmentValueOf(c.system, c.input) !== c.expectedValue;
        }),
    );
    expect(lacking).toEqual([]);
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
    await expect(ruleSourceText({ file: SAJU_RULE_FILE, symbols: ["SAJU_RULES.Z9"] })).rejects.toThrow("Z9");
  });

  it("SAJU_RULES.<id> 는 그 객체 속성 원문 하나를 낸다", async () => {
    const text = await ruleSourceText({ file: SAJU_RULE_FILE, symbols: ["SAJU_RULES.B2", "diff"] });
    expect(text.startsWith("B2: (r) =>")).toBe(true);
    expect(text).toContain("function diff(");
    expect(text).not.toContain("B3:");
  });

  it("rule source of unverifiable rows equals base", async () => {
    const fixed = new Set(FIXED_SYSTEMS);
    expect((await ruleSourceDiff(REPO_ROOT)).filter((system) => !fixed.has(system))).toEqual([]);
  });

  it("임시 사본에서 출처 없음 행의 첫 심볼 본문 한 글자를 바꾸면 ruleSourceDiff 가 그 행을 낸다", async () => {
    const dir = mkdtempSync(join(tmpdir(), "rule-source-diff-"));
    try {
      for (const path of [SAJU_RULE_FILE, RULE_SOURCE_BASE_PATH]) {
        mkdirSync(dirname(join(dir, path)), { recursive: true });
        copyFileSync(resolve(REPO_ROOT, path), join(dir, path));
      }
      // 바꾸지 않은 사본에서 A1·영역 A 는 기준과 같다.
      expect((await ruleSourceDiff(dir)).filter((system) => system.endsWith(":A1") || system === "domain:A")).toEqual([]);
      // A1 규칙이 SAJU_RULES 의 첫 속성이라 첫 자리를 바꾸면 A1 과 그것을 읽는 영역 A 만 달라진다.
      const copy = join(dir, SAJU_RULE_FILE);
      const text = readFileSync(copy, "utf8");
      const changed = text.replace("r.groups.식상 + r.groups.비겁", "r.groups.식상 + r.groups.비겁 ");
      expect(changed).not.toBe(text);
      writeFileSync(copy, changed);
      const diff = await ruleSourceDiff(dir);
      expect(diff).toContain("axis:A1");
      expect(diff).toContain("domain:A");
      expect(diff).not.toContain("axis:A2");
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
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
  // 경계는 판정 하나에 하나다(B2 는 편재와 정인이 같은 자리). 그래서 경계 앞뒤 케이스는 판정마다 하나씩 있으면 된다(ADR-0063 2.5).
  it("대상 판정마다 판정 값마다 케이스가 있고 판정마다 경계 앞뒤 케이스와 셈 과정이 있다", async () => {
    const cases = await readJudgmentGolden();
    const lacking: string[] = [];
    for (const system of TARGET_SYSTEMS) {
      const row = JUDGMENT_AUDIT.find((item) => item.system === system);
      const own = cases.filter((c) => c.system === system);
      for (const { value } of (row?.values ?? []).filter((v) => /_(positive|negative)$/.test(v.value))) {
        if (!own.some((c) => c.expectedValue === value)) lacking.push(`${system}/${value}: 케이스`);
      }
      if (!own.some((c) => c.boundary === "below")) lacking.push(`${system}: below`);
      if (!own.some((c) => c.boundary === "above")) lacking.push(`${system}: above`);
      if (own.some((c) => c.handComputation.trim() === "")) lacking.push(`${system}: 셈 과정`);
    }
    expect(lacking).toEqual([]);
  });

  it("judgment golden cases are saju based", async () => {
    const cases = await readJudgmentGolden();
    expect(cases.length).toBeGreaterThan(0);
    expect(cases.filter((c) => c.basis !== "saju").map((c) => c.id)).toEqual([]);
  });

  it("골든은 대상 판정만 담고 기대값은 그 행 값 목록의 하나이며 아이디가 겹치지 않는다", async () => {
    const cases = await readJudgmentGolden();
    const wrong = cases.filter((c) => {
      const row = JUDGMENT_AUDIT.find((item) => item.system === c.system);
      return !TARGET_SYSTEMS.includes(c.system) || !row?.values.some((v) => v.value === c.expectedValue);
    });
    expect(wrong.map((c) => c.id)).toEqual([]);
    expect(new Set(cases.map((c) => c.id)).size).toBe(cases.length);
  });
});

describe("반응 항목에 대상 성격 축이 드는 골든 픽스처", () => {
  it("대상 성격 판정이 없으면 null 이다(AC-epic-20261115-i3-redo-007 이 설 수 없다)", () => {
    expect(JUDGMENT_AUDIT.filter((row) => row.area === "personality" && row.source?.kind === "literature")).toEqual([]);
    expect(fixtureWithTargetReaction()).toBeNull();
  });
});
