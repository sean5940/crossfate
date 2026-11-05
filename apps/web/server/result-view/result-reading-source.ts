import "server-only";

import type { TimingBand, TypeKey } from "@crossfate/axes";
import { COMPUTE_ALL_REFERENCE_NOW_ISO } from "@crossfate/engines";
import type { Locale as AppLocale } from "@crossfate/narrate";

import { getReading } from "@/lib/store";
import { kstYear } from "@/server/fortune-calendar/kst-period";

import { buildResultReading } from "./result-reading";

export interface SentenceSource {
  system: string;
  verdict: string;
  slot: number;
}

export interface ReadingSentence {
  text: string;
  source: SentenceSource;
}

export interface ReadingSection {
  id: string;
  title: string;
  kind: "sentences";
  sentences: readonly ReadingSentence[];
}

export interface ReadingCustomSection {
  id: string;
  title: string;
  kind: "custom";
}

/** 시기 문장 하나. 출처는 `{ system: 'axis_e2', verdict: band, slot: 0 }` 이다(ADR-0027 6절). */
export interface TimingSentence {
  band: TimingBand;
  text: string;
  source: SentenceSource;
}

export interface ResultReading {
  resultId: string;
  locale: AppLocale;
  typeBlock: { name: string; imageSrc: string; imageAlt: string };
  yearFortune: readonly ReadingSentence[];
  personality: { features: readonly ReadingSentence[]; others: readonly ReadingSentence[] };
  birthTimeKnown: boolean;
  sections: readonly (ReadingSection | ReadingCustomSection)[];
  // ADR-0027 은 아래 두 칸을 필수로 두지만 기존 시험의 객체 리터럴이 깨지지 않게 선택 칸으로 둔다.
  // 칸을 채우는 task 가 시험과 함께 필수로 바꾼다.
  timing?: TimingSentence;
  /** `result_view` 매개변수와 화면 유형이 같은 값을 쓴다. */
  typeKey?: TypeKey;
}

/** 출처 판정이 E2·E3 면 참이다. 성격 특징에서 그 문장을 뺄 때 쓴다. 구현 전 스텁이다. */
export function isTimingAxisSource(source: SentenceSource): boolean {
  void source;
  return false;
}

export interface ResultReadingSource {
  /** `now` 는 올해 운세 요약 한 줄의 해(한국 시간)를 정하는 데만 쓴다. 나머지 읽기는 고정 기준 시각으로 만든다. */
  reading(resultId: string, locale: AppLocale, now: Date): Promise<ResultReading | null>;
}

/**
 * 결과 읽기를 만드는 기준 시각이다. 옛 결과 페이지가 `computeAll(stored.input)` 으로 쓰던 엔진 기본값과 같다.
 * 지금 시각을 넘기면 해가 바뀔 때 축 판정이 달라져 유형 이름·성격 문장·반응 항목 키가 바뀐다(2026-12-31 → 2027-01-01).
 * 올해 운세 요약 한 줄만 `now` 의 한국 시간 해(`kstYear`)로 따로 계산해 1월 1일 0시(KST)에 바뀐다(2026-11-04 사용자 결정).
 * fortune-calendar 올해 영역도 같은 `kstYear` 로 해를 정하므로 둘이 서로 다른 해를 말하지 않는다(ADR-0005).
 */
export const RESULT_READING_REFERENCE_TIME: Date = new Date(COMPUTE_ALL_REFERENCE_NOW_ISO);

export function getResultReadingSource(): ResultReadingSource {
  return {
    reading: async (resultId, locale, now) => {
      const stored = await getReading(resultId);
      if (!stored) return null;
      const reading = await buildResultReading(stored.input, locale, RESULT_READING_REFERENCE_TIME, kstYear(now));
      return { ...reading, resultId };
    },
  };
}
