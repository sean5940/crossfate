/**
 * 결과 읽기에 붙는 시기 문장(E2)을 만든다. 구현 전 스텁이다(ADR-0026 6절).
 * 기준 시각을 받지 않는다. 시기 판정은 생년월일만으로 정해진다.
 */
import type { E2Judgement, TimingBand } from "@crossfate/axes";
import type { BirthInput } from "@crossfate/engines";
import type { Locale as AppLocale } from "@crossfate/narrate";

export interface TimingReading {
  band: TimingBand;
  text: string;
  axis: "E2";
  judgement: E2Judgement;
}

export function timingReadingOf(input: BirthInput, locale: AppLocale): TimingReading {
  void input;
  void locale;
  return {
    band: "early",
    text: "",
    axis: "E2",
    judgement: { axis: "E2", value: 0, band: "early", score: 0, basis: { lifeCycles: [0, 0, 0] } },
  };
}
