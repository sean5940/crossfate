/**
 * 판정을 고치기 전 판의 값을 뽑아 기준 파일 넷을 쓴다(ADR-0040 2.5·ADR-0063 2.5·6절). 1증분 `dump-judgment-regression.ts` 를 잇는다.
 * 판정 코드가 `--base-commit`(이 증분 epic root 커밋)과 같은 판일 때만 쓴다. CI 에서는 돌리지 않는다.
 *
 * 사용법: `node apps/web/scripts/dump-judgment-base.ts --out-dir <apps/web/test-support/__fixtures__> --base-commit <40자 sha>`
 * 쓰는 파일(`--out-dir` 아래):
 *   - judgment-regression-base.json: `{ baseCommit, referenceTime, snapshots, compat }`. 스냅숏마다 `judgments`(행 열쇠 → 화면 판정 값)와
 *     `sajuJudgments`(범위 안 행 열쇠 → 사주 판정 값)가 들고 `compat` 은 궁합 짝마다 6축이다.
 *   - sentence-table-base.json: 범위 안 행의 판정 값마다 매인 한국어·영어 문장(slot 순).
 *   - judgment-rule-source-base.json: 범위 안 행마다 코드 규칙(`rules/saju.ts` 심볼)의 원문.
 *   - legacy-judgment-results.json: 픽스처 L. 판정 골든 케이스에서 고른 결과 행 덤프.
 * 판정 코드 경로(`JUDGMENT_CODE_PATHS`: `packages/engines`·`packages/axes`·`packages/match`·`packages/narrate` 의 `audit/` 밖)가
 * base-commit 과 다르면 아무것도 쓰지 않고 종료 코드 1 이다.
 */

import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { register } from "node:module";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

import { runAsEntry } from "./ops/ops-cli.ts";
import type { OpsResult } from "./ops/ops-cli.ts";
import type { CompatSnapshot, RegressionSnapshot } from "../test-support/judgment-regression.ts";

const USAGE =
  "사용법: node apps/web/scripts/dump-judgment-base.ts --out-dir <apps/web/test-support/__fixtures__> --base-commit <40자 sha>";

const REPO_ROOT = fileURLToPath(new URL("../../..", import.meta.url));

/**
 * 판정 값과 소축·유형 목록·궁합 축을 정하는 경로다(`judgment-base.ts` 의 `JUDGMENT_CODE_PATHS` 와 같은 목록).
 * 대조표(`audit/`)와 시험 파일은 판정이 아니라서 뺀다.
 * 시험 파일을 빼는 까닭은 대조 task 가 `packages/narrate/src/__tests__` 에 시험을 더하기 때문이다.
 * 정적 import 가 아니라 여기 다시 적는 것은 가드가 판정 모듈을 불러오기 전에 돌아야 해서다.
 * 두 목록이 같은지는 `judgment-base.test.ts` 가 본다.
 */
export const JUDGMENT_CODE_PATHSPECS: readonly string[] = [
  "packages/engines",
  "packages/axes",
  "packages/match",
  "packages/narrate",
  ":(exclude)packages/narrate/src/audit",
  ":(exclude,glob)**/__tests__/**",
  ":(exclude,glob)**/*.test.ts",
];

/** 판정 코드 경로에서 `baseCommit` 과 작업 트리의 내용이 다른 파일 목록. 같으면 빈 목록이다. */
function changedJudgmentFiles(baseCommit: string): string[] {
  const out = execFileSync("git", ["diff", "--name-only", baseCommit, "--", ...JUDGMENT_CODE_PATHSPECS], {
    cwd: REPO_ROOT,
    encoding: "utf8",
  }).trim();
  return out === "" ? [] : out.split("\n");
}

function writeJson(dir: string, name: string, body: unknown): void {
  writeFileSync(join(dir, name), `${JSON.stringify(body, null, 2)}\n`);
}

export const main = async (argv: string[] = []): Promise<OpsResult> => {
  let outDir: string | undefined;
  let baseCommit: string | undefined;
  try {
    const values = parseArgs({
      args: argv,
      options: { "out-dir": { type: "string" }, "base-commit": { type: "string" } },
      strict: true,
    }).values;
    outDir = values["out-dir"];
    baseCommit = values["base-commit"];
  } catch (error) {
    return { exitCode: 1, lines: [`인자를 읽을 수 없다: ${error instanceof Error ? error.message : String(error)}`, USAGE] };
  }
  if (outDir === undefined || baseCommit === undefined) return { exitCode: 1, lines: ["--out-dir 과 --base-commit 이 필요하다.", USAGE] };
  if (!/^[0-9a-f]{40}$/.test(baseCommit)) return { exitCode: 1, lines: ["--base-commit 은 40자 sha 여야 한다.", USAGE] };

  try {
    const changed = changedJudgmentFiles(baseCommit);
    if (changed.length > 0) {
      return {
        exitCode: 1,
        lines: [`판정 코드가 ${baseCommit} 와 달라 기준 파일을 쓰지 않는다. 다른 파일:`, ...changed.map((file) => `  ${file}`)],
      };
    }

    // 판정 모듈은 확장자 없는 상대 import 를 써서 평 node 로는 정적으로 못 푼다. hook 을 건 뒤에 가져온다.
    const { JUDGMENT_AUDIT } = await import("@crossfate/narrate");
    const {
      REGRESSION_FIXTURE_INPUTS,
      REGRESSION_LOCALES,
      REGRESSION_PAIRS,
      JUDGMENT_REFERENCE_TEXT: REGRESSION_REFERENCE_TEXT,
      JUDGMENT_REFERENCE_TIME: REGRESSION_REFERENCE_TIME,
      compatSnapshot,
      regressionSnapshot,
    } = await import("../test-support/judgment-regression.ts");
    const { judgmentValueOf, readJudgmentGolden, sentencesForValue } = await import("../test-support/judgment-golden.ts");
    const { ruleSourceText } = await import("../test-support/judgment-base.ts");

    const head = { baseCommit, referenceTime: REGRESSION_REFERENCE_TEXT };

    const snapshots: Record<string, Record<string, RegressionSnapshot>> = {};
    for (const { id, input } of REGRESSION_FIXTURE_INPUTS) {
      const byLocale: Record<string, RegressionSnapshot> = {};
      for (const locale of REGRESSION_LOCALES) {
        byLocale[locale] = await regressionSnapshot(input, locale, REGRESSION_REFERENCE_TIME);
      }
      snapshots[id] = byLocale;
    }
    const inputOf = new Map(REGRESSION_FIXTURE_INPUTS.map(({ id, input }) => [id, input]));
    const compat: Record<string, Record<string, CompatSnapshot>> = {};
    for (const pair of REGRESSION_PAIRS) {
      const a = inputOf.get(pair.a);
      const b = inputOf.get(pair.b);
      if (a === undefined || b === undefined) throw new Error(`궁합 짝 ${pair.id} 의 입력이 픽스처에 없다: ${pair.a}, ${pair.b}`);
      const byLocale: Record<string, CompatSnapshot> = {};
      for (const locale of REGRESSION_LOCALES) {
        byLocale[locale] = await compatSnapshot(a, b, locale, REGRESSION_REFERENCE_TIME);
      }
      compat[pair.id] = byLocale;
    }

    const inScopeRows = JUDGMENT_AUDIT.filter((row) => row.area !== "pillars");

    const sentences: Record<string, Record<string, Record<string, readonly string[]>>> = {};
    const rules: Record<string, { file: string; symbols: readonly string[]; text: string }> = {};
    for (const row of inScopeRows) {
      const byValue: Record<string, Record<string, readonly string[]>> = {};
      for (const { value } of row.values) {
        byValue[value] = { ko: sentencesForValue(row.system, value, "ko"), en: sentencesForValue(row.system, value, "en") };
      }
      sentences[row.system] = byValue;
      if (row.codeRule === null) throw new Error(`범위 안 행 ${row.system} 에 codeRule 이 없다`);
      rules[row.system] = { file: row.codeRule.file, symbols: row.codeRule.symbols, text: await ruleSourceText(row.codeRule) };
    }

    // 픽스처 L: 판정 골든 케이스에서 고른다(테스트 계획 1절 (가)~(다)). 대상 판정이 없으면 골든이 비어 빈 목록이다.
    const golden = await readJudgmentGolden();
    const rowOf = new Map(JUDGMENT_AUDIT.map((row) => [row.system, row]));
    const picked = new Map<string, { goldenCaseId: string; system: string; beforeValue: string | null; input: (typeof golden)[number]["input"] }>();
    const pick = (c: (typeof golden)[number], beforeValue: string | null): void => {
      if (!picked.has(c.id)) picked.set(c.id, { goldenCaseId: c.id, system: c.system, beforeValue, input: c.input });
    };
    const beforeOf = (c: (typeof golden)[number]) => judgmentValueOf(c.system, c.input, "ko", REGRESSION_REFERENCE_TIME);
    const { fixedSystems, inScopeSystems } = await import("@crossfate/narrate");
    const { sajuJudgmentValueOf } = await import("../../../packages/narrate/src/audit/saju-judgment.ts");
    const inScope = new Set(inScopeSystems(JUDGMENT_AUDIT));
    // (가) 고친 판정마다 바꾸기 전 사주 판정 값이 골든 기대값(출처 규칙으로 센 사주 판정 값)과 다른 케이스 하나 이상.
    // 규칙을 고치면 그 케이스의 사주 점수가 바뀌어 화면 판정 값이 바뀔 수 있다. 한 판정에 그런 케이스가 여럿이면 모두 넣는다.
    for (const system of fixedSystems(JUDGMENT_AUDIT).filter((s) => inScope.has(s))) {
      for (const c of golden.filter((item) => item.system === system)) {
        if (sajuJudgmentValueOf(c.system, c.input) !== c.expectedValue) pick(c, await beforeOf(c));
      }
    }
    // (나) 반응 항목에 대상 성격 판정의 축이 드는 케이스 하나 이상. 반응 항목은 결과를 렌더해야 알 수 있어
    // 지금은 케이스가 가리키는 성격 행의 축이 대상 축에 드는 케이스로 갈음한다(성격 대상 판정이 없어 실제로 고른 케이스는 없다).
    const { TARGET_SYSTEMS, TARGET_TRAIT_AXES } = await import("../server/result-view/fixed-judgments.ts");
    const traitCase = golden.find((c) => {
      const row = rowOf.get(c.system);
      return row?.area === "personality" && TARGET_SYSTEMS.includes(c.system) && TARGET_TRAIT_AXES.includes(row.subAxis ?? "type");
    });
    if (traitCase !== undefined) pick(traitCase, await beforeOf(traitCase));
    // (다) 재물·사업 대상 판정의 케이스 하나 이상.
    const fieldCase = golden.find((c) => {
      const area = rowOf.get(c.system)?.area;
      return (area === "wealth" || area === "business") && TARGET_SYSTEMS.includes(c.system);
    });
    if (fieldCase !== undefined) pick(fieldCase, await beforeOf(fieldCase));
    const createdAt = REGRESSION_REFERENCE_TIME.toISOString();
    const legacyRows = [...picked.values()].map((item, index) => ({
      id: `legacy-judgment-${index + 1}`,
      input: item.input,
      createdAt,
      goldenCaseId: item.goldenCaseId,
      system: item.system,
      beforeValue: item.beforeValue,
    }));

    mkdirSync(outDir, { recursive: true });
    writeJson(outDir, "judgment-regression-base.json", { ...head, snapshots, compat });
    writeJson(outDir, "sentence-table-base.json", { ...head, sentences });
    writeJson(outDir, "judgment-rule-source-base.json", { ...head, rules });
    writeJson(outDir, "legacy-judgment-results.json", { ...head, rows: legacyRows });
    return {
      exitCode: 0,
      lines: [
        `기준 파일 넷을 썼다: ${outDir} (입력 ${REGRESSION_FIXTURE_INPUTS.length}개, 궁합 짝 ${REGRESSION_PAIRS.length}개, ` +
          `범위 안 행 ${inScopeRows.length}개, L 행 ${legacyRows.length}개)`,
      ],
    };
  } catch (error) {
    return { exitCode: 1, lines: [`실패: ${error instanceof Error ? error.message : String(error)}`] };
  }
};

// 직접 실행할 때만 별칭 해석 hook 을 건다(ops/alias-hook.mjs).
runAsEntry(import.meta.url, (argv) => {
  register(new URL("./ops/alias-hook.mjs", import.meta.url));
  return main(argv);
});
