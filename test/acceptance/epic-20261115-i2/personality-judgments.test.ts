// @vitest-environment node
/**
 * TASK-2 몫 TC-epic-20261115-i2-002: 출처를 정한 성격 판정 값이 출처 골든과 같고 뜻이 반대인 특징 문장이 0개이며 출처 없음 성격 판정은 바꾸기 전 규칙대로다.
 *
 * 파일 머리 단언: 대조표 상수 일치(`TARGET_SYSTEMS`·`FIXED_SYSTEMS`·`DEPENDENT_SYSTEMS`), 성격 행 하나 이상,
 * 성격 행 가운데 출처와 대조할 수 있는(`match`·`mismatch`) 행 하나 이상, 대상 행의 골든 케이스 꼴, 회귀 픽스처가 골든 입력을 담음.
 * 대조 가능 행 단언은 하네스 수리 결정(2026-11-18 (1))이 더한 것이다. 이번 증분은 범위 안 15행이 모두 출처 없음이라(TASK-0a, ADR-0040 N절)
 * 여기서 assertion 으로 멈춘다. 대상이 0개라서 통과하게 쓰지 않는다. 테스트 계획의 나머지 단언은 그대로 둔다.
 */

import { describe, expect, it, vi } from "vitest";

import { NO_TARGET_JUDGMENT, loadNarrate } from "../../../integration_test/acceptance/epic-20261115-i2/support/heads";

import { areaProblems, areaRows } from "./support/judgment-area";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));

vi.setConfig({ testTimeout: 300_000 });

describe("성격 판정 골든", () => {
  it("TC-epic-20261115-i2-002 출처를 정한 성격 판정 값이 출처 골든과 같고 뜻이 반대인 특징 문장이 0개이며 출처 없음 성격 판정은 바꾸기 전 규칙대로다", async () => {
    const { JUDGMENT_AUDIT, targetSystems, fixedSystems, dependentSystems } = await loadNarrate();
    const { TARGET_SYSTEMS, FIXED_SYSTEMS, DEPENDENT_SYSTEMS } = await import("@/server/result-view/fixed-judgments");
    const { REGRESSION_FIXTURE_INPUTS } = await import("@/test-support/judgment-regression");

    // 머리 (가): 끌어낸 목록이 대조표와 같다.
    expect([...TARGET_SYSTEMS], "머리 (가): TARGET_SYSTEMS 가 targetSystems(JUDGMENT_AUDIT) 와 같다").toEqual([...targetSystems(JUDGMENT_AUDIT)]);
    expect([...FIXED_SYSTEMS], "머리 (가): FIXED_SYSTEMS 가 fixedSystems(JUDGMENT_AUDIT) 와 같다").toEqual([...fixedSystems(JUDGMENT_AUDIT)]);
    expect([...DEPENDENT_SYSTEMS], "머리 (가): DEPENDENT_SYSTEMS 가 dependentSystems(JUDGMENT_AUDIT) 와 같다").toEqual([...dependentSystems(JUDGMENT_AUDIT)]);

    const { rows, targetRows, verifiableRows, golden } = await areaRows(["personality"]);
    expect(rows.length, "머리: 성격 행 수").toBeGreaterThan(0);
    expect(
      verifiableRows.length,
      `머리: 성격 행 가운데 출처와 대조할 수 있는(match·mismatch) 행 수(성격 행 ${rows.length}개, verdict ${[...new Set(rows.map((r) => r.verdict))].join("·")}). ${NO_TARGET_JUDGMENT}`,
    ).toBeGreaterThan(0);

    // 머리 (나): 대상 성격 행마다 값별 골든 케이스와 경계 앞뒤 케이스가 있고 셈 과정이 비지 않았다.
    const headProblems: string[] = [];
    for (const row of targetRows) {
      const cases = golden.filter((c) => c.system === row.system);
      for (const value of row.values) if (!cases.some((c) => c.expectedValue === value.value)) headProblems.push(`${row.system}: 값 ${value.value} 의 골든 케이스가 없다`);
      for (const side of ["below", "above"] as const) if (!cases.some((c) => c.boundary === side)) headProblems.push(`${row.system}: boundary ${side} 케이스가 없다`);
    }
    for (const c of golden) if (c.handComputation.trim() === "") headProblems.push(`${c.id}: handComputation 이 비었다`);
    expect(headProblems, "머리 (나): 대상 성격 행 골든 케이스의 꼴").toEqual([]);

    // 머리 (다): 회귀 픽스처가 골든 입력을 모두 담는다.
    const fixtureKeys = new Set(REGRESSION_FIXTURE_INPUTS.map(({ input }) => JSON.stringify(input)));
    const allGolden = await (await import("@/test-support/judgment-golden")).readJudgmentGolden();
    expect(allGolden.filter((c) => !fixtureKeys.has(JSON.stringify(c.input))).map((c) => c.id), "머리 (다): 회귀 픽스처에 없는 골든 입력").toEqual([]);

    const problems = await areaProblems(["personality"], "personality");
    expect(problems, "성격 판정이 출처 골든·바꾸기 전 기준과 어긋난 곳").toEqual([]);
  });
});
