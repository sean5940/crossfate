// @vitest-environment node
/**
 * TC-033·034: 배포 전제. 합성 표본 604명을 운영 결과 읽기 경로로 여러 번 돌린다.
 * 파일 이름의 `task2` 는 처음 쓴 때 이름 그대로이고 이 TC 를 가진 task 는 TASK-11 이다.
 *
 * 033 은 604명 × 세 기준 시각 × 성별 있음·없음 두 집단을 본다. 1절 「화면 유형 이름」 머리 단언은 033 몸체 첫머리에서만 부른다(034 를 묶지 않는다).
 * 034 는 성별을 넣은 집단과 두 집단을 합친 표본의 유형 키 집합을 본다. 성별을 지운 집단의 크기는 단언하지 않는다(TC-035 가 기록을 본다).
 * 시간 제한은 이 파일 안에서 정한다(job 명령에 인자를 더하지 않는다). 실행기 속도로 흔들려도 기준을 늘리지 않는다.
 * 034 는 기록 줄(`TIMING_TYPE_COVERAGE …`)·기록 파일·유형 키별 인원을 coverage 단언보다 먼저 남긴다. 쏠림은 기준이 아니고 기록이다.
 */

import { beforeEach, describe, expect, it, vi } from "vitest";

import type { BirthInput } from "@crossfate/engines";

import { loadAxes, loadNarrate } from "./support/axes-access";
import { R0, withoutGender as independentWithoutGender } from "./support/fixtures";
import { assertBoundaryReferenceTimes, assertShownTypeNameHead, once } from "./support/headers";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));

vi.setConfig({ testTimeout: 300_000, hookTimeout: 300_000 });

const headers = once(assertBoundaryReferenceTimes);

beforeEach(() => headers());

describe("TASK-2 배포 전제 604명 표본", () => {
  it("TC-e2-e3-54-23-033 604명 표본을 세 기준 시각으로 돌리면 유형이 바뀐 사람이 0명이다", async () => {
    await assertShownTypeNameHead();

    const { BOUNDARY_REFERENCE_TIMES, countTypeChanges, syntheticSample604, typeSnapshot } = await import("@/test-support/timing-sample");
    const { buildResultReading } = await import("@/server/result-view/result-reading");
    const { TYPE_KEYS, shownTypeName, typeNamePrefix } = await loadNarrate();
    const { splitCountOf } = await loadAxes();

    const sample = syntheticSample604();
    expect(sample.length, "합성 표본 인원").toBe(604);
    expect(new Set(sample.map((person) => person.id)).size, "서로 다른 id 수").toBe(604);

    // 거짓 통과를 막는다. 앞 20명 가운데 기준 시각이 올해 운세 칸까지 흘러가는 사람이 하나 이상 있어야 한다.
    const yearFortuneVaries: boolean[] = [];
    for (const person of sample.slice(0, 20)) {
      const readings = await Promise.all(BOUNDARY_REFERENCE_TIMES.map((at) => buildResultReading(person.input, "ko", at)));
      yearFortuneVaries.push(new Set(readings.map((reading) => JSON.stringify(reading.yearFortune))).size >= 2);
    }
    expect(yearFortuneVaries.some(Boolean), "기준 시각에 따라 올해 운세 칸이 달라지는 사람").toBe(true);

    // countTypeChanges 가 견주는 「유형 이름」 이 화면에 보이는 이름인지 첫 사람으로 본다(ADR-0026 2.11).
    const first = sample[0];
    const firstSnapshot = first === undefined ? undefined : await typeSnapshot(first.input, "ko", BOUNDARY_REFERENCE_TIMES[0]);
    expect(TYPE_KEYS, "첫 사람의 유형 키").toContain(firstSnapshot?.typeKey);
    expect(firstSnapshot?.shownTypeName, "첫 사람의 화면 유형 이름").toBe(
      first === undefined || firstSnapshot === undefined ? null : shownTypeName(firstSnapshot.typeKey, splitCountOf(first.input), "ko"),
    );

    // 기록이지 기준이 아니다.
    const prefixed = sample.filter((person) => typeNamePrefix(splitCountOf(person.input), "ko") !== null).length;
    console.log(`TC-e2-e3-54-23-033 앞말이 붙는 표본 인원 ${prefixed}/${sample.length}`);

    const withGender = await countTypeChanges(sample, BOUNDARY_REFERENCE_TIMES);
    const stripped = await countTypeChanges(
      sample.map((person) => ({ id: person.id, input: independentWithoutGender(person.input) })),
      BOUNDARY_REFERENCE_TIMES,
    );

    expect(withGender.changed, "성별을 넣은 집단에서 유형이 바뀐 사람의 id").toEqual([]);
    expect(stripped.changed, "성별을 지운 집단에서 유형이 바뀐 사람의 id").toEqual([]);
  });

  it("TC-e2-e3-54-23-034 성별을 넣은 집단과 두 집단을 합친 표본에서 각각 유형 키 32개가 나온다", async () => {
    const {
      distinctTypeKeys,
      formatTypeCoverageRecord,
      syntheticSample604,
      typeCoveragePasses,
      typeKeyCoverage,
      typeSnapshot,
      withoutGender,
      writeTypeCoverageRecord,
    } = await import("@/test-support/timing-sample");
    const { TYPE_KEYS } = await loadNarrate();

    // 표본 전제. coverage 를 셈하기 전에 본다.
    const sample = syntheticSample604();
    expect(sample.length, "합성 표본 인원").toBe(604);
    expect(new Set(sample.map((person) => person.id)).size, "서로 다른 id 수").toBe(604);
    expect(
      sample.every((person) => person.input.gender !== undefined),
      "모든 입력에 성별이 있다",
    ).toBe(true);

    const strippedInputs: BirthInput[] = sample.map((person) => withoutGender(person.input));
    sample.forEach((person, index) => {
      const stripped = strippedInputs[index];
      expect(stripped !== undefined && "gender" in stripped, `${person.id} 의 성별을 지운 입력에 성별 칸`).toBe(false);
      // 생년월일·출생 시각·출생지는 그대로다. 성별만 뺀 독립 사본과 통째로 견준다.
      expect(stripped, `${person.id} 의 성별을 지운 입력`).toEqual(independentWithoutGender(person.input));
    });

    const coverage = typeKeyCoverage(sample);

    // 기록 줄과 기록 파일은 coverage 를 견주는 단언보다 먼저 낸다. 아래 단언이 실패해도 시험 출력에 남는다.
    console.log(formatTypeCoverageRecord(coverage));
    await writeTypeCoverageRecord(coverage);

    // 유형 키별 인원(세 묶음)도 같은 자리에서 남긴다. 쏠림은 기준이 아니고 기록이다.
    const countsOf = async (inputs: readonly BirthInput[]): Promise<Map<string, number>> => {
      const counts = new Map<string, number>();
      for (const input of inputs) {
        const { typeKey } = await typeSnapshot(input, "ko", R0());
        counts.set(typeKey, (counts.get(typeKey) ?? 0) + 1);
      }
      return counts;
    };
    const withGenderCounts = await countsOf(sample.map((person) => person.input));
    const withoutGenderCounts = await countsOf(strippedInputs);
    const combinedCounts = new Map(withGenderCounts);
    for (const [key, count] of withoutGenderCounts) combinedCounts.set(key, (combinedCounts.get(key) ?? 0) + count);
    for (const [name, counts] of [
      ["성별을 넣은 집단", withGenderCounts],
      ["성별을 지운 집단", withoutGenderCounts],
      ["두 집단을 합친 표본", combinedCounts],
    ] as const) {
      console.info(`TC-e2-e3-54-23-034 ${name} 유형 키별 인원`, JSON.stringify(Object.fromEntries([...counts].sort())));
    }

    // 셈이 운영 경로(distinctTypeKeys)와 같은지 본다.
    expect([...coverage.withGender].sort(), "coverage.withGender 와 distinctTypeKeys(표본)").toEqual([...distinctTypeKeys(sample)].sort());
    expect(
      [...coverage.withoutGender].sort(),
      "coverage.withoutGender 와 distinctTypeKeys(성별을 지운 표본)",
    ).toEqual([...distinctTypeKeys(sample.map((person) => ({ input: withoutGender(person.input) })))].sort());
    expect(
      [...coverage.combined].sort(),
      "coverage.combined 와 withGender ∪ withoutGender",
    ).toEqual([...new Set([...coverage.withGender, ...coverage.withoutGender])].sort());

    // 기준: 성별을 넣은 집단과 합친 표본이 각각 32. 성별을 지운 집단의 크기는 단언하지 않는다(TC-035).
    const expected = [...TYPE_KEYS].sort();
    for (const [name, found] of [
      ["성별을 넣은 집단", coverage.withGender],
      ["두 집단을 합친 표본", coverage.combined],
    ] as const) {
      expect(
        TYPE_KEYS.filter((key) => !found.has(key)),
        `${name} 에서 나오지 않은 유형 키`,
      ).toEqual([]);
      expect(found.size, `${name} 의 유형 키 수`).toBe(32);
      expect([...found].sort(), `${name} 의 유형 키 집합`).toEqual(expected);
    }
    expect(typeCoveragePasses(coverage), "typeCoveragePasses(coverage)").toBe(true);
  });
});
