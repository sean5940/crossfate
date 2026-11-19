/**
 * 픽스처 결과 F 를 시험 D1 에 넣고 F 머리 단언을 하는 도움이다(테스트 계획 1절 「픽스처 결과 F」).
 *
 * - L(바꾸기 전 결과): `seedLegacyResults(db, LEGACY_SUBTYPE_RESULTS_PATH)` 로 넣는다.
 * - N(바꾼 판 결과): `fixtures` 가운데 L 의 `inputId` 에 없는 입력을 `readings` 표에 `fx-<inputId>` 로 넣는다.
 * - `expectFixtureHead` 는 F 머리 단언이다. TC-002·006·007 파일이 시험 몸체 첫머리에서 부른다. TC-001·003·004·005·008 은 쓰지 않는다.
 */

import { expect } from "vitest";

import type { BirthInput } from "@crossfate/engines";

import { R0, loadAxes, readLegacySubtypeDump, type LegacySubtypeRow } from "./heads";

type SeedDb = Parameters<typeof import("@/test-support/legacy-results").seedLegacyResults>[0];

export type FixtureKind = "subtype-trait" | "axis-only" | "undivided";

export interface FixtureResult {
  inputId: string;
  resultId: string;
  /** L 이면 바꾸기 전에 만든 결과, N 이면 바꾼 판에서 넣은 결과다. */
  origin: "L" | "N";
  input: BirthInput;
  subtypeCode: string;
  kind: FixtureKind;
}

export interface FixtureSet {
  fixtures: readonly { id: string; input: BirthInput; subtypeCode: string; kind: FixtureKind }[];
  legacyRows: readonly LegacySubtypeRow[];
  /** L 먼저 N 다음 순서다(TC-007 이 이 순서로 본다). */
  results: readonly FixtureResult[];
}

const NEW_RESULT_CREATED_AT = "2026-11-16T15:00:00.000Z";

export async function seedFixtureResults(db: SeedDb): Promise<FixtureSet> {
  const { LEGACY_SUBTYPE_RESULTS_PATH } = await import("@/test-support/subtype-regression");
  const { seedLegacyResults } = await import("@/test-support/legacy-results");
  const { subtypeKindFixtures } = await import("@/test-support/subtype-sample");

  const fixtures = await subtypeKindFixtures();
  const legacyRows = (await readLegacySubtypeDump()).rows;
  await seedLegacyResults(db, LEGACY_SUBTYPE_RESULTS_PATH);

  const byId = new Map(fixtures.map((fixture) => [fixture.id, fixture]));
  const results: FixtureResult[] = [];
  for (const row of legacyRows) {
    const fixture = byId.get(row.inputId);
    if (fixture === undefined) continue;
    results.push({ inputId: row.inputId, resultId: row.id, origin: "L", input: fixture.input, subtypeCode: fixture.subtypeCode, kind: fixture.kind });
  }
  const legacyInputIds = new Set(legacyRows.map((row) => row.inputId));
  for (const fixture of fixtures) {
    if (legacyInputIds.has(fixture.id)) continue;
    const resultId = `fx-${fixture.id}`;
    await db
      .prepare("insert into readings (id, nickname, input, created_at) values (?, ?, ?, ?)")
      .bind(resultId, null, JSON.stringify(fixture.input), NEW_RESULT_CREATED_AT)
      .run();
    results.push({ inputId: fixture.id, resultId, origin: "N", input: fixture.input, subtypeCode: fixture.subtypeCode, kind: fixture.kind });
  }
  return { fixtures, legacyRows, results };
}

/** F 머리 단언. 하나라도 어긋나면 이 TC 를 세울 수 없다(테스트 계획 1절 「F 머리 단언」). */
export async function expectFixtureHead(set: FixtureSet): Promise<void> {
  const { computeAxes, TYPE_KEYS, isDividedType, subtypeOf } = await loadAxes();
  const { SUBTYPE_CODES, subtypeCodeOf, isTypeSentenceSource } = await import("@/server/result-view/subtypes");
  const { buildResultReading } = await import("@/server/result-view/result-reading");
  const { subtypeFixtureInputs } = await import("@/test-support/subtype-sample");
  const { fixtures, legacyRows, results } = set;

  expect(new Set(fixtures.map((fixture) => fixture.id)).size, "F 머리: 픽스처 id 가 서로 다르다").toBe(fixtures.length);
  expect(fixtures.length, "F 머리: 픽스처 수가 SUBTYPE_CODES 길이 이상이다").toBeGreaterThanOrEqual(SUBTYPE_CODES.length);

  const base = subtypeFixtureInputs();
  expect(
    fixtures.slice(0, SUBTYPE_CODES.length).map(({ id, input, subtypeCode }) => ({ id, input, subtypeCode })),
    "F 머리: 앞 SUBTYPE_CODES.length 개가 subtypeFixtureInputs() 와 id·입력·subtypeCode 가 순서까지 같다",
  ).toEqual(base.map(({ id, input, subtypeCode }) => ({ id, input, subtypeCode })));
  expect(new Set(fixtures.map((fixture) => fixture.subtypeCode)), "F 머리: subtypeCode 집합이 SUBTYPE_CODES 와 같다").toEqual(new Set(SUBTYPE_CODES));
  for (const fixture of fixtures) {
    expect(subtypeCodeOf(subtypeOf(computeAxes(fixture.input))), `F 머리: ${fixture.id} 의 subtypeCode`).toBe(fixture.subtypeCode);
  }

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
  expect(fixtures.filter((fixture) => fixture.kind === "axis-only").length, "F 머리: axis-only 갈래 픽스처 수").toBeGreaterThanOrEqual(1);

  expect(legacyRows.length, "F 머리: L 행 수가 TYPE_KEYS.length 이다").toBe(TYPE_KEYS.length);
  expect(new Set(legacyRows.map((row) => row.inputId)).size, "F 머리: L 의 inputId 가 서로 다르다").toBe(legacyRows.length);
  const byId = new Map(fixtures.map((fixture) => [fixture.id, fixture]));
  for (const row of legacyRows) {
    expect(byId.get(row.inputId)?.input, `F 머리: L 행 ${row.id} 의 출생 입력이 inputId ${row.inputId} 입력과 같다`).toEqual(row.input);
  }
  expect(new Set(legacyRows.map((row) => computeAxes(row.input).typeKey)), "F 머리: L 행들의 유형 키 집합이 TYPE_KEYS 와 같다").toEqual(new Set(TYPE_KEYS));
  expect(new Set(results.map((result) => result.inputId)), "F 머리: L ∪ N 의 inputId 가 fixtures 의 id 전부다").toEqual(new Set(fixtures.map((fixture) => fixture.id)));
  expect(results.length, "F 머리: L 과 N 이 겹치지 않는다").toBe(fixtures.length);
}
