// @vitest-environment node
import { computeAxes } from "@crossfate/axes";
import { beforeAll, describe, expect, it, vi } from "vitest";

import { isDividedType } from "../../../../packages/axes/src/subtypes";
import {
  diffUndivided,
  diffUnchangedReactions,
  readSubtypeRegressionBase,
  type SubtypeRegressionBase,
} from "../subtype-regression";
import { subtypeKindFixtures, type SubtypeKindFixture } from "../subtype-sample";

// 갈래를 붙이려고 픽스처 결과 읽기를 만든다. 병렬 부하에서 기본 한도를 넘길 수 있어 시험과 훅 한도를 함께 올린다.
vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

type Mutable<T> = { -readonly [K in keyof T]: Mutable<T[K]> };

let base: SubtypeRegressionBase;
let fixtures: readonly SubtypeKindFixture[];

beforeAll(async () => {
  base = await readSubtypeRegressionBase();
  fixtures = await subtypeKindFixtures();
});

/** 기준 파일 사본에서 `id` 개인 칸(ko)의 한 칸 글을 바꾼다. */
function withChanged(id: string, field: "subtypeSections" | "reactionItems"): SubtypeRegressionBase {
  const copy = structuredClone(base) as Mutable<SubtypeRegressionBase>;
  const entry = copy.personal[id]!.ko!;
  const target = field === "subtypeSections" ? entry.subtypeSections.personality[0]! : entry.reactionItems[0]!;
  target.text = `${target.text} 바뀜`;
  return copy;
}

function fixtureOf(predicate: (fixture: SubtypeKindFixture) => boolean): SubtypeKindFixture {
  const found = fixtures.find(predicate);
  if (found === undefined) throw new Error("조건에 맞는 갈래 픽스처가 없다");
  return found;
}

const undivided = () => fixtureOf((fixture) => !isDividedType(computeAxes(fixture.input).typeKey));
const ofKind = (kind: SubtypeKindFixture["kind"]) => () => fixtureOf((fixture) => fixture.kind === kind);

describe("diffUndivided", () => {
  it("기준 파일을 그대로 견주면 빈 목록이다", () => {
    expect(diffUndivided(base, structuredClone(base))).toEqual([]);
  });

  it("나눌 수 없는 대유형 픽스처의 성격 문장 한 칸을 바꾼 사본에서 그 칸의 경로를 낸다", () => {
    const { id } = undivided();

    expect(diffUndivided(base, withChanged(id, "subtypeSections"))).toEqual([`personal.${id}.ko.subtypeSections`]);
  });

  it("나눌 수 없는 대유형 픽스처의 반응 항목 한 칸을 바꾼 사본에서 그 칸의 경로를 낸다", () => {
    const { id } = undivided();

    expect(diffUndivided(base, withChanged(id, "reactionItems"))).toEqual([`personal.${id}.ko.reactionItems`]);
  });

  it("나눌 수 있는 대유형 픽스처의 성격 문장을 바꾼 사본은 보지 않아 빈 목록이다", () => {
    const { id } = ofKind("subtype-trait")();

    expect(diffUndivided(base, withChanged(id, "subtypeSections"))).toEqual([]);
  });
});

describe("diffUnchangedReactions", () => {
  it("axis-only 픽스처의 반응 항목 한 칸을 바꾼 사본에서 그 칸의 경로를 낸다", () => {
    const { id } = ofKind("axis-only")();

    expect(diffUnchangedReactions(base, withChanged(id, "reactionItems"), fixtures)).toEqual([
      `personal.${id}.ko.reactionItems`,
    ]);
  });

  it("subtype-trait 픽스처의 반응 항목 한 칸을 바꾼 사본은 보지 않아 빈 목록이다", () => {
    const { id } = ofKind("subtype-trait")();

    expect(diffUnchangedReactions(base, withChanged(id, "reactionItems"), fixtures)).toEqual([]);
  });
});
