// 시험 도움 모듈이라 운영 코드가 import 하지 않는다.
//
// 시기 축 시험이 쓰는 기준 시각·합성 표본·유형 스냅샷(ADR-0026 6절). 시각 상수 말고는 구현 전 스텁이다.
import type { E2Judgement, E3Judgement, TypeKey } from "@crossfate/axes";
import type { BirthInput } from "@crossfate/engines";
import type { Locale as AppLocale } from "@crossfate/narrate";

/** 2026-09-06 0시(한국 시간). 기존 시험이 기준 시각 인자로 넘긴다. */
export const REFERENCE_TIME_2026_09_06: Date = new Date("2026-09-06T00:00:00+09:00");

/** 2026-09-06·2027-01-01·2031-01-01 각 0시(한국 시간). */
export const BOUNDARY_REFERENCE_TIMES: readonly [Date, Date, Date] = [
  REFERENCE_TIME_2026_09_06,
  new Date("2027-01-01T00:00:00+09:00"),
  new Date("2031-01-01T00:00:00+09:00"),
];

export function syntheticSample604(): readonly { id: string; input: BirthInput }[] {
  return [];
}

export function withoutGender(input: BirthInput): BirthInput {
  return input;
}

export interface TypeSnapshot {
  typeKey: TypeKey;
  typeName: string;
  e2: E2Judgement;
  e3: E3Judgement;
}

export async function typeSnapshot(input: BirthInput, locale: AppLocale, referenceTime: Date): Promise<TypeSnapshot> {
  void input;
  void locale;
  void referenceTime;
  return {
    typeKey: "",
    typeName: "",
    e2: { axis: "E2", value: 0, band: "early", score: 0, basis: { lifeCycles: [0, 0, 0] } },
    e3: { axis: "E3", value: 0, basis: { lifeCycles: [0, 0, 0] } },
  };
}

export async function countTypeChanges(
  sample: readonly { id: string; input: BirthInput }[],
  times: readonly Date[],
): Promise<{ changed: readonly string[] }> {
  void sample;
  void times;
  return { changed: ["stub"] };
}

export function distinctTypeKeys(sample: readonly { input: BirthInput }[]): Set<TypeKey> {
  void sample;
  return new Set();
}
