// @vitest-environment node
/**
 * TASK-2 몫 TC-epic-20261115-i2-006(baseline: green): 고친 판정과 그 값을 입력으로 쓰는 판정 밖 결과가 회귀 기준과 같다.
 *
 * 파일 머리 단언: 대조표 상수 일치(`IN_SCOPE_SYSTEMS`·`FIXED_SYSTEMS`·`DEPENDENT_SYSTEMS`)와 TC 머리 (가)~(바).
 * 회귀 기준 `REGRESSION_BASE_PATH` 는 ADR-0073 이 계산을 고친 뒤 다시 뽑은 판이다. 그 뒤의 변경이 이 판과 어긋나면 잡는다.
 * 이 증분은 바꾸기 전 커밋에 기둥 수정이 이미 들어 있어 모든 픽스처를 견준다(ADR-0040 2.6). 출처 줄은 스냅숏에 들지 않는다.
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { isDeepStrictEqual } from "node:util";

import { describe, expect, it, vi } from "vitest";

import type { CompatSnapshot, RegressionSnapshot } from "@/test-support/judgment-regression";

import { LOCALES, R0, REPO_ROOT, loadNarrate } from "../../../integration_test/acceptance/epic-20261115-i2/support/heads";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));

vi.setConfig({ testTimeout: 600_000 });

/**
 * 골든 대체(ADR-0073 2.6): 시기 부호·지지 십신·태국 요일·달 황경을 고치며 회귀 기준을 `regenerate-reading-data.ts` 로 다시 뽑았다.
 * 그 스크립트가 머리 칸에 적는 커밋을 여기 글자로 둔다. 다음에 다시 뽑으면 이 값과 근거를 함께 고친다.
 *
 * 골든 대체(ADR-0080 2.8): 시계 이력·출생지 경도·23시 기둥·음력 삭·태국 피할 색을 고치며 같은 스크립트로 한 번 더 뽑았다.
 *
 * 골든 대체(2026-12-26, 궁합 점수): 궁합 점수를 40~99 로 넓히고 총평·등급·갈래 카드 글을 바꾸며 같은 스크립트로 다시 뽑았다. 검토를 받아 등급·갈래 카드·총평 글을 다듬고 한 번 더 뽑았다. 개인 결과 칸은 그대로다.
 */
const REGENERATED_BASE_COMMIT = "e9006546f166ee305afe087402059500dfce1215";

/** 다시 뽑은 기준은 키를 이름순으로 적는다. 키 순서는 빼고 값과 배열 순서만 견준다. */
function sameJson(before: unknown, after: unknown): boolean {
  const plain = (value: unknown): unknown => (value === undefined ? undefined : JSON.parse(JSON.stringify(value)));
  return isDeepStrictEqual(plain(before), plain(after));
}

interface RegressionBase {
  baseCommit: string;
  referenceTime: string;
  snapshots: Record<string, Record<string, RegressionSnapshot>>;
  compat: Record<string, Record<string, CompatSnapshot>>;
}

describe("고치지 않은 판정의 회귀", () => {
  it("TC-epic-20261115-i2-006 고친 판정과 그 값을 입력으로 쓰는 판정 밖 결과가 바꾸기 전 커밋과 같다", async () => {
    const { JUDGMENT_AUDIT, inScopeSystems, fixedSystems, dependentSystems, oppositeSentences } = await loadNarrate();
    const { IN_SCOPE_SYSTEMS, FIXED_SYSTEMS, DEPENDENT_SYSTEMS } = await import("@/server/result-view/fixed-judgments");
    const { REGRESSION_BASE_PATH, REGRESSION_FIXTURE_INPUTS, REGRESSION_PAIRS, regressionSnapshot, compatSnapshot, diffOutsideFixed } = await import(
      "@/test-support/judgment-regression"
    );
    const { readJudgmentGolden } = await import("@/test-support/judgment-golden");

    // 머리: 끌어낸 목록이 대조표와 같다.
    expect([...IN_SCOPE_SYSTEMS], "머리: IN_SCOPE_SYSTEMS 가 inScopeSystems(JUDGMENT_AUDIT) 와 같다").toEqual([...inScopeSystems(JUDGMENT_AUDIT)]);
    expect([...FIXED_SYSTEMS], "머리: FIXED_SYSTEMS 가 fixedSystems(JUDGMENT_AUDIT) 와 같다").toEqual([...fixedSystems(JUDGMENT_AUDIT)]);
    expect([...DEPENDENT_SYSTEMS], "머리: DEPENDENT_SYSTEMS 가 dependentSystems(JUDGMENT_AUDIT) 와 같다").toEqual([...dependentSystems(JUDGMENT_AUDIT)]);

    // 머리 (가): 회귀 기준은 다시 뽑은 판이고 기준 시각은 R0 다.
    const base = JSON.parse(readFileSync(resolve(REPO_ROOT, REGRESSION_BASE_PATH), "utf8")) as RegressionBase;
    expect(base.baseCommit, "머리 (가): 회귀 기준 baseCommit 이 다시 뽑은 기준 커밋").toBe(REGENERATED_BASE_COMMIT);
    expect(new Date(base.referenceTime).getTime(), "머리 (가): 회귀 기준 referenceTime 이 R0").toBe(R0().getTime());

    // 머리 (나): 픽스처가 성별·출생 시각 있음·없음 네 조합과 판정 골든 입력을 담고 궁합 짝이 셋 이상이다.
    const combos = new Set(REGRESSION_FIXTURE_INPUTS.map(({ input }) => `${input.gender !== undefined}-${input.time !== undefined}`));
    expect([...combos].sort(), "머리 (나): 성별·출생 시각 있음·없음 조합").toEqual(["false-false", "false-true", "true-false", "true-true"]);
    const fixtureKeys = new Set(REGRESSION_FIXTURE_INPUTS.map(({ input }) => JSON.stringify(input)));
    expect((await readJudgmentGolden()).filter((c) => !fixtureKeys.has(JSON.stringify(c.input))).map((c) => c.id), "머리 (나): 회귀 픽스처에 없는 판정 골든 입력").toEqual([]);
    expect(REGRESSION_PAIRS.length, "머리 (나): REGRESSION_PAIRS 수").toBeGreaterThanOrEqual(3);

    // 머리 (다): 기둥 행을 뺀 고친 판정·그 값을 읽는 판정이 모두 범위 안이다.
    const pillarSystems = new Set(JUDGMENT_AUDIT.filter((row) => row.area === "pillars").map((row) => row.system));
    expect(
      [...FIXED_SYSTEMS, ...DEPENDENT_SYSTEMS].filter((system) => !pillarSystems.has(system) && !IN_SCOPE_SYSTEMS.includes(system)),
      "머리 (다): 범위 밖 판정이 고친 값을 읽는다(ADR-0040 2.6 CR 신호)",
    ).toEqual([]);

    // 머리 (라): 반대 문장은 고친 판정에만 있다.
    const opposite = oppositeSentences(JUDGMENT_AUDIT);
    expect([...new Set(opposite.map((item) => item.system))].filter((system) => !FIXED_SYSTEMS.includes(system)), "머리 (라): 고친 판정 밖 반대 문장").toEqual([]);

    // 머리 (마): 제외 범위
    const auditNoPillars = JUDGMENT_AUDIT.filter((row) => row.area !== "pillars");
    const excluded = [...fixedSystems(auditNoPillars), ...dependentSystems(auditNoPillars)];
    const allowed = new Set([...FIXED_SYSTEMS, ...DEPENDENT_SYSTEMS]);
    expect(excluded.filter((system) => !allowed.has(system)), "머리 (마): FIXED_SYSTEMS ∪ DEPENDENT_SYSTEMS 밖의 제외").toEqual([]);

    // 머리 (바): diffOutsideFixed 가 거짓 통과하지 않는다.
    const firstId = REGRESSION_FIXTURE_INPUTS[0]?.id ?? "";
    const sampleSnapshot = base.snapshots[firstId]?.ko;
    expect(sampleSnapshot, `머리 (바): 기준 스냅숏 ${firstId}.ko`).toBeDefined();
    if (sampleSnapshot !== undefined) {
      const altered = { ...sampleSnapshot, yearFortune: `${sampleSnapshot.yearFortune} (바꾼 글)` };
      expect(diffOutsideFixed(sampleSnapshot, altered, excluded).length, "머리 (바): yearFortune 만 바꾼 사본과의 차이").toBeGreaterThan(0);
    }

    // 동작과 관측
    const excludedSet = new Set(excluded);
    const problems: string[] = [];
    let compared = 0;
    for (const { id, input } of REGRESSION_FIXTURE_INPUTS) {
      for (const locale of LOCALES) {
        const before = base.snapshots[id]?.[locale];
        if (before === undefined) {
          problems.push(`${id}.${locale}: 기준 스냅숏이 없다`);
          continue;
        }
        const after = await regressionSnapshot(input, locale, R0());
        compared += 1;
        for (const path of diffOutsideFixed(before, after, excluded)) problems.push(`${id}.${locale}: ${path}`);
        const judgmentKeys = [...new Set([...Object.keys(before.judgments), ...Object.keys(after.judgments)])].filter((key) => !excludedSet.has(key));
        for (const key of judgmentKeys) {
          if (before.judgments[key] !== after.judgments[key]) problems.push(`${id}.${locale}: judgments.${key} ${String(after.judgments[key])} 기준 ${String(before.judgments[key])}`);
        }
        if (!sameJson(before.timing, after.timing)) problems.push(`${id}.${locale}: timing`);
        if (before.yearFortune !== after.yearFortune) problems.push(`${id}.${locale}: yearFortune`);
        if (!sameJson(before.weekly, after.weekly)) problems.push(`${id}.${locale}: weekly`);
      }
    }

    let comparedPairs = 0;
    for (const pair of REGRESSION_PAIRS) {
      const a = REGRESSION_FIXTURE_INPUTS.find((item) => item.id === pair.a)?.input;
      const b = REGRESSION_FIXTURE_INPUTS.find((item) => item.id === pair.b)?.input;
      if (a === undefined || b === undefined) {
        problems.push(`${pair.id}: 짝의 입력이 회귀 픽스처에 없다`);
        continue;
      }
      comparedPairs += 1;
      for (const locale of LOCALES) {
        const before = base.compat[pair.id]?.[locale];
        const after = await compatSnapshot(a, b, locale, R0());
        if (before === undefined || !sameJson(before, after)) problems.push(`${pair.id}.${locale}: 궁합 6축이 기준과 다르다`);
      }
    }

    console.log(`TC-006 견준 스냅숏 ${compared}개, 궁합 짝 ${comparedPairs}개, 제외 판정 ${excluded.length}개`);
    if (compared === 0) problems.push("견준 스냅숏이 없다");
    if (comparedPairs === 0) problems.push("견준 궁합 짝이 없다");

    expect(problems, "고치지 않은 판정이 바꾸기 전과 어긋난 곳").toEqual([]);
  });
});
