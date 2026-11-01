import "server-only";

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
  monthFortune: readonly ReadingSentence[];
  personality: { features: readonly ReadingSentence[]; others: readonly ReadingSentence[] };
  sections: readonly (ReadingSection | ReadingCustomSection)[];
}

export interface ResultReadingSource {
  reading(resultId: string, locale: AppLocale): Promise<ResultReading | null>;
}

export function getResultReadingSource(): ResultReadingSource {
  return {
    reading: async (resultId, locale) => {
      const stored = await getReading(resultId);
      if (!stored) return null;
      const reading = await buildResultReading(stored.input, locale, new Date());
      return { ...reading, resultId };
    },
  };
}
