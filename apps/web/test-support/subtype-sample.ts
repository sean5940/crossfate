// 시험 도움 모듈이라 운영 코드가 import 하지 않는다.
//
// 세부형 표본 셈·픽스처·갈래 셈(ADR-0039 2.8·6절). `reading.subtype` 칸이 생기기 전에도 같은 값을 내도록
// 갈래는 `subtypeKindOfFeatures(isDividedType(...), features)` 로 낸다(`context/TASK-0a.md` 7절 10).
// `dump-subtype-regression` 스크립트가 Node 로 직접 읽으므로 새 모듈은 상대 경로로 가져온다.
import { TYPE_KEYS, computeAxes, type TypeKey } from "@crossfate/axes";
import type { BirthInput } from "@crossfate/engines";
import type { Locale as AppLocale } from "@crossfate/narrate";

import { isDividedType, subtypeOf } from "../../../packages/axes/src/subtypes";
import { buildResultReading } from "../server/result-view/result-reading";
import { subtypeKindOfFeatures, type SubtypeResultKind } from "../server/result-view/subtype-reading";
import { SUBTYPE_CODES, subtypeCodeOf, type SubtypeCode } from "../server/result-view/subtypes";
import { REGRESSION_REFERENCE_TIME } from "./judgment-regression";
import { syntheticSample604 } from "./timing-sample";

export interface SubtypeCoverage {
  /** 유형 키마다 표본이 받은 세부형 코드와 그 인원. 표본 0명인 코드는 담지 않는다. */
  byType: Readonly<Record<TypeKey, Readonly<Record<SubtypeCode, number>>>>;
  /** `SUBTYPE_CODES` 가운데 표본 0명인 코드(`SUBTYPE_CODES` 순서). */
  missing: readonly SubtypeCode[];
  /** 표본에서 받은 사람이 정확히 1명인 유형 키(`TYPE_KEYS` 순서). */
  singletonTypes: readonly TypeKey[];
}

export function subtypeCoverage(sample: readonly { id: string; input: BirthInput }[]): SubtypeCoverage {
  const byType: Record<TypeKey, Record<SubtypeCode, number>> = Object.fromEntries(
    TYPE_KEYS.map((typeKey) => [typeKey, {}]),
  );
  for (const { input } of sample) {
    const subtype = subtypeOf(computeAxes(input));
    const code = subtypeCodeOf(subtype);
    const counts = byType[subtype.typeKey]!;
    counts[code] = (counts[code] ?? 0) + 1;
  }

  const seen = new Set(Object.values(byType).flatMap((counts) => Object.keys(counts)));
  return {
    byType,
    missing: SUBTYPE_CODES.filter((code) => !seen.has(code)),
    singletonTypes: TYPE_KEYS.filter(
      (typeKey) => Object.values(byType[typeKey]!).reduce((sum, count) => sum + count, 0) === 1,
    ),
  };
}

/** `SUBTYPE_CODES` 마다 합성 604명 표본에서 그 코드를 받은 id 순 첫 사람이다. 표본에 없는 코드는 건너뛴다. */
export function subtypeFixtureInputs(): readonly { id: string; input: BirthInput; subtypeCode: SubtypeCode }[] {
  const first = new Map<SubtypeCode, { id: string; input: BirthInput }>();
  for (const person of syntheticSample604()) {
    const code = subtypeCodeOf(subtypeOf(computeAxes(person.input)));
    if (!first.has(code)) first.set(code, person);
  }
  return SUBTYPE_CODES.flatMap((code) => {
    const person = first.get(code);
    return person === undefined ? [] : [{ id: person.id, input: person.input, subtypeCode: code }];
  });
}

export interface SubtypeKindFixture {
  id: string;
  input: BirthInput;
  subtypeCode: SubtypeCode;
  kind: SubtypeResultKind;
}

/** 문장을 바꾸기 전 `ko` 결과 읽기의 성격 특징으로 갈래를 낸다. 기준 시각은 `2026-11-17T00:00:00+09:00` 이다. */
async function kindOf(input: BirthInput): Promise<SubtypeResultKind> {
  const { features } = (await buildResultReading(input, "ko", REGRESSION_REFERENCE_TIME)).personality;
  return subtypeKindOfFeatures(isDividedType(computeAxes(input).typeKey), features);
}

/**
 * `subtypeFixtureInputs()` 순서 그대로 갈래를 붙인다. 그 안에 `subtype-trait` 나 `axis-only` 가 없으면
 * 합성 604명에서 id 순으로 그 갈래의 첫 사람을 끝에 덧붙인다(갈래마다 최대 하나). 표본에 없으면 덧붙이지 않는다.
 */
export async function subtypeKindFixtures(): Promise<readonly SubtypeKindFixture[]> {
  const fixtures: SubtypeKindFixture[] = [];
  for (const base of subtypeFixtureInputs()) fixtures.push({ ...base, kind: await kindOf(base.input) });

  for (const kind of ["subtype-trait", "axis-only"] as const) {
    if (fixtures.some((fixture) => fixture.kind === kind)) continue;
    for (const person of syntheticSample604()) {
      if ((await kindOf(person.input)) !== kind) continue;
      fixtures.push({
        id: person.id,
        input: person.input,
        subtypeCode: subtypeCodeOf(subtypeOf(computeAxes(person.input))),
        kind,
      });
      break;
    }
  }
  return fixtures;
}

/** 표본의 갈래별 결과 수다. */
export async function subtypeKindCounts(
  sample: readonly { id: string; input: BirthInput }[],
): Promise<Readonly<Record<SubtypeResultKind, number>>> {
  const counts: Record<SubtypeResultKind, number> = { "subtype-trait": 0, "axis-only": 0, undivided: 0 };
  for (const { input } of sample) counts[await kindOf(input)] += 1;
  return counts;
}

/**
 * 운영 결과 읽기 경로(`buildResultReading`)를 그 기준 시각으로 돌려 유형 키와 세부형 코드를 낸다.
 * 세부형 코드는 결과 읽기의 `subtype.code` 그대로다. 그 칸이 빈 문자열인 동안에는 빈 문자열을 낸다.
 */
export async function subtypeSnapshot(
  input: BirthInput,
  locale: AppLocale,
  referenceTime: Date,
): Promise<{ typeKey: TypeKey; subtypeCode: SubtypeCode }> {
  const reading = await buildResultReading(input, locale, referenceTime);
  return { typeKey: reading.typeKey, subtypeCode: reading.subtype.code };
}

/** 사람마다 기준 시각을 바꿔 가며 유형 키나 세부형 코드가 하나라도 달라진 사람의 id 를 모은다. */
export async function countSubtypeChanges(
  sample: readonly { id: string; input: BirthInput }[],
  times: readonly Date[],
): Promise<{ changed: readonly string[] }> {
  const changed: string[] = [];
  for (const person of sample) {
    const typeKeys = new Set<TypeKey>();
    const codes = new Set<SubtypeCode>();
    for (const at of times) {
      const snapshot = await subtypeSnapshot(person.input, "ko", at);
      typeKeys.add(snapshot.typeKey);
      codes.add(snapshot.subtypeCode);
    }
    if (typeKeys.size > 1 || codes.size > 1) changed.push(person.id);
  }
  return { changed };
}

const fixtureIdByCode = new Map(subtypeFixtureInputs().map((fixture) => [fixture.subtypeCode, fixture.id]));

function fixtureIdOf(typeKey: TypeKey, n: 1 | 2): string {
  const code = subtypeCodeOf({ typeKey, n });
  const id = fixtureIdByCode.get(code);
  if (id === undefined) throw new Error(`표본에 없는 세부형 코드라 궁합 기준 짝을 만들 수 없다: ${code}`);
  return id;
}

const DIVIDED_TYPE_KEYS = TYPE_KEYS.filter(isDividedType);
const UNDIVIDED_TYPE_KEYS = TYPE_KEYS.filter((typeKey) => !isDividedType(typeKey));

/**
 * 궁합 기준 짝이다. `a`·`b` 는 `subtypeFixtureInputs()` 의 id 다. 서로 다른 대유형 짝 둘, 같은 대유형 두 세부형 짝,
 * 나눌 수 없는 대유형이 든 짝을 섞는다. 나눌 수 없는 대유형이 없으면 그 자리에 다른 나눌 수 있는 대유형을 쓴다.
 */
export const SUBTYPE_REGRESSION_PAIRS: readonly { id: string; a: string; b: string }[] = [
  { id: "p01", a: fixtureIdOf(DIVIDED_TYPE_KEYS[0]!, 1), b: fixtureIdOf(DIVIDED_TYPE_KEYS[1]!, 1) },
  { id: "p02", a: fixtureIdOf(DIVIDED_TYPE_KEYS[0]!, 1), b: fixtureIdOf(DIVIDED_TYPE_KEYS[0]!, 2) },
  { id: "p03", a: fixtureIdOf(UNDIVIDED_TYPE_KEYS[0] ?? DIVIDED_TYPE_KEYS[5]!, 1), b: fixtureIdOf(DIVIDED_TYPE_KEYS[2]!, 2) },
  { id: "p04", a: fixtureIdOf(DIVIDED_TYPE_KEYS[3]!, 2), b: fixtureIdOf(DIVIDED_TYPE_KEYS[4]!, 1) },
];
