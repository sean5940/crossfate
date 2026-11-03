import "server-only";

import { COMPUTE_ALL_REFERENCE_NOW_ISO } from "@crossfate/engines";
import type { Locale as AppLocale } from "@crossfate/narrate";

import { getReading } from "@/lib/store";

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

export interface ResultReading {
  resultId: string;
  locale: AppLocale;
  typeBlock: { name: string; imageSrc: string; imageAlt: string };
  yearFortune: readonly ReadingSentence[];
  personality: { features: readonly ReadingSentence[]; others: readonly ReadingSentence[] };
  birthTimeKnown: boolean;
  sections: readonly (ReadingSection | ReadingCustomSection)[];
}

export interface ResultReadingSource {
  reading(resultId: string, locale: AppLocale): Promise<ResultReading | null>;
}

/**
 * 결과 읽기를 만드는 기준 시각이다. 옛 결과 페이지가 `computeAll(stored.input)` 으로 쓰던 엔진 기본값과 같다.
 * 지금 시각을 넘기면 해가 바뀔 때 축 판정이 달라져 유형 이름·성격 문장·반응 항목 키가 바뀐다(2026-12-31 → 2027-01-01).
 * 해마다 바뀌어야 하는 올해 운세는 fortune-calendar 의 올해 영역이 `getNow()` 로 따로 그린다(ADR-0005).
 */
export const RESULT_READING_REFERENCE_TIME: Date = new Date(COMPUTE_ALL_REFERENCE_NOW_ISO);

export function getResultReadingSource(): ResultReadingSource {
  return {
    reading: async (resultId, locale) => {
      const stored = await getReading(resultId);
      if (!stored) return null;
      const reading = await buildResultReading(stored.input, locale, RESULT_READING_REFERENCE_TIME);
      return { ...reading, resultId };
    },
  };
}
