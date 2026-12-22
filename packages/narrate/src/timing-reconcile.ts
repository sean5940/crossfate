/**
 * 시기 제목과 시기 문장의 방향을 맞추는 자리.
 *
 * 문장마다 코드를 붙이고 제목과 반대 방향인 문장을 중립 문장으로 바꾸는 규칙을 여기에 모은다.
 * 지금은 이름과 자료만 두고 고르기는 하지 않는다. 받은 값을 그대로 돌려줘 결과가 바뀌지 않는다.
 *
 * 문장 코드는 `<갈래>.<쪽>.<자리>` 꼴이다. `timing.late` 는 구간 고정 문장이고
 * `e2.early.0` 은 E2 이른 쪽 첫 문장이며 `domain.E_positive.0` 은 시기 영역 제목줄이다.
 */

import {
  TIMING_DOMAIN_SUB_AXES,
  type AxesResult,
  type TimingBand,
  type TimingDirection,
  type TimingSubAxisId,
} from "@crossfate/axes";

import { copyBook } from "./copy";
import { domainCopy, domainNuance } from "./domainCopy";
import { E2_E3_TRAIT_SENTENCES, TIMING_SENTENCES, type NarrateLocale } from "./timing";

export type TimingSentenceDirection = TimingDirection | "neutral";

/** 문장 코드마다 가리키는 방향. 문장을 읽고 분류하는 일이 남아 아직 비어 있다. */
export const TIMING_SENTENCE_DIRECTION: Readonly<Record<string, TimingSentenceDirection>> = {};

/** 제목과 반대인 문장 자리에 넣는 중립 문장. */
export const TIMING_NEUTRAL_SENTENCES: Readonly<
  Record<NarrateLocale, Readonly<Record<TimingSubAxisId, { code: string; text: string }>>>
> = {
  ko: {
    E1: { code: "neutral.E1", text: "일이 잘 풀린 때가 어느 한 나이에 몰려 있지 않아요." },
    E2: { code: "neutral.E2", text: E2_E3_TRAIT_SENTENCES.ko.e2.mid[3]! },
    E3: { code: "neutral.E3", text: "맡은 일의 크기를 해마다 비슷하게 이어 가요." },
  },
  en: {
    E1: { code: "neutral.E1", text: "Your good years are not packed into one age." },
    E2: { code: "neutral.E2", text: E2_E3_TRAIT_SENTENCES.en.e2.mid[3]! },
    E3: { code: "neutral.E3", text: "You keep your work at about the same size from year to year." },
  },
};

export interface TimingSentenceEntry {
  code: string;
  text: string;
}

const numbered = (prefix: string, texts: readonly string[]): TimingSentenceEntry[] =>
  texts.map((text, i) => ({ code: `${prefix}.${i}`, text }));

/**
 * 시기 문장 자료 전부를 코드와 함께 낸다.
 * 나눌 수 없는 대유형의 결과는 `domain.E_positive`·`domain.E_negative` 자리에 유형 페이지 흐름 절의 글을 싣는다
 * (`apps/web/server/result-view/follow-type-page.ts`). 그 글은 여기에 없고 코드만 같다.
 */
export function timingSentenceEntries(locale: NarrateLocale): readonly TimingSentenceEntry[] {
  const book = copyBook(locale);
  const sideNames = {
    E1: { positive: "positive", negative: "negative" },
    // E2 는 양수가 이른 쪽이다(ADR-0026 2.2). 코드에는 부호 대신 뜻을 적는다.
    E2: { positive: "early", negative: "late" },
    E3: { positive: "positive", negative: "negative" },
  } as const;

  const axisEntries = TIMING_DOMAIN_SUB_AXES.flatMap((id) => {
    const copy = book[id];
    const axis = id.toLowerCase();
    return [
      { code: `${axis}.about.0`, text: copy.about },
      { code: `${axis}.split.0`, text: copy.split },
      ...(["positive", "negative"] as const).flatMap((side) => {
        const prefix = `${axis}.${sideNames[id][side]}`;
        return [{ code: `${prefix}.headline`, text: copy[side].headline }, ...numbered(prefix, copy[side].points)];
      }),
    ];
  });

  const domainEntries = ([1, -1] as const).flatMap((average) => {
    const copy = domainCopy("E", average, locale);
    const prefix = `domain.E_${average > 0 ? "positive" : "negative"}`;
    return numbered(prefix, [copy.headline, copy.copy, ...copy.points]);
  });

  return [
    ...(["early", "mid", "late"] as const).map((band) => ({
      code: `timing.${band}`,
      text: TIMING_SENTENCES[locale][band],
    })),
    ...axisEntries,
    ...numbered("e2.mid", E2_E3_TRAIT_SENTENCES[locale].e2.mid),
    ...domainEntries,
    { code: "domain.E_nuance.0", text: domainNuance("E", locale) },
    ...TIMING_DOMAIN_SUB_AXES.map((id) => ({ ...TIMING_NEUTRAL_SENTENCES[locale][id] })),
  ];
}

/** 제목 방향에 맞춘 구간. 지금은 제목을 보지 않고 받은 구간을 그대로 낸다. */
export function reconcileTimingBand(band: TimingBand, title: TimingDirection): TimingBand {
  return band;
}

/** 제목 방향에 맞춘 문장. 지금은 받은 코드의 문장을 그대로 낸다. 모르는 코드면 던진다. */
export function reconcileTimingSentence(
  code: string,
  axis: TimingSubAxisId,
  title: TimingDirection,
  locale: NarrateLocale,
): { code: string; text: string } {
  const entry = timingSentenceEntries(locale).find((e) => e.code === code);
  if (entry === undefined) throw new Error(`모르는 시기 문장 코드: ${code} (${axis}, ${title})`);
  return { code: entry.code, text: entry.text };
}

/** 결과가 지금 보여 주는 시기 제목의 방향. 유형 키와 같이 E1·E2·E3 원값의 평균으로 정한다. */
export function timingTitleDirection(axes: AxesResult): TimingDirection {
  const sum = TIMING_DOMAIN_SUB_AXES.reduce((acc, id) => acc + axes.subAxes[id], 0);
  return sum / TIMING_DOMAIN_SUB_AXES.length >= 0 ? "late" : "early";
}
