/**
 * 결과 읽기에 붙는 시기 문장(E2)을 만든다(ADR-0026 6절).
 * 기준 시각을 받지 않는다. 시기 판정은 생년월일만으로 정해진다.
 */
import { computeTimingIndicators, judgeE2 } from "@crossfate/axes";
import type { E2Judgement, TimingBand } from "@crossfate/axes";
import type { BirthInput } from "@crossfate/engines";
import { timingSentence } from "@crossfate/narrate";
import type { Locale as AppLocale, NarrateLocale } from "@crossfate/narrate";

export interface TimingReading {
  band: TimingBand;
  text: string;
  axis: "E2";
  judgement: E2Judgement;
}

/** 시기 문장 사전은 한국어와 영어뿐이라 영어가 아닌 로캘은 한국어로 읽는다(결과 페이지의 `reportLocale` 과 같은 접기). */
export function narrateLocaleOf(locale: AppLocale): NarrateLocale {
  return locale === "en" ? "en" : "ko";
}

export function timingReadingOf(input: BirthInput, locale: AppLocale): TimingReading {
  const judgement = judgeE2(computeTimingIndicators(input));
  return {
    band: judgement.band,
    text: timingSentence(judgement.band, narrateLocaleOf(locale)),
    axis: "E2",
    judgement,
  };
}
