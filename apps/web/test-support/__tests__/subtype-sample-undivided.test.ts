// @vitest-environment node
/**
 * 세부형 표에 나눌 수 없는 대유형이 있을 때의 표본 도움 함수를 본다.
 * 지금 표에는 그런 유형이 없어 세 유형을 바꿔 끼운다. 바꾸지 않은 표는 `subtype-sample.test.ts` 가 본다.
 */
import { computeAxes } from "@crossfate/axes";
import { describe, expect, it, vi } from "vitest";

import { isDividedType } from "../../../../packages/axes/src/subtypes";
import {
  SUBTYPE_REGRESSION_PAIRS,
  subtypeCoverage,
  subtypeFixtureInputs,
  subtypeKindCounts,
  subtypeKindFixtures,
} from "../subtype-sample";
import { syntheticSample604 } from "../timing-sample";
import { NULLED_TYPE_KEYS } from "../undivided-types";

vi.mock("../../../../packages/axes/src/subtypes.generated", async (importOriginal) => {
  const { withNulledTypes } = await import("../undivided-types");
  return withNulledTypes(await importOriginal<typeof import("../../../../packages/axes/src/subtypes.generated")>());
});
vi.setConfig({ testTimeout: 60_000 });

const typeKeyOf = (input: Parameters<typeof computeAxes>[0]) => computeAxes(input).typeKey;

describe("나눌 수 없는 대유형이 있는 표", () => {
  it("그 유형은 세부형 코드 하나만 표본에 나온다", () => {
    const coverage = subtypeCoverage(syntheticSample604());

    for (const typeKey of NULLED_TYPE_KEYS) expect(Object.keys(coverage.byType[typeKey]!), typeKey).toHaveLength(1);
    expect(coverage.missing).toEqual([]);
  });

  it("그 유형의 픽스처는 유형마다 한 사람이고 undivided 갈래다", async () => {
    const undivided = (await subtypeKindFixtures()).filter((fixture) => fixture.kind === "undivided");

    expect(undivided.map((fixture) => typeKeyOf(fixture.input)).sort()).toEqual([...NULLED_TYPE_KEYS].sort());
    expect((await subtypeKindCounts(subtypeFixtureInputs())).undivided).toBe(NULLED_TYPE_KEYS.length);
  });

  it("나눌 수 없는 대유형이 든 궁합 기준 짝이 하나 이상이다", () => {
    const byId = new Map(subtypeFixtureInputs().map((fixture) => [fixture.id, fixture.input]));
    const found = SUBTYPE_REGRESSION_PAIRS.filter((pair) =>
      [pair.a, pair.b].some((id) => !isDividedType(typeKeyOf(byId.get(id)!))),
    );

    expect(found.length).toBeGreaterThanOrEqual(1);
  });
});
