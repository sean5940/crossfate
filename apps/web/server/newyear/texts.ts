/** 언어마다 신년 글을 고르는 곳이다(ADR-0077 6절). 순수 모듈이고 아직 글을 내지 않는다. */
import type { SamjaeStage } from "@crossfate/engines";
import type { NewyearTextError, TojeongReading } from "@crossfate/narrate";

export type NewyearLocale = "ko" | "en";

export interface NewyearTexts {
  tojeongReading(
    guaKey: string,
  ): { ok: true; reading: TojeongReading; basisText: string; disclaimer: string } | { ok: false; error: NewyearTextError };
  ddiYearReading(
    ddiBranch: number,
    year: number,
    stage: SamjaeStage,
    split: boolean,
  ):
    | { ok: true; yearText: string; samjaeText: string; splitText: string | null; basisText: string; disclaimer: string }
    | { ok: false; error: NewyearTextError };
  /** 한국어는 `DDI_NAMES`, 영어는 `DDI_NAMES_EN` 이다. */
  ddiName(branch: number): string;
}

export function newyearTexts(locale: NewyearLocale): NewyearTexts {
  void locale;
  return {
    tojeongReading: () => ({ ok: false, error: "unknown_gua" }),
    ddiYearReading: () => ({ ok: false, error: "no_text_for_year" }),
    ddiName: () => "",
  };
}

/** 첫 문장만 남긴다. `max` 자를 넘으면 `max` 자에서 끊고 말줄임표를 붙인다. */
export function oneLineSummary(text: string, max: number): string {
  void text;
  void max;
  return "";
}

export const ONE_LINE_SUMMARY_MAX: Readonly<Record<NewyearLocale, number>> = { ko: 34, en: 60 };
