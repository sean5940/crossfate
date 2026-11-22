/**
 * 픽스처 결과 F 를 시험 D1 에 넣고 F 머리 단언을 하는 도움이다(테스트 계획 1절 「픽스처 결과 F」).
 *
 * - `seedFixtureResults(db)`: `subtypeKindFixtures()` 의 입력마다 `readings` 표에 `fx-<inputId>` 로 넣는다.
 *   아이디를 고정해야 해서 폼 흐름의 `createResult` 대신 그 저장 메서드가 쓰는 행과 같은 모양으로 표에 바로 넣는다
 *   (앞 증분 시험 도움과 같은 방식). 시험 D1 은 `resetFixtureDb()` 가 돌려준 `sqliteD1()` 기반 DB 다.
 * - `expectFixtureHead(fixtures)` 는 F 머리 단언이다. F 를 갈래별로 견주는 TC 가 시험 몸체 첫머리에서 부른다.
 * - 이 모듈 안에서는 `expectFixtureHead` 만 단언한다.
 */

import { expect } from "vitest";

import type { BirthInput } from "@crossfate/engines";

import { R0, fixtureResultId, loadAxes, type SampleKind } from "./heads";

type SeedDb = ReturnType<typeof import("@/test-support/epic-20261104/fixtures").resetFixtureDb>;

export type FixtureKind = SampleKind;

export interface FixtureEntry {
  id: string;
  input: BirthInput;
  subtypeCode: string;
  kind: FixtureKind;
}

export interface FixtureResult extends FixtureEntry {
  inputId: string;
  resultId: string;
}

const CREATED_AT = "2026-11-16T15:00:00.000Z";

export async function seedFixtureResults(db: SeedDb): Promise<{ fixtures: readonly FixtureEntry[]; results: readonly FixtureResult[] }> {
  const { subtypeKindFixtures } = await import("@/test-support/subtype-sample");
  const fixtures = await subtypeKindFixtures();
  const results: FixtureResult[] = [];
  for (const fixture of fixtures) {
    const resultId = fixtureResultId(fixture.id);
    await db
      .prepare("insert into readings (id, nickname, input, created_at) values (?, ?, ?, ?)")
      .bind(resultId, null, JSON.stringify(fixture.input), CREATED_AT)
      .run();
    results.push({ ...fixture, inputId: fixture.id, resultId });
  }
  return { fixtures, results };
}

/** F 머리 단언. 하나라도 어긋나면 이 TC 를 세울 수 없다. */
export async function expectFixtureHead(fixtures: readonly FixtureEntry[]): Promise<void> {
  const { computeAxes, isDividedType } = await loadAxes();
  const { SUBTYPE_CODES, isTypeSentenceSource } = await import("@/server/result-view/subtypes");
  const { buildResultReading } = await import("@/server/result-view/result-reading");
  const { subtypeFixtureInputs } = await import("@/test-support/subtype-sample");

  expect(new Set(fixtures.map((fixture) => fixture.id)).size, "F 머리: 픽스처 id 가 서로 다르다").toBe(fixtures.length);
  expect(fixtures.length, "F 머리: 픽스처 수가 SUBTYPE_CODES 길이 이상이다").toBeGreaterThanOrEqual(SUBTYPE_CODES.length);

  const base = subtypeFixtureInputs();
  expect(
    fixtures.slice(0, SUBTYPE_CODES.length).map(({ id, input, subtypeCode }) => ({ id, input, subtypeCode })),
    "F 머리: 앞 SUBTYPE_CODES.length 개가 subtypeFixtureInputs() 와 id·입력·subtypeCode 가 순서까지 같다",
  ).toEqual(base.map(({ id, input, subtypeCode }) => ({ id, input, subtypeCode })));

  const wrongKinds: string[] = [];
  for (const fixture of fixtures) {
    const plain = await buildResultReading(fixture.input, "ko", R0(), { subtypeSentences: false });
    const kind: FixtureKind = !isDividedType(computeAxes(fixture.input).typeKey)
      ? "undivided"
      : plain.personality.features.some(({ source }) => isTypeSentenceSource(source, "personality"))
        ? "subtype-trait"
        : "axis-only";
    if (kind !== fixture.kind) wrongKinds.push(`${fixture.id}(시험 ${kind} / 픽스처 ${fixture.kind})`);
  }
  expect(wrongKinds, "F 머리: 시험이 직접 낸 갈래와 픽스처 kind 가 다른 입력").toEqual([]);
  expect(fixtures.filter((fixture) => fixture.kind === "subtype-trait").length, "F 머리: subtype-trait 갈래 픽스처 수").toBeGreaterThanOrEqual(1);
  expect(fixtures.filter((fixture) => fixture.kind === "axis-only").length, "F 머리: axis-only 갈래 픽스처 수").toBeGreaterThanOrEqual(2);
}
