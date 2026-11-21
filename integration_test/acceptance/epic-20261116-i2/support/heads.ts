/**
 * epic-20261116-i2 인수 시험이 함께 쓰는 상수와 읽기 도움이다(테스트 계획 1절 공통 규칙).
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

/** 이 에픽 Key 둘(레지스트리 값에서 `uxkey:` 를 뗀 값). TC-005 파일 머리에서만 `typePageUxKey` 와 견준다. */
export const TYPE_PAGE_KEYS = {
  personality_section: "ux.epic_20261116_i2.02.personality_section",
  wealth_section: "ux.epic_20261116_i2.02.wealth_section",
} as const;

export interface SampleTypeCounts {
  /** 유형 키마다 표본 인원. 표본에 없는 유형은 담지 않는다. */
  count: Readonly<Record<string, number>>;
  /** 표본에서 2명 이상이 받은 유형 키(나눌 수 있는 대유형, `TYPE_KEYS` 순서). */
  divided: readonly string[];
  /** 표본에서 정확히 1명이 받은 유형 키(나눌 수 없는 대유형, `TYPE_KEYS` 순서). */
  undivided: readonly string[];
}

/**
 * `computeAxes(input).typeKey` 로 유형별 인원을 직접 세어 나눌 수 있는 대유형과 없는 대유형으로 나눈다(PRD 2절 정의).
 * `isDividedType` 은 부르지 않는다.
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
