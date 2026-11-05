/**
 * 시기 축(E2·E3) 문구. 구현 전 스텁이라 문구 상수는 비어 있다.
 */

import type { TimingBand, TypeKey } from "@crossfate/axes";

/** 지원 로캘이 늘면 넓힌다. */
export type NarrateLocale = "ko" | "en";

export const TIMING_SENTENCES: Readonly<
  Record<NarrateLocale, Readonly<Record<TimingBand, string>>>
> = {
  ko: { early: "", mid: "", late: "" },
  en: { early: "", mid: "", late: "" },
};

export function timingSentence(_band: TimingBand, _locale: NarrateLocale): string {
  return "";
}

/** 문장에 들어가면 안 되는 '지금 국면' 낱말. */
export const CURRENT_PHASE_WORDS: Readonly<Record<NarrateLocale, readonly string[]>> = {
  ko: [],
  en: [],
};

export function findCurrentPhaseWords(_text: string, _locale: NarrateLocale): string[] {
  return [];
}

export const E2_E3_TRAIT_SENTENCES: Readonly<
  Record<
    NarrateLocale,
    {
      e2: Readonly<Record<TimingBand, readonly string[]>>;
      e3: { positive: readonly string[]; negative: readonly string[] };
    }
  >
> = {
  ko: { e2: { early: [], mid: [], late: [] }, e3: { positive: [], negative: [] } },
  en: { e2: { early: [], mid: [], late: [] }, e3: { positive: [], negative: [] } },
};

/** 이름에 E2·E3 뜻을 담은 유형 키. */
export const TIMING_TYPE_NAME_KEYS: readonly TypeKey[] = [];
