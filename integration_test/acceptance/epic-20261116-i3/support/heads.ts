/**
 * epic-20261116-i3 인수 시험이 함께 쓰는 상수와 읽기 도움이다(테스트 계획 1절 공통 규칙).
 *
 * - 이 모듈 안에서는 단언하지 않는다. 머리 단언은 각 시험 파일의 시험 몸체 첫머리에서 부른다.
 * - apps/web 모듈은 함수 안에서 동적 import 한다. jsdom 파일이 이 모듈을 가져가도 서버 모듈을 먼저 읽지 않게 하려는 것이다.
 *   워크스페이스 패키지 값은 저장소 안 소스 경로로 읽는다(루트 `node_modules` 에 `@crossfate/*` 가 없다).
 */

import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import type { BirthInput } from "@crossfate/engines";

// jsdom 환경에서는 vite 가 `new URL(<상대 경로>, import.meta.url)` 를 http 주소로 바꿔 fileURLToPath 가 던진다.
// 그래서 이 파일 경로에서 올라가 푼다.
export const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../../..");

export const loadAxes = () => import("../../../../packages/axes/src/index");
export const loadNarrate = () => import("../../../../packages/narrate/src/index");

/** 기준 시각 R0(테스트 계획 1절). 기준 시각을 받는 함수에는 늘 인자로 넘긴다. */
export const R0 = (): Date => new Date("2026-11-17T00:00:00+09:00");

export const LOCALES = ["ko", "en"] as const;
export const SECTIONS = ["personality", "wealth"] as const;

/** 결과 아이디는 `fx-<inputId>` 다(테스트 계획 1절 「픽스처 결과 F」). */
export const fixtureResultId = (inputId: string): string => `fx-${inputId}`;

export type SampleKind = "subtype-trait" | "axis-only" | "undivided";

export interface SampleTypeCounts {
  /** 유형 키마다 표본 인원. 표본에 없는 유형은 담지 않는다. */
  count: Readonly<Record<string, number>>;
  /** 표본에서 2명 이상이 받은 유형 키(나눌 수 있는 대유형, `TYPE_KEYS` 순서). */
  divided: readonly string[];
  /** 표본에서 정확히 1명이 받은 유형 키(나눌 수 없는 대유형, `TYPE_KEYS` 순서). */
  undivided: readonly string[];
}

/**
 * `computeAxes(input).typeKey` 로 유형별 인원을 직접 세어 나눌 수 있는 대유형과 없는 대유형으로 나눈다(테스트 계획 1절 「나눌 수 있는 대유형」).
 * `isDividedType` 은 부르지 않는다. 유형 수·인원 수를 기대값으로 박지 않는다.
 */
export async function sampleTypeCounts(sample: readonly { id: string; input: BirthInput }[]): Promise<SampleTypeCounts> {
  const { computeAxes, TYPE_KEYS } = await loadAxes();
  const count: Record<string, number> = {};
  for (const { input } of sample) {
    const typeKey = computeAxes(input).typeKey;
    count[typeKey] = (count[typeKey] ?? 0) + 1;
  }
  return {
    count,
    divided: TYPE_KEYS.filter((typeKey) => (count[typeKey] ?? 0) >= 2),
    undivided: TYPE_KEYS.filter((typeKey) => count[typeKey] === 1),
  };
}

export interface SampleKinds {
  counts: SampleTypeCounts;
  /** 표본 id → 갈래. */
  kindById: ReadonlyMap<string, SampleKind>;
  /** 갈래마다 표본 결과 수. */
  kindCount: Readonly<Record<SampleKind, number>>;
}

/**
 * 표본 결과마다 갈래를 가른다(테스트 계획 1절 「갈래」). `ko` 결과 읽기의 `personality.features` 를 직접 훑어
 * 출처 `system` 이 `SUBTYPE_SYSTEM` 인 문장이 있으면 `subtype-trait`, 없고 나눌 수 있는 대유형이면 `axis-only`, 나눌 수 없는 대유형이면 `undivided` 다.
 * 갈래 수를 기대값으로 박지 않는다.
 */
export async function sampleKinds(sample: readonly { id: string; input: BirthInput }[]): Promise<SampleKinds> {
  const { computeAxes } = await loadAxes();
  const { SUBTYPE_SYSTEM } = await import("@/server/result-view/subtypes");
  const { buildResultReading } = await import("@/server/result-view/result-reading");
  const counts = await sampleTypeCounts(sample);
  const undivided = new Set(counts.undivided);

  const kindById = new Map<string, SampleKind>();
  const kindCount: Record<SampleKind, number> = { "subtype-trait": 0, "axis-only": 0, undivided: 0 };
  for (const { id, input } of sample) {
    const reading = await buildResultReading(input, "ko", R0());
    const kind: SampleKind = reading.personality.features.some((sentence) => sentence.source.system === SUBTYPE_SYSTEM)
      ? "subtype-trait"
      : undivided.has(computeAxes(input).typeKey)
        ? "undivided"
        : "axis-only";
    kindById.set(id, kind);
    kindCount[kind] += 1;
  }
  return { counts, kindById, kindCount };
}
