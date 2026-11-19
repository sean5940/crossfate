// @vitest-environment node
import { TYPE_KEYS, computeAxes } from "@crossfate/axes";
import { describe, expect, it, vi } from "vitest";

import { SUBTYPES_PER_TYPE, SUBTYPE_SPEC, isDividedType } from "../../../../packages/axes/src/subtypes";
import { buildResultReading } from "../../server/result-view/result-reading";
import { subtypeResultKindOf } from "../../server/result-view/subtype-reading";
import { SUBTYPE_CODES } from "../../server/result-view/subtypes";
import { REGRESSION_REFERENCE_TIME } from "../judgment-regression";
import {
  SUBTYPE_REGRESSION_PAIRS,
  subtypeCoverage,
  subtypeFixtureInputs,
  subtypeKindCounts,
  subtypeKindFixtures,
} from "../subtype-sample";
import { syntheticSample604 } from "../timing-sample";

// 합성 표본 604명의 결과 읽기를 여러 번 만든다. 병렬 부하에서 기본 한도를 넘길 수 있어 시험과 훅 한도를 함께 올린다.
vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

const typeKeyOf = (input: Parameters<typeof computeAxes>[0]) => computeAxes(input).typeKey;

describe("subtypeCoverage", () => {
  it("subtype spec covers sample", () => {
    const coverage = subtypeCoverage(syntheticSample604());

    const nullTypes = TYPE_KEYS.filter((typeKey) => SUBTYPE_SPEC[typeKey] === null);
    expect([...coverage.singletonTypes]).toEqual(nullTypes);
    for (const typeKey of TYPE_KEYS) {
      const codes = Object.keys(coverage.byType[typeKey]!);
      expect(codes, typeKey).toHaveLength(SUBTYPE_SPEC[typeKey] === null ? 1 : SUBTYPES_PER_TYPE);
    }
    expect(coverage.missing).toEqual([]);
  });

  it("표본이 한 명이면 그 사람이 받은 유형이 singletonTypes 에 들고 나머지 세부형 코드가 모두 missing 이다", () => {
    const [person] = syntheticSample604();

    const coverage = subtypeCoverage([person!]);

    expect(coverage.singletonTypes).toEqual([typeKeyOf(person!.input)]);
    expect(coverage.missing).toHaveLength(SUBTYPE_CODES.length - 1);
  });

  it("같은 세부형을 받은 사람이 두 명이면 그 유형은 singletonTypes 에 들지 않는다", () => {
    const [person] = syntheticSample604();

    const coverage = subtypeCoverage([
      { id: "a", input: person!.input },
      { id: "b", input: person!.input },
    ]);

    expect(coverage.singletonTypes).toEqual([]);
    expect(Object.values(coverage.byType[typeKeyOf(person!.input)]!)).toEqual([2]);
  });
});

describe("subtypeFixtureInputs", () => {
  it("길이와 코드 순서가 SUBTYPE_CODES 와 같고 id 가 서로 다르다", () => {
    const fixtures = subtypeFixtureInputs();

    expect(fixtures.map((fixture) => fixture.subtypeCode)).toEqual([...SUBTYPE_CODES]);
    expect(new Set(fixtures.map((fixture) => fixture.id)).size).toBe(fixtures.length);
  });

  it("나눌 수 없는 대유형의 픽스처는 그 유형을 받은 한 사람이다", () => {
    const undividedTypes = TYPE_KEYS.filter((typeKey) => !isDividedType(typeKey));

    for (const typeKey of undividedTypes) {
      const owners = subtypeFixtureInputs().filter((fixture) => typeKeyOf(fixture.input) === typeKey);
      expect(owners, typeKey).toHaveLength(1);
    }
  });
});

describe("subtypeKindFixtures", () => {
  it("앞 SUBTYPE_CODES 개는 subtypeFixtureInputs 와 같고 subtype-trait 와 axis-only 가 각각 하나 이상이다", async () => {
    const fixtures = await subtypeKindFixtures();
    const base = subtypeFixtureInputs();

    expect(fixtures.length).toBeGreaterThanOrEqual(SUBTYPE_CODES.length);
    expect(fixtures.slice(0, SUBTYPE_CODES.length).map(({ id, subtypeCode }) => ({ id, subtypeCode }))).toEqual(
      base.map(({ id, subtypeCode }) => ({ id, subtypeCode })),
    );
    expect(fixtures.filter((fixture) => fixture.kind === "subtype-trait").length).toBeGreaterThanOrEqual(1);
    expect(fixtures.filter((fixture) => fixture.kind === "axis-only").length).toBeGreaterThanOrEqual(1);
  });

  it("나눌 수 없는 대유형의 픽스처만 undivided 갈래다", async () => {
    for (const fixture of await subtypeKindFixtures()) {
      expect(fixture.kind === "undivided", fixture.id).toBe(!isDividedType(typeKeyOf(fixture.input)));
    }
  });

  it("subtypeKindCounts 는 픽스처 갈래를 갈래마다 센 수와 같다", async () => {
    const fixtures = await subtypeKindFixtures();

    const counts = await subtypeKindCounts(fixtures);

    const tally = { "subtype-trait": 0, "axis-only": 0, undivided: 0 };
    for (const fixture of fixtures) tally[fixture.kind] += 1;
    expect(counts).toEqual(tally);
  });

  // 604명의 결과 읽기를 세 번씩 만든다.
  it("604명 표본의 갈래별 수는 결과 읽기의 갈래로 센 수와 같고 세부형 문장을 끈 읽기로 세도 같다", { timeout: 600_000 }, async () => {
    const sample = syntheticSample604();
    const byReading = { "subtype-trait": 0, "axis-only": 0, undivided: 0 };
    const byPlainReading = { "subtype-trait": 0, "axis-only": 0, undivided: 0 };
    for (const { input } of sample) {
      byReading[subtypeResultKindOf(await buildResultReading(input, "ko", REGRESSION_REFERENCE_TIME))] += 1;
      byPlainReading[
        subtypeResultKindOf(await buildResultReading(input, "ko", REGRESSION_REFERENCE_TIME, { subtypeSentences: false }))
      ] += 1;
    }

    const counts = await subtypeKindCounts(sample);

    expect(counts).toEqual(byReading);
    expect(counts).toEqual(byPlainReading);
    // 세 갈래가 모두 나와야 갈래 하나로 몰리는 잘못을 잡는다.
    expect(Object.values(counts).every((count) => count > 0)).toBe(true);
  });
});

describe("SUBTYPE_REGRESSION_PAIRS", () => {
  const byId = new Map(subtypeFixtureInputs().map((fixture) => [fixture.id, fixture]));
  const pairs = SUBTYPE_REGRESSION_PAIRS.map((pair) => ({
    ...pair,
    a: byId.get(pair.a),
    b: byId.get(pair.b),
  }));

  it("짝의 두 id 가 모두 subtypeFixtureInputs 의 id 이고 짝 id 가 서로 다르다", () => {
    for (const pair of pairs) {
      expect(pair.a, `${pair.id} a`).toBeDefined();
      expect(pair.b, `${pair.id} b`).toBeDefined();
      expect(pair.a?.id).not.toBe(pair.b?.id);
    }
    expect(new Set(SUBTYPE_REGRESSION_PAIRS.map((pair) => pair.id)).size).toBe(SUBTYPE_REGRESSION_PAIRS.length);
  });

  it("서로 다른 대유형 짝이 하나 이상이다", () => {
    const found = pairs.filter((pair) => typeKeyOf(pair.a!.input) !== typeKeyOf(pair.b!.input));

    expect(found.length).toBeGreaterThanOrEqual(1);
  });

  it("같은 대유형의 두 세부형 짝이 하나 이상이다", () => {
    const found = pairs.filter(
      (pair) =>
        typeKeyOf(pair.a!.input) === typeKeyOf(pair.b!.input) &&
        isDividedType(typeKeyOf(pair.a!.input)) &&
        pair.a!.subtypeCode !== pair.b!.subtypeCode,
    );

    expect(found.length).toBeGreaterThanOrEqual(1);
  });

  it("나눌 수 없는 대유형이 든 짝이 하나 이상이다", () => {
    const found = pairs.filter(
      (pair) => !isDividedType(typeKeyOf(pair.a!.input)) || !isDividedType(typeKeyOf(pair.b!.input)),
    );

    expect(found.length).toBeGreaterThanOrEqual(1);
  });
});
