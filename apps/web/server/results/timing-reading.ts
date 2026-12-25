/**
 * 결과 읽기에 붙는 시기 문장(E2)을 만든다(ADR-0026 6절).
 * 기준 시각을 받지 않는다. 시기 판정은 생년월일만으로 정해진다.
 */
import { computeTimingIndicators, judgeE2 } from "@crossfate/axes";
import type { E2Judgement, TimingBand } from "@crossfate/axes";
import type { BirthInput } from "@crossfate/engines";
import { isNarrateLocale, timingSentence } from "@crossfate/narrate";
import type { Locale as AppLocale, NarrateLocale } from "@crossfate/narrate";

import { copyLocaleOf } from "@/i18n/config";
import { localeScreens } from "@/i18n/locale-screens";

export interface TimingReading {
  band: TimingBand;
  text: string;
  axis: "E2";
  judgement: E2Judgement;
}

/** 결과 문장 자료가 없는 로캘은 영어로 읽는다. 화면 글은 `timingTextOf` 가 번역을 먼저 찾는다. */
export function narrateLocaleOf(locale: AppLocale): NarrateLocale {
  return isNarrateLocale(locale) ? locale : copyLocaleOf(locale);
}

/** 결과 화면에 보이는 시기 문장이다. 번역이 있으면 그 언어로 낸다. */
export function timingTextOf(band: TimingBand, locale: AppLocale): string {
  return localeScreens(locale)?.timing[band] ?? timingSentence(band, narrateLocaleOf(locale));
}

export function timingReadingOf(input: BirthInput, locale: AppLocale): TimingReading {
  const judgement = judgeE2(computeTimingIndicators(input));
  return {
    band: judgement.band,
    text: timingTextOf(judgement.band, locale),
    axis: "E2",
    judgement,
  };
}
