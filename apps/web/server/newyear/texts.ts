/** 언어마다 신년 글을 고르는 곳이다(ADR-0077 6절). 순수 모듈이다. */
import { DDI_NAMES, type SamjaeStage } from "@crossfate/engines";
import { ddiYearReading, tojeongReading, type NewyearTextError, type TojeongReading } from "@crossfate/narrate";

import {
  BASIS_SPLIT_TEXT_EN,
  DDI_BASIS_TEXT_EN,
  DDI_YEAR_READINGS_EN,
  NEWYEAR_DISCLAIMER_EN,
  SAMJAE_STAGE_TEXTS_EN,
  TOJEONG_BASIS_TEXT_EN,
  TOJEONG_READINGS_EN,
} from "@/content/newyear/readings.en";

import { DDI_NAMES_EN } from "./constants";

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

const KO_TEXTS: NewyearTexts = {
  tojeongReading,
  ddiYearReading,
  ddiName: (branch) => DDI_NAMES[branch] ?? "",
};

const EN_TEXTS: NewyearTexts = {
  tojeongReading(guaKey) {
    // 주소에서 온 키라 `toString` 같은 물려받은 이름에 걸리지 않게 자기 키만 본다.
    const reading = Object.hasOwn(TOJEONG_READINGS_EN, guaKey) ? TOJEONG_READINGS_EN[guaKey] : undefined;
    if (reading === undefined) return { ok: false, error: "unknown_gua" };
    return { ok: true, reading, basisText: TOJEONG_BASIS_TEXT_EN, disclaimer: NEWYEAR_DISCLAIMER_EN };
  },
  ddiYearReading(ddiBranch, year, stage, split) {
    const yearText = DDI_YEAR_READINGS_EN[year]?.[ddiBranch];
    if (yearText === undefined) return { ok: false, error: "no_text_for_year" };
    return {
      ok: true,
      yearText,
      samjaeText: SAMJAE_STAGE_TEXTS_EN[stage],
      splitText: split ? BASIS_SPLIT_TEXT_EN : null,
      basisText: DDI_BASIS_TEXT_EN,
      disclaimer: NEWYEAR_DISCLAIMER_EN,
    };
  },
  ddiName: (branch) => DDI_NAMES_EN[branch] ?? "",
};

export function newyearTexts(locale: NewyearLocale): NewyearTexts {
  return locale === "en" ? EN_TEXTS : KO_TEXTS;
}

/** 첫 문장만 남긴다. `max` 자를 넘으면 `max` 자에서 끊고 말줄임표를 붙인다. */
export function oneLineSummary(text: string, max: number): string {
  const first = /^[^.?!]*[.?!]/.exec(text)?.[0] ?? text;
  const chars = Array.from(first.trim());
  return chars.length > max ? `${chars.slice(0, max).join("").trimEnd()}…` : chars.join("");
}

export const ONE_LINE_SUMMARY_MAX: Readonly<Record<NewyearLocale, number>> = { ko: 34, en: 60 };
