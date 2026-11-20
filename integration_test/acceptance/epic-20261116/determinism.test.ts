// @vitest-environment node
/**
 * TC-epic-20261116-005(integration): 기준 시각을 바꿔도 유형 키·세부형 코드 변화가 0이고 32 유형 시험이 통과하며
 * 소축 ID 19개·유형 키 32개가 그대로다.
 *
 * 픽스처 F·기준 파일·옛 결과 덤프는 읽지 않는다. 바꾸기 전 커밋의 목록과 더한 것·빠진 것이 없는지는 기준 파일을 읽는 TC-004 가 본다.
 * 604명 표본을 기준 시각 셋으로 여러 번 계산해 오래 걸린다. 시간 제한은 이 파일 안에서만 올린다(테스트 계획 4절).
 * 머리 단언은 「서로 다른 세부형 코드 수」 를 먼저, 「앞 20명 세부형 코드가 셈 경로와 같다」 를 그다음에 둔다.
 * 뒤의 것이 실패해도 앞의 것이 먼저 통과한 것을 같은 출력에서 볼 수 있다.
 */

import { describe, expect, it, vi } from "vitest";

import { R0, loadAxes } from "./support/heads";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));

vi.setConfig({ testTimeout: 900_000, hookTimeout: 900_000 });

describe("세부형 결정성", () => {
  it("TC-epic-20261116-005 기준 시각을 바꿔도 유형 키·세부형 코드 변화가 0이고 32 유형 시험이 통과하며 소축 ID 19개·유형 키 32개가 그대로다", async () => {
    const { syntheticSample604, BOUNDARY_REFERENCE_TIMES, withoutGender, countTypeChanges, typeKeyCoverage, typeCoveragePasses } = await import("@/test-support/timing-sample");
    const { countSubtypeChanges, subtypeSnapshot } = await import("@/test-support/subtype-sample");
    const { subtypeCodeOf } = await import("@/server/result-view/subtypes");
    const { computeAxes, subtypeOf, SUB_AXIS_IDS, TYPE_KEYS } = await loadAxes();

    // 머리 단언
    const sample = syntheticSample604();
    expect(sample, "머리: 표본 길이").toHaveLength(604);
    expect(new Set(sample.map((person) => person.id)).size, "머리: 표본 id 가 서로 다르다").toBe(604);
    const sampleNoGender = sample.map((person) => ({ id: person.id, input: withoutGender(person.input) }));
    expect(new Set(BOUNDARY_REFERENCE_TIMES.map((time) => time.getTime())).size, "머리: BOUNDARY_REFERENCE_TIMES 의 서로 다른 시각 수").toBeGreaterThanOrEqual(3);

    const codeOf = (input: (typeof sample)[number]["input"]) => subtypeCodeOf(subtypeOf(computeAxes(input)));
    const distinctCodes = new Set(sample.map((person) => codeOf(person.input)));
    expect(distinctCodes.size, "머리: 표본에서 서로 다른 세부형 코드 수가 TYPE_KEYS.length 보다 크다").toBeGreaterThan(TYPE_KEYS.length);

    const firstTwenty = sample.slice(0, 20);
    const mismatched: string[] = [];
    for (const { id, input } of firstTwenty) {
      const snapshot = await subtypeSnapshot(input, "ko", R0());
      if (snapshot.subtypeCode !== codeOf(input)) mismatched.push(`${id}(snapshot ${JSON.stringify(snapshot.subtypeCode)} / 셈 ${codeOf(input)})`);
    }
    expect(mismatched, `머리: 앞 20명 중 subtypeSnapshot 의 subtypeCode 가 셈 경로 값과 다른 표본 ${mismatched.length}명. 앞 다섯: ${mismatched.slice(0, 5).join(", ")}`).toEqual([]);

    // 동작
    const subtypeChanges = await countSubtypeChanges(sample, BOUNDARY_REFERENCE_TIMES);
    const subtypeChangesNoGender = await countSubtypeChanges(sampleNoGender, BOUNDARY_REFERENCE_TIMES);
    const typeChanges = await countTypeChanges(sample, BOUNDARY_REFERENCE_TIMES);
    const typeChangesNoGender = await countTypeChanges(sampleNoGender, BOUNDARY_REFERENCE_TIMES);
    const coverage = typeKeyCoverage(sample);
    const twice = await Promise.all(
      firstTwenty.map(async ({ id, input }) => ({
        id,
        axes: [computeAxes(input), computeAxes(input)],
        snapshots: [await subtypeSnapshot(input, "ko", R0()), await subtypeSnapshot(input, "ko", R0())],
      })),
    );

    // 관측 결과
    expect(subtypeChanges.changed, "세부형 코드나 유형 키가 바뀐 id(성별 있음)").toEqual([]);
    expect(subtypeChangesNoGender.changed, "세부형 코드나 유형 키가 바뀐 id(성별 없음)").toEqual([]);
    expect(typeChanges.changed, "유형 키가 바뀐 id(성별 있음)").toEqual([]);
    expect(typeChangesNoGender.changed, "유형 키가 바뀐 id(성별 없음)").toEqual([]);

    const missingWithGender = TYPE_KEYS.filter((typeKey) => !coverage.withGender.has(typeKey));
    const missingCombined = TYPE_KEYS.filter((typeKey) => !coverage.combined.has(typeKey));
    expect(missingWithGender, "성별 있는 집단에서 빠진 유형 키").toEqual([]);
    expect(missingCombined, "합친 집단에서 빠진 유형 키").toEqual([]);
    expect(coverage.withGender.size, "coverage.withGender 크기").toBe(TYPE_KEYS.length);
    expect(coverage.combined.size, "coverage.combined 크기").toBe(TYPE_KEYS.length);
    expect(typeCoveragePasses(coverage), "typeCoveragePasses(coverage)").toBe(true);

    for (const { id, axes, snapshots } of twice) {
      expect(axes[1], `${id} 의 두 computeAxes 결과`).toEqual(axes[0]);
      expect(snapshots[1], `${id} 의 두 subtypeSnapshot 결과`).toEqual(snapshots[0]);
    }
    expect(new Set(SUB_AXIS_IDS).size, "SUB_AXIS_IDS 중복 없는 개수").toBe(19);
    expect(SUB_AXIS_IDS.length, "SUB_AXIS_IDS 길이").toBe(19);
    expect(new Set(TYPE_KEYS).size, "TYPE_KEYS 중복 없는 개수").toBe(32);
    expect(TYPE_KEYS.length, "TYPE_KEYS 길이").toBe(32);
  });
});
