/**
 * 시기 축(E2·E3) 문구. 고정 시기 문장과 낱말 검사는 채웠고 특징 문장 사전과 유형 이름 키는 아직 스텁이다.
 */

import type { TimingBand, TypeKey } from "@crossfate/axes";

/** 지원 로캘이 늘면 넓힌다. */
export type NarrateLocale = "ko" | "en";

/** 결과 화면이 구간마다 보여 주는 고정 문장이다. 화면 명세(brief 5.1절 표)를 글자 그대로 옮겼다. */
export const TIMING_SENTENCES: Readonly<
  Record<NarrateLocale, Readonly<Record<TimingBand, string>>>
> = {
  ko: {
    early: "일찍 피는 편이에요. 이른 시기에 시작한 일이 길게 힘이 돼요.",
    mid: "한창때 피는 편이에요. 경험이 쌓인 중반에 흐름이 크게 열려요.",
    late: "늦게 피는 편이에요. 천천히 쌓은 것이 뒤로 갈수록 빛을 봐요.",
  },
  en: {
    early: "You tend to bloom early. What you start early keeps carrying you for a long time.",
    mid: "You tend to bloom in your prime. Things open up once experience has built up.",
    late: "You tend to bloom late. What you build slowly shines brighter over time.",
  },
};

export function timingSentence(band: TimingBand, locale: NarrateLocale): string {
  return TIMING_SENTENCES[locale][band];
}

/** 문장에 들어가면 안 되는 '지금 국면' 낱말. */
export const CURRENT_PHASE_WORDS: Readonly<Record<NarrateLocale, readonly string[]>> = {
  ko: ["현재", "지금", "올해", "요즘", "국면"],
  en: ["now", "current", "this year", "these days", "phase"],
};

/** 영어는 앞뒤가 글자·숫자·밑줄이 아닐 때만 낱말로 본다. 두 낱말짜리는 사이의 공백 수를 따지지 않는다. */
function englishWordPattern(word: string): RegExp {
  return new RegExp(`(?<![\\p{L}\\p{N}_])${word.replace(/ /g, "\\s+")}(?![\\p{L}\\p{N}_])`, "iu");
}

const ENGLISH_PATTERNS = CURRENT_PHASE_WORDS.en.map((word) => ({ word, pattern: englishWordPattern(word) }));

/** 걸린 낱말을 목록 순서대로 한 번씩 돌려준다. 한국어는 조사가 붙으므로 부분 문자열로 찾는다. */
export function findCurrentPhaseWords(text: string, locale: NarrateLocale): string[] {
  if (locale === "ko") return CURRENT_PHASE_WORDS.ko.filter((word) => text.includes(word));
  return ENGLISH_PATTERNS.filter(({ pattern }) => pattern.test(text)).map(({ word }) => word);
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
