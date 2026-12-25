/** 언어마다 신년 글을 고르는 곳이다(ADR-0077 6절). 순수 모듈이다. */
import type { SamjaeStage } from "@crossfate/engines";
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
import type { NewyearLocale, NewyearPackLocale } from "@/i18n/newyear-locales";

import { newyearDdiName } from "./ddi-names";
import { newyearPack, type NewyearPack } from "./locale-packs";

export type { NewyearLocale };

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
  /** `ddi-names.ts` 의 이름이다. */
  ddiName(branch: number): string;
}

const KO_TEXTS: NewyearTexts = {
  tojeongReading,
  ddiYearReading,
  ddiName: (branch) => newyearDdiName("ko", branch),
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
  ddiName: (branch) => newyearDdiName("en", branch),
};

type TojeongReadings = Readonly<Record<string, TojeongReading>>;

/** 언어마다 괘 글 144개를 따로 가져온다. 언어 하나에 수백 KB 라 그 언어의 결과를 열 때만 읽는다. */
const READING_LOADERS: Readonly<Record<NewyearPackLocale, () => Promise<{ default: TojeongReadings }>>> = {
  ja: () => import("@/content/newyear/tojeong/ja"),
  "zh-hant": () => import("@/content/newyear/tojeong/zh-hant"),
  th: () => import("@/content/newyear/tojeong/th"),
  vi: () => import("@/content/newyear/tojeong/vi"),
};

const loadedReadings: Partial<Record<NewyearLocale, TojeongReadings>> = {};

/** 그 언어의 괘 글을 준비한다. 결과를 만들기 전에 부른다. 한국어와 영어는 늘 준비돼 있다. */
export async function loadNewyearReadings(locale: NewyearLocale): Promise<void> {
  if (locale === "ko" || locale === "en" || loadedReadings[locale] !== undefined) return;
  loadedReadings[locale] = (await READING_LOADERS[locale]()).default;
}

function packTexts(locale: NewyearLocale, { texts }: NewyearPack): NewyearTexts {
  return {
    tojeongReading(guaKey) {
      const readings = loadedReadings[locale];
      if (readings === undefined) throw new Error(`괘 글을 준비하지 않았다. loadNewyearReadings("${locale}") 를 먼저 부른다`);
      const reading = Object.hasOwn(readings, guaKey) ? readings[guaKey] : undefined;
      if (reading === undefined) return { ok: false, error: "unknown_gua" };
      return { ok: true, reading, basisText: texts.tojeongBasis, disclaimer: texts.disclaimer };
    },
    ddiYearReading(ddiBranch, year, stage, split) {
      const yearText = texts.years[year]?.[ddiBranch];
      if (yearText === undefined) return { ok: false, error: "no_text_for_year" };
      return {
        ok: true,
        yearText,
        samjaeText: texts.samjae[stage],
        splitText: split ? texts.split : null,
        basisText: texts.ddiBasis,
        disclaimer: texts.disclaimer,
      };
    },
    ddiName: (branch) => newyearDdiName(locale, branch),
  };
}

export function newyearTexts(locale: NewyearLocale): NewyearTexts {
  const pack = newyearPack(locale);
  if (pack !== null) return packTexts(locale, pack);
  return locale === "en" ? EN_TEXTS : KO_TEXTS;
}

/**
 * 첫 문장만 남긴다. `max` 자를 넘으면 `max` 자에서 끊고 말줄임표를 붙인다. 일본어처럼 전각 부호로 끝나는 문장도 가른다.
 * 태국어는 문장 끝 부호가 없고 빈칸은 문장 안에도 있다. 그래서 글을 쓸 때 첫 문장 뒤에 줄바꿈을 넣고 여기서 그 자리를 자른다.
 * 화면에서는 줄바꿈이 빈칸 하나로 보인다.
 */
export function oneLineSummary(text: string, max: number): string {
  const first = /^[^\n]*(?=\n)/.exec(text)?.[0] ?? /^[^.?!\u3002\uff1f\uff01]*[.?!\u3002\uff1f\uff01]/.exec(text)?.[0] ?? text;
  const chars = Array.from(first.trim());
  return chars.length > max ? `${chars.slice(0, max).join("").trimEnd()}…` : chars.join("");
}

export const ONE_LINE_SUMMARY_MAX: Readonly<Record<NewyearLocale, number>> = {
  ko: 34,
  en: 60,
  ja: 34,
  "zh-hant": 34,
  th: 60,
  vi: 60,
};
