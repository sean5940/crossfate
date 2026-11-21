// @vitest-environment node
/**
 * TASK-2 몫 TC-epic-20261115-i2-005(baseline: green): 결정성 시험과 32 유형 시험이 통과하고
 * 소축 ID·유형 키 집합이 바꾸기 전과 같으며 반응 항목 키가 기존 꼴이다.
 *
 * 파일 머리 단언: `axes-keys.json` 의 `source_commit` 이 `JUDGMENT_BASE_COMMIT` 이고 표본 604명의 id 가 서로 다르다.
 * 이 파일은 이 에픽 Key 를 찾지 않아 Key 단언을 두지 않는다(테스트 계획 1절 「Key」).
 * 골든 `axes-keys.json` 은 `JUDGMENT_BASE_COMMIT` 판의 `SUB_AXIS_IDS`·`TYPE_KEYS` 다(`test/acceptance/epic-20261115-i2/__golden__/axes-keys.qextract.ts`).
 * 604명 표본을 기준 시각 셋으로 여러 번 계산해 오래 걸린다. 시간 제한은 이 파일 안에서만 올린다(테스트 계획 4절).
 * 판정 골든·L 이 비어 항목 키를 볼 입력이 0개가 되지 않게 회귀 픽스처와 표본 앞 20명을 더해 본다(1증분 같은 TC 와 같다).
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { describe, expect, it, vi } from "vitest";

import type { BirthInput } from "@crossfate/engines";

import { R0, REPO_ROOT, loadAxes, readLegacyJudgmentDump } from "./support/heads";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));

vi.setConfig({ testTimeout: 900_000 });

const AXES_KEYS_GOLDEN = "test/acceptance/epic-20261115-i2/__golden__/axes-keys.json";

interface AxesKeysGolden {
  source_commit: string;
  SUB_AXIS_IDS: string[];
  TYPE_KEYS: string[];
}

function setDiff(actual: readonly string[], expected: readonly string[]): { added: string[]; missing: string[] } {
  return { added: actual.filter((id) => !expected.includes(id)), missing: expected.filter((id) => !actual.includes(id)) };
}

describe("구조 보존", () => {
  it("TC-epic-20261115-i2-005 결정성 시험과 32 유형 시험이 통과하고 소축 ID·유형 키 집합이 바꾸기 전과 같으며 반응 항목 키가 기존 꼴이다", async () => {
    const { JUDGMENT_BASE_COMMIT } = await import("@/test-support/judgment-base");
    const golden = JSON.parse(readFileSync(resolve(REPO_ROOT, AXES_KEYS_GOLDEN), "utf8")) as AxesKeysGolden;
    expect(golden.source_commit, "머리: axes-keys.json 의 source_commit 이 JUDGMENT_BASE_COMMIT").toBe(JUDGMENT_BASE_COMMIT);

    const { syntheticSample604, countTypeChanges, BOUNDARY_REFERENCE_TIMES, withoutGender, typeKeyCoverage, typeCoveragePasses } = await import(
      "@/test-support/timing-sample"
    );
    const sample = syntheticSample604();
    expect(sample, "머리: 표본 길이").toHaveLength(604);
    expect(new Set(sample.map((person) => person.id)).size, "머리: 표본 id 가 서로 다르다").toBe(604);

    const { computeAxes, SUB_AXIS_IDS, TYPE_KEYS } = await loadAxes();
    const { readJudgmentGolden } = await import("@/test-support/judgment-golden");
    const { buildResultReading } = await import("@/server/result-view/result-reading");
    const { ITEM_KEY_PATTERN, itemKeyOf, selectReactionItems } = await import("@/server/result-view/reaction-items");
    const judgmentInputs = (await readJudgmentGolden()).map((c) => c.input);
    const legacyInputs = (await readLegacyJudgmentDump()).rows.map((row) => row.input);

    const problems: string[] = [];

    // 결정성: 기준 시각을 바꿔도 유형이 바뀌지 않는다(성별 있는 표본과 지운 표본).
    const changed = await countTypeChanges(sample, BOUNDARY_REFERENCE_TIMES);
    const changedWithoutGender = await countTypeChanges(
      sample.map((person) => ({ id: person.id, input: withoutGender(person.input) })),
      BOUNDARY_REFERENCE_TIMES,
    );
    if (changed.changed.length > 0) problems.push(`유형이 바뀐 사람(성별 있음): ${changed.changed.join(" ")}`);
    if (changedWithoutGender.changed.length > 0) problems.push(`유형이 바뀐 사람(성별 없음): ${changedWithoutGender.changed.join(" ")}`);

    // 32 유형
    const coverage = typeKeyCoverage(sample);
    const missingWith = TYPE_KEYS.filter((key) => !coverage.withGender.has(key));
    const missingCombined = TYPE_KEYS.filter((key) => !coverage.combined.has(key));
    if (coverage.withGender.size !== 32 || missingWith.length > 0) problems.push(`성별 있는 집단 유형 ${coverage.withGender.size}개, 빠진 키 ${missingWith.join(" ")}`);
    if (coverage.combined.size !== 32 || missingCombined.length > 0) problems.push(`합친 표본 유형 ${coverage.combined.size}개, 빠진 키 ${missingCombined.join(" ")}`);
    if (!typeCoveragePasses(coverage)) problems.push("typeCoveragePasses 가 거짓이다");

    // 같은 입력의 축 계산이 두 번 같다.
    const repeatInputs: BirthInput[] = [...sample.slice(0, 20).map((person) => person.input), ...judgmentInputs];
    for (const input of repeatInputs) {
      if (JSON.stringify(computeAxes(input)) !== JSON.stringify(computeAxes(input))) problems.push(`computeAxes 두 번이 다르다: ${JSON.stringify(input)}`);
    }

    // 소축 ID·유형 키 집합
    if (new Set(SUB_AXIS_IDS).size !== SUB_AXIS_IDS.length) problems.push("SUB_AXIS_IDS 에 중복이 있다");
    if (new Set(TYPE_KEYS).size !== TYPE_KEYS.length) problems.push("TYPE_KEYS 에 중복이 있다");
    if (SUB_AXIS_IDS.length !== 19) problems.push(`SUB_AXIS_IDS ${SUB_AXIS_IDS.length}개`);
    if (TYPE_KEYS.length !== 32) problems.push(`TYPE_KEYS ${TYPE_KEYS.length}개`);
    const subDiff = setDiff([...SUB_AXIS_IDS], golden.SUB_AXIS_IDS);
    const typeDiff = setDiff([...TYPE_KEYS], golden.TYPE_KEYS);
    if (subDiff.added.length + subDiff.missing.length > 0) problems.push(`SUB_AXIS_IDS 바뀐 id: 더함 ${subDiff.added.join(" ")} 빠짐 ${subDiff.missing.join(" ")}`);
    if (typeDiff.added.length + typeDiff.missing.length > 0) problems.push(`TYPE_KEYS 바뀐 키: 더함 ${typeDiff.added.join(" ")} 빠짐 ${typeDiff.missing.join(" ")}`);

    // 반응 항목 키 꼴
    const { REGRESSION_FIXTURE_INPUTS } = await import("@/test-support/judgment-regression");
    const keyInputs: BirthInput[] = [
      ...judgmentInputs,
      ...legacyInputs,
      ...REGRESSION_FIXTURE_INPUTS.map((item) => item.input),
      ...sample.slice(0, 20).map((person) => person.input),
    ];
    let checkedKeys = 0;
    for (const input of keyInputs) {
      const reading = await buildResultReading(input, "ko", R0());
      for (const item of selectReactionItems(reading.personality.features)) {
        const key = itemKeyOf(item.source);
        checkedKeys += 1;
        if (!ITEM_KEY_PATTERN.test(key)) problems.push(`꼴이 틀린 항목 키 ${key} (${input.date})`);
      }
    }
    if (checkedKeys === 0) problems.push("본 반응 항목 키가 0개다");
    console.log(`TC-005 항목 키 ${checkedKeys}개를 본 입력: 판정 골든 ${judgmentInputs.length}개, L ${legacyInputs.length}개, 회귀 픽스처·표본 ${keyInputs.length - judgmentInputs.length - legacyInputs.length}개`);

    expect(problems, "구조가 바꾸기 전과 어긋난 곳").toEqual([]);
  });
});
