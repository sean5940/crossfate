/**
 * 픽스처 결과 F 를 시험 D1(`sqliteD1()` 을 감싼 `fixtureDb()`)에 넣고 F 머리 단언을 하는 도움이다(테스트 계획 1절 「픽스처 결과 F」).
 *
 * - `seedFixtureResults(db)`: `subtypeKindFixtures()` 의 입력마다 `readings` 표에 `fx-<inputId>` 로 넣는다.
 *   아이디를 고정해야 해서 폼 흐름의 `createResult` 대신 그 저장 메서드가 쓰는 행과 같은 모양으로 표에 바로 넣는다(앞 증분과 같은 방식).
 * - `expectFixtureHead(fixtures)` 는 F 머리 단언이다. 이 모듈 안에서는 이 함수만 단언한다.
 */

import { expect } from "vitest";

import type { BirthInput } from "@crossfate/engines";

import { fixtureResultId, loadAxes } from "./heads";

type SeedDb = ReturnType<typeof import("@/test-support/epic-20261104/fixtures").resetFixtureDb>;

export interface FixtureEntry {
  id: string;
  input: BirthInput;
  subtypeCode: string;
  kind: "subtype-trait" | "axis-only" | "undivided";
}

export interface FixtureResult extends FixtureEntry {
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
    results.push({ ...fixture, resultId });
  }
  return { fixtures, results };
}

/** 한 번만 시험 D1 을 비우고 F 를 넣는다. 파일 안 시험이 같은 결과를 함께 쓴다. */
let seeded: ReturnType<typeof seedFixtureResults> | undefined;
export function seededFixtures(): ReturnType<typeof seedFixtureResults> {
  seeded ??= (async () => {
    const { resetFixtureDb } = await import("@/test-support/epic-20261104/fixtures");
    return seedFixtureResults(resetFixtureDb());
  })();
  return seeded;
}

/**
 * F 머리 단언이다. 하나라도 어긋나면 이 TC 를 세울 수 없다.
 * 나눌 수 있는·없는 대유형은 `SUBTYPE_SPEC[typeKey] === null` 로 가르고 픽스처의 `kind` 와 같은지 본다.
 * 나눌 수 없는 유형이 표에 하나라도 있으면 그 결과가 1개 이상이어야 하고 표에 없으면 0개여야 한다.
 */
export async function expectFixtureHead(fixtures: readonly FixtureEntry[]): Promise<void> {
  const { computeAxes, SUBTYPE_SPEC } = await loadAxes();
  expect(new Set(fixtures.map((fixture) => fixture.id)).size, "F 머리: 픽스처 id 가 서로 다르다").toBe(fixtures.length);
  const wrongKinds = fixtures
    .filter((fixture) => (SUBTYPE_SPEC[computeAxes(fixture.input).typeKey] === null) !== (fixture.kind === "undivided"))
    .map((fixture) => `${fixture.id}(kind ${fixture.kind})`);
  expect(wrongKinds, "F 머리: SUBTYPE_SPEC 로 가른 갈래와 픽스처 kind 가 다른 입력").toEqual([]);
  const undividedCount = fixtures.filter((fixture) => fixture.kind === "undivided").length;
  if (Object.values(SUBTYPE_SPEC).some((spec) => spec === null)) expect(undividedCount, "F 머리: 나눌 수 없는 대유형 결과 수").toBeGreaterThanOrEqual(1);
  else expect(undividedCount, "F 머리: 표에 나눌 수 없는 유형이 없을 때 나눌 수 없는 대유형 결과 수").toBe(0);
  expect(fixtures.filter((fixture) => fixture.kind !== "undivided").length, "F 머리: 나눌 수 있는 대유형 결과 수").toBeGreaterThanOrEqual(1);
}
