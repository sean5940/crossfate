// @vitest-environment node
/**
 * TASK-1·2 몫 TC-epic-20261115-006(baseline: green): 기둥이 같은 픽스처에서 고친 판정과 그 값을 입력으로 쓰는 판정 밖 결과가 바꾸기 전과 같다.
 *
 * 파일 머리 공통 단언: 대조표 상수 일치(TASK-0d context 3절 표).
 * 회귀 기준 `REGRESSION_BASE_PATH` 는 TASK-0a 가 bf5ee444 에서 `dump-judgment-regression` 으로 뽑았다.
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { beforeEach, describe, expect, it, vi } from "vitest";

import type { RegressionSnapshot, CompatSnapshot } from "@/test-support/judgment-regression";

import { LOCALES, REPO_ROOT, assertAuditHead, loadNarrate } from "../../../integration_test/acceptance/epic-20261115/support/heads";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));

vi.setConfig({ testTimeout: 600_000 });

beforeEach(async () => {
  await assertAuditHead();
});

interface RegressionBase {
  baseCommit: string;
  referenceTime: string;
  snapshots: Record<string, Record<string, RegressionSnapshot>>;
  compat: Record<string, Record<string, CompatSnapshot>>;
}

describe("고치지 않은 판정의 회귀", () => {
  it("TC-epic-20261115-006 기둥이 같은 픽스처에서 고친 판정과 그 값을 입력으로 쓰는 판정 밖 결과가 바꾸기 전과 같다", async () => {
    const { JUDGMENT_AUDIT, auditSystemOf, fixedSystems, dependentSystems, oppositeSentences } = await loadNarrate();
    const { FIXED_SYSTEMS, DEPENDENT_SYSTEMS } = await import("@/server/result-view/fixed-judgments");
    const { REGRESSION_BASE_PATH, REGRESSION_FIXTURE_INPUTS, REGRESSION_PAIRS, regressionSnapshot, compatSnapshot, diffOutsideFixed } = await import(
      "@/test-support/judgment-regression"
    );
    const { readJudgmentGolden } = await import("@/test-support/judgment-golden");
    const base = JSON.parse(readFileSync(resolve(REPO_ROOT, REGRESSION_BASE_PATH), "utf8")) as RegressionBase;
    const referenceTime = new Date(base.referenceTime);

    // 전제: 회귀 기준은 epic root 가 갈라진 main 커밋에서 R0 로 뽑은 것이다. 나중 커밋에서 다시 뽑은 기준과 견주면 늘 같아 거짓 통과한다.
    expect(base.baseCommit.startsWith("bf5ee444"), `전제: 회귀 기준 baseCommit ${base.baseCommit}`).toBe(true);
    expect(referenceTime.getTime(), "전제: 회귀 기준 referenceTime 이 R0").toBe(new Date("2026-11-15T00:00:00+09:00").getTime());

    // (가) 픽스처가 성별·출생 시각 있음·없음 네 조합을 담고 판정 골든 입력을 모두 담는다.
    const combos = new Set(REGRESSION_FIXTURE_INPUTS.map(({ input }) => `${input.gender !== undefined}-${input.time !== undefined}`));
    expect([...combos].sort(), "머리 (가): 성별·출생 시각 있음·없음 조합").toEqual(["false-false", "false-true", "true-false", "true-true"]);
    const fixtureKeys = new Set(REGRESSION_FIXTURE_INPUTS.map(({ input }) => JSON.stringify(input)));
    const goldenMissing = (await readJudgmentGolden()).filter((c) => !fixtureKeys.has(JSON.stringify(c.input))).map((c) => c.id);
    expect(goldenMissing, "머리 (가): 회귀 픽스처에 없는 판정 골든 입력").toEqual([]);

    // (나) 궁합 짝이 셋 이상이다.
    expect(REGRESSION_PAIRS.length, "머리 (나): REGRESSION_PAIRS 수").toBeGreaterThanOrEqual(3);

    // (다) 기둥 행을 뺀 고친 판정·그 값을 읽는 판정이 모두 성격·재물·사업 행의 것이다.
    const areaOf = new Map(JUDGMENT_AUDIT.map((row) => [row.system, row.area]));
    const outsideAreas = [...FIXED_SYSTEMS, ...DEPENDENT_SYSTEMS]
      .filter((system) => system !== "pillars")
      .filter((system) => !["personality", "wealth", "business"].includes(String(areaOf.get(system))));
    expect(outsideAreas, "머리 (다): 성격·재물·사업 밖 판정이 고친 값을 읽는다(ADR-0033 2.7 CR 신호)").toEqual([]);

    // (라) diffOutsideFixed 가 거짓 통과하지 않는다.
    const firstId = REGRESSION_FIXTURE_INPUTS[0]?.id ?? "";
    const sampleSnapshot = base.snapshots[firstId]?.ko;
    expect(sampleSnapshot, `머리 (라): 기준 스냅숏 ${firstId}.ko`).toBeDefined();
    if (sampleSnapshot !== undefined) {
      const altered = { ...sampleSnapshot, yearFortune: `${sampleSnapshot.yearFortune} (바꾼 글)` };
      expect(diffOutsideFixed(sampleSnapshot, altered, []).length, "머리 (라): yearFortune 만 바꾼 사본과의 차이").toBeGreaterThan(0);
    }

    // (마) 제외 범위
    const auditSamePillars = JUDGMENT_AUDIT.filter((row) => row.area !== "pillars");
    const excluded = [...fixedSystems(auditSamePillars), ...dependentSystems(auditSamePillars)];
    const allowed = new Set([...FIXED_SYSTEMS, ...DEPENDENT_SYSTEMS]);
    expect(excluded.filter((system) => !allowed.has(system)), "머리 (마): FIXED_SYSTEMS ∪ DEPENDENT_SYSTEMS 밖의 제외").toEqual([]);

    // (바) 문장만 고친 행
    const excludedSet = new Set(excluded);
    const opposite = oppositeSentences(JUDGMENT_AUDIT);
    const rewritten = [...new Set(opposite.map((item) => item.system))].filter((system) => !excludedSet.has(system) && system !== "pillars");

    const problems: string[] = [];
    const samePillarIds = new Set<string>();
    let differentPillars = 0;

    for (const { id, input } of REGRESSION_FIXTURE_INPUTS) {
      let pillarsSame = true;
      for (const locale of LOCALES) {
        const before = base.snapshots[id]?.[locale];
        if (before === undefined) {
          problems.push(`${id}.${locale}: 기준 스냅숏이 없다`);
          continue;
        }
        const after = await regressionSnapshot(input, locale, referenceTime);
        if (JSON.stringify(before.pillars) !== JSON.stringify(after.pillars)) {
          pillarsSame = false;
          continue;
        }
        for (const path of diffOutsideFixed(before, after, [...excluded, ...rewritten])) problems.push(`${id}.${locale}: ${path}`);

        for (const system of rewritten) {
          const row = JUDGMENT_AUDIT.find((r) => r.system === system);
          const sectionIds = [...new Set([...Object.keys(before.sections), ...Object.keys(after.sections)])];
          for (const sectionId of sectionIds) {
            const right = (after.sections[sectionId] ?? []).filter((s) => auditSystemOf(s) === system);
            const leftOwn = (before.sections[sectionId] ?? []).filter((s) => auditSystemOf(s) === system);
            if (leftOwn.length !== right.length) {
              problems.push(`${id}.${locale}: ${sectionId} 의 ${system} 문장 수 ${right.length} 기준 ${leftOwn.length}`);
              continue;
            }
            leftOwn.forEach((b, index) => {
              const a = right[index]!;
              if (JSON.stringify([b.system, b.verdict, b.slot]) !== JSON.stringify([a.system, a.verdict, a.slot])) {
                problems.push(`${id}.${locale}: ${sectionId}[${index}] ${system} 출처가 기준과 다르다`);
              }
              const allowedAfter = opposite
                .filter((o) => o.system === system && o.sentence.locale === locale && o.sentence.before === b.text)
                .map((o) => o.sentence.after);
              if (a.text !== b.text && !allowedAfter.includes(a.text)) problems.push(`${id}.${locale}: ${sectionId}[${index}] ${system} 글이 기준과도 대조표 after 와도 다르다`);
            });
          }
          if (row?.subAxis) {
            if (before.subAxes[row.subAxis] !== after.subAxes[row.subAxis]) problems.push(`${id}.${locale}: subAxes.${row.subAxis}`);
          } else if (row?.area === "personality" && before.typeKey !== after.typeKey) {
            problems.push(`${id}.${locale}: typeKey`);
          }
        }

        if (JSON.stringify(before.timing) !== JSON.stringify(after.timing)) problems.push(`${id}.${locale}: timing`);
        if (before.yearFortune !== after.yearFortune) problems.push(`${id}.${locale}: yearFortune`);
        if (JSON.stringify(before.weekly) !== JSON.stringify(after.weekly)) problems.push(`${id}.${locale}: weekly`);
      }
      if (pillarsSame) samePillarIds.add(id);
      else differentPillars += 1;
    }

    let comparedPairs = 0;
    for (const pair of REGRESSION_PAIRS) {
      if (!samePillarIds.has(pair.a) || !samePillarIds.has(pair.b)) continue;
      const a = REGRESSION_FIXTURE_INPUTS.find((item) => item.id === pair.a)?.input;
      const b = REGRESSION_FIXTURE_INPUTS.find((item) => item.id === pair.b)?.input;
      if (a === undefined || b === undefined) continue;
      comparedPairs += 1;
      for (const locale of LOCALES) {
        const before = base.compat[pair.id]?.[locale];
        const after = await compatSnapshot(a, b, locale, referenceTime);
        if (JSON.stringify(before) !== JSON.stringify(after)) problems.push(`${pair.id}.${locale}: 궁합 6축이 기준과 다르다`);
      }
    }

    console.log(`TC-006 기둥이 다른 입력 ${differentPillars}개, 견준 궁합 짝 ${comparedPairs}개, 문장만 고친 행 ${rewritten.length}개`);
    if (samePillarIds.size === 0) problems.push("기둥이 같은 입력이 없다");
    if (comparedPairs === 0) problems.push("견준 궁합 짝이 없다");

    expect(problems, "고치지 않은 판정이 바꾸기 전과 어긋난 곳").toEqual([]);
  });
});
