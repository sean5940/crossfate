/**
 * 시기 축(E2·E3) 문구. 고정 시기 문장, 현재 국면 낱말 검사, E2·E3 특징 문장 사전을 둔다.
 */

import { TYPE_KEYS as AXES_TYPE_KEYS, type TimingBand, type TypeKey } from "@crossfate/axes";

import { copyBook } from "./copy";
import { RICH_LOCALES, type NarrateLocale, type RichLocale } from "./rich/locales";
import { RICH_TIMING, type TimingPack } from "./rich/timing-packs";
import type { DirectionCopy } from "./types";

/** 지원 로캘은 `rich/locales.ts` 가 정한다. */
export { NARRATE_LOCALES, RICH_LOCALES, isNarrateLocale, type NarrateLocale } from "./rich/locales";

/** 언어별 자료 묶음에서 칸 하나를 언어마다 꺼낸다. */
const richTiming = <K extends keyof TimingPack>(key: K): Record<RichLocale, TimingPack[K]> =>
  Object.fromEntries(RICH_LOCALES.map((locale) => [locale, RICH_TIMING[locale][key]])) as Record<RichLocale, TimingPack[K]>;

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
  ...richTiming("bands"),
};

export function timingSentence(band: TimingBand, locale: NarrateLocale): string {
  return TIMING_SENTENCES[locale][band];
}

/** 문장에 들어가면 안 되는 '지금 국면' 낱말. */
export const CURRENT_PHASE_WORDS: Readonly<Record<NarrateLocale, readonly string[]>> = {
  ko: ["현재", "지금", "올해", "요즘", "국면"],
  en: ["now", "current", "this year", "these days", "phase"],
  ...richTiming("currentPhaseWords"),
};

/**
 * 영어는 앞뒤가 글자·숫자·밑줄이 아닐 때만 낱말로 본다. 두 낱말짜리는 사이의 공백 수를 따지지 않는다.
 * 앞쪽 경계는 lookbehind 대신 「글 머리 또는 낱말 밖 글자 하나」로 잡는다. 이 모듈은 결과 화면 묶음에도
 * 실리는데 lookbehind 를 못 읽는 옛 Safari 는 정규식을 만드는 순간 모듈 전체가 깨지기 때문이다.
 */
function englishWordPattern(word: string): RegExp {
  const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/ /g, "\\s+");
  return new RegExp(`(?:^|[^\\p{L}\\p{N}_])${escaped}(?![\\p{L}\\p{N}_])`, "iu");
}

const ENGLISH_PATTERNS = CURRENT_PHASE_WORDS.en.map((word) => ({ word, pattern: englishWordPattern(word) }));

/** 걸린 낱말을 목록 순서대로 한 번씩 돌려준다. 영어 밖 언어는 조사가 붙거나 띄어쓰기가 없어 부분 문자열로 찾는다. */
export function findCurrentPhaseWords(text: string, locale: NarrateLocale): string[] {
  if (locale !== "en") return CURRENT_PHASE_WORDS[locale].filter((word) => text.includes(word));
  return ENGLISH_PATTERNS.filter(({ pattern }) => pattern.test(text)).map(({ word }) => word);
}

/**
 * E2 중간 구간 글. axes.json 은 양·음 둘뿐이라 이른·늦은 글만 거기 있고
 * 중간 구간 글은 자리가 없어 여기에 둔다. 문장 고르기 경로는 이 글을 읽지 않는다.
 */
const E2_MID_SENTENCES: Readonly<Record<NarrateLocale, readonly string[]>> = {
  ko: [
    "한창때에 활짝 피는 사람이에요.",
    "경험이 어느 정도 쌓인 뒤에 일이 눈에 띄게 풀려요.",
    "앞서가던 사람들과 어느 순간 나란히 서게 돼요.",
    "너무 이르지도 늦지도 않게 제때를 만나는 편이에요.",
  ],
  en: [
    "You bloom in your prime.",
    "Work starts to go noticeably well once some experience has built up.",
    "Somewhere in the middle you end up standing level with the people who were ahead.",
    "You tend to meet your moment neither too early nor too late.",
  ],
  ...richTiming("e2Mid"),
};

const headlineAndPoints = (copy: DirectionCopy): string[] => [copy.headline, ...copy.points];

function traitSentences(locale: NarrateLocale) {
  const book = copyBook(locale);
  return {
    e2: {
      early: headlineAndPoints(book.E2.positive),
      mid: E2_MID_SENTENCES[locale],
      late: headlineAndPoints(book.E2.negative),
    },
    e3: {
      positive: headlineAndPoints(book.E3.positive),
      negative: headlineAndPoints(book.E3.negative),
    },
  };
}

/** E2·E3 특징 문장. E2 의 이른·늦은 구간과 E3 양음은 axes.json 의 글을 그대로 읽는다. */
export const E2_E3_TRAIT_SENTENCES: Readonly<
  Record<
    NarrateLocale,
    {
      e2: Readonly<Record<TimingBand, readonly string[]>>;
      e3: { positive: readonly string[]; negative: readonly string[] };
    }
  >
> = {
  ko: traitSentences("ko"),
  en: traitSentences("en"),
  ...(Object.fromEntries(RICH_LOCALES.map((locale) => [locale, traitSentences(locale)])) as Record<
    RichLocale,
    ReturnType<typeof traitSentences>
  >),
};

/**
 * 이름에 시기 뜻을 담은 유형 키. 유형 키마다 다섯째 칸이 시기 조각(만기·조기)이라 서른두 개 전부다.
 * 이름 글자에서 E2·E3 만의 낱말을 가려낼 수 없어 키에 시기 조각이 있는지로 정했다.
 */
export const TIMING_TYPE_NAME_KEYS: readonly TypeKey[] = AXES_TYPE_KEYS;
