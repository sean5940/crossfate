/**
 * epic-20261116-i4 의 기준 견줌 시험(TC-002·003·008)이 함께 쓰는 상수와 읽기 도움이다(테스트 계획 1절 공통 규칙).
 *
 * - 이 모듈 안에서는 단언하지 않는다. 머리 단언은 각 시험 파일의 시험 몸체나 `beforeAll` 에서 부른다.
 * - apps/web 모듈은 함수 안에서 동적 import 한다. 시험 파일의 `vi.mock` 이 걸린 뒤에 읽히게 하려는 것이다.
 *   워크스페이스 패키지 값은 저장소 안 소스 경로로 읽는다(루트 `node_modules` 에 `@crossfate/*` 가 없다).
 */

import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import type { BirthInput } from "@crossfate/engines";

export const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../../..");

export const loadAxes = () => import("../../../../packages/axes/src/index");
export const loadAxesSubtypes = () => import("../../../../packages/axes/src/subtypes");
export const loadNarrate = () => import("../../../../packages/narrate/src/index");
export const loadTypePageFixes = () => import("../../../../packages/narrate/src/subtypes/type-page-fixes");
export const loadSubtypeSentences = () => import("../../../../packages/narrate/src/subtypes/subtype-sentences");

/** 기준 시각 R0(테스트 계획 1절). 기준 시각을 받는 함수에는 늘 인자로 넘긴다. */
export const R0 = (): Date => new Date("2026-11-17T00:00:00+09:00");

export const LOCALES = ["ko", "en"] as const;

/** 유형 페이지 다섯 절이다(화면 순서). 값은 narrate 정의와 같아야 해서 머리 단언이 `TYPE_PAGE_SECTIONS` 와 견준다. */
export const SECTIONS = ["personality", "love", "career", "wealth", "flow"] as const;
export type Section = (typeof SECTIONS)[number];

export interface SampleTypeCounts {
  /** 유형 키마다 표본 인원. 표본에 없는 유형은 담지 않는다. */
  count: Readonly<Record<string, number>>;
  /** 표본에서 2명 이상이 받은 유형 키(나눌 수 있는 대유형, `TYPE_KEYS` 순서). */
  divided: readonly string[];
  /** 표본에서 정확히 1명이 받은 유형 키(나눌 수 없는 대유형, `TYPE_KEYS` 순서). */
  undivided: readonly string[];
}

/**
 * `computeAxes(input).typeKey` 로 유형별 인원을 직접 세어 나눌 수 있는 대유형과 없는 대유형으로 나눈다(테스트 계획 1절).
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
