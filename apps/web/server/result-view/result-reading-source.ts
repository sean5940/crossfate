import "server-only";

import type { SubAxisId, SubtypeNumber, TimingBand, TypeKey } from "@crossfate/axes";
import type { Locale as AppLocale } from "@crossfate/narrate";

import { getReading } from "@/lib/store";
import { kstYear } from "@/server/fortune-calendar/kst-period";
import { FIXED_READING_REFERENCE_TIME } from "@/server/reading-reference-time";

import { buildResultReading } from "./result-reading";
import type { SubtypeCode } from "./subtypes";
import { isTimingSource } from "./timing-item";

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
  timing: TimingSentence;
  /** `result_view` 매개변수와 화면 유형이 같은 값을 쓴다. */
  typeKey: TypeKey;
  /**
   * 이 결과의 세부형(ADR-0039 2.4). 나눌 수 없는 대유형은 `n` 이 1 이고 `axis` 가 null 이다.
   * `code` 는 `buildResultReading` 이 `${유형 코드}-${번호}` 꼴로 채운다.
   */
  subtype: { code: SubtypeCode; typeKey: TypeKey; n: SubtypeNumber; axis: SubAxisId | null };
}

/** 출처 판정이 E2·E3 면 참이다. 성격 특징에서 그 문장을 뺄 때 쓴다. */
export function isTimingAxisSource(source: SentenceSource): boolean {
  return isTimingSource(source);
}

export interface ResultReadingSource {
  /** `now` 는 올해 운세 요약 한 줄의 해(한국 시간)를 정하는 데만 쓴다. 나머지 읽기는 고정 기준 시각으로 만든다. */
  reading(resultId: string, locale: AppLocale, now: Date): Promise<ResultReading | null>;
}

export function getResultReadingSource(): ResultReadingSource {
  return {
    reading: async (resultId, locale, now) => {
      const stored = await getReading(resultId);
      if (!stored) return null;
      // 요청 시각은 올해 운세 요약 한 줄에만 흐른다(ADR-0026 2.4). 그 한 줄은 `now` 의 한국 시간 해(`kstYear`)를 따라
      // 1월 1일 0시(KST)에 바뀐다(2026-11-04 사용자 결정). fortune-calendar 올해 영역도 같은 `kstYear` 로 해를 정한다(ADR-0005).
      // 나머지 읽기는 옛 결과 페이지와 같은 고정 기준 시각으로 만든다. 요청 시각을 넘기면 대운 구간 같은 시기 값이
      // 읽기 안으로 들어와, 그 값을 문장에 싣는 순간 같은 결과의 문장이 날짜에 따라 바뀐다.
      const reading = await buildResultReading(stored.input, locale, FIXED_READING_REFERENCE_TIME, kstYear(now));
      return { ...reading, resultId };
    },
  };
}
