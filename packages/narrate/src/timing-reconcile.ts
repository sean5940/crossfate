/**
 * 시기 제목과 시기 문장의 방향을 맞추는 자리.
 *
 * 문장마다 코드를 붙이고 제목과 반대 방향인 문장을 중립 문장으로 바꾸는 규칙을 여기에 모은다(ADR-0073 2.2).
 *
 * 문장 코드는 `<갈래>.<쪽>.<자리>` 꼴이다. `timing.late` 는 구간 고정 문장이고
 * `e2.early.0` 은 E2 이른 쪽 첫 문장이며 `domain.E_positive.0` 은 시기 영역 제목줄이다.
 */

import {
  TIMING_DOMAIN_SUB_AXES,
  TYPE_DOMAIN_CUTS,
  timingLetterDirection,
  type AxesResult,
  type TimingBand,
  type TimingDirection,
  type TimingSubAxisId,
} from "@crossfate/axes";

import { copyBook } from "./copy";
import { domainCopy, domainNuance } from "./domainCopy";
import { RICH_LOCALES, type RichLocale } from "./rich/locales";
import { RICH_TIMING } from "./rich/timing-packs";
import { E2_E3_TRAIT_SENTENCES, TIMING_SENTENCES, type NarrateLocale } from "./timing";

export type TimingSentenceDirection = TimingDirection | "neutral";

/** 자리 이름마다 같은 방향을 붙인다. */
const directed = (
  prefix: string,
  slots: readonly (string | number)[],
  direction: TimingSentenceDirection,
): Record<string, TimingSentenceDirection> =>
  Object.fromEntries(slots.map((slot) => [`${prefix}.${slot}`, direction]));

/**
 * 문장 코드마다 가리키는 방향. 문장을 읽고 붙였다.
 * 인수 시험이 QA 가 따로 만든 분류표와 견준다. 문장을 더하거나 뜻을 바꾸면 두 표를 함께 고친다.
 */
export const TIMING_SENTENCE_DIRECTION: Readonly<Record<string, TimingSentenceDirection>> = {
  "timing.early": "early",
  "timing.mid": "neutral",
  "timing.late": "late",
  ...directed("e1.about", [0], "neutral"),
  ...directed("e1.split", [0], "neutral"),
  ...directed("e1.positive", ["headline", 0, 1, 2], "late"),
  ...directed("e1.negative", ["headline", 0, 1], "early"),
  ...directed("e2.about", [0], "neutral"),
  ...directed("e2.split", [0], "neutral"),
  ...directed("e2.early", ["headline", 0, 1, 2], "early"),
  ...directed("e2.mid", [0, 1, 2, 3], "neutral"),
  ...directed("e2.late", ["headline", 0, 1, 2], "late"),
  ...directed("e3.about", [0], "neutral"),
  ...directed("e3.split", [0], "neutral"),
  ...directed("e3.positive", ["headline", 0, 1], "late"),
  ...directed("e3.negative", ["headline", 0, 1], "early"),
  ...directed("domain.E_positive", [0, 1, 2, 3, 4, 5, 6], "late"),
  ...directed("domain.E_negative", [0, 1, 2, 3, 4, 5, 6], "early"),
  ...directed("domain.E_nuance", [0], "neutral"),
  "neutral.E1": "neutral",
  "neutral.E2": "neutral",
  "neutral.E3": "neutral",
};

/** 방향이 있는 두 값이 서로 반대면 참이다. 중립은 어느 제목과도 부딪히지 않는다. */
const opposes = (direction: TimingSentenceDirection, title: TimingDirection): boolean =>
  direction !== "neutral" && direction !== title;

type NeutralSentences = Readonly<Record<TimingSubAxisId, { code: string; text: string }>>;

/** 제목과 반대인 문장 자리에 넣는 중립 문장. */
export const TIMING_NEUTRAL_SENTENCES: Readonly<Record<NarrateLocale, NeutralSentences>> = {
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
  ...(Object.fromEntries(
    RICH_LOCALES.map((locale) => [
      locale,
      {
        E1: { code: "neutral.E1", text: RICH_TIMING[locale].neutral.E1 },
        E2: { code: "neutral.E2", text: E2_E3_TRAIT_SENTENCES[locale].e2.mid[3]! },
        E3: { code: "neutral.E3", text: RICH_TIMING[locale].neutral.E3 },
      },
    ]),
  ) as Record<RichLocale, NeutralSentences>),
};

export interface TimingSentenceEntry {
  code: string;
  text: string;
}

const SIDE_NAMES = {
  E1: { positive: "positive", negative: "negative" },
  // E2 는 양수가 이른 쪽이다(ADR-0026 2.2). 코드에는 부호 대신 뜻을 적는다.
  E2: { positive: "early", negative: "late" },
  E3: { positive: "positive", negative: "negative" },
} as const;

/** 소축 특징 문장의 코드. 쪽은 소축 원값의 부호이고 자리는 `points` 의 순번이다. */
export function timingTraitCode(axis: TimingSubAxisId, side: "positive" | "negative", slot: number): string {
  return `${axis.toLowerCase()}.${SIDE_NAMES[axis][side]}.${slot}`;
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

  const axisEntries = TIMING_DOMAIN_SUB_AXES.flatMap((id) => {
    const copy = book[id];
    const axis = id.toLowerCase();
    return [
      { code: `${axis}.about.0`, text: copy.about },
      { code: `${axis}.split.0`, text: copy.split },
      ...(["positive", "negative"] as const).flatMap((side) => {
        const prefix = `${axis}.${SIDE_NAMES[id][side]}`;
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

/** 구간 문장을 고를 때 쓸 구간. 제목과 반대 끝이면 가운데로 옮긴다. E2 판정의 구간은 바꾸지 않는다. */
export function reconcileTimingBand(band: TimingBand, title: TimingDirection): TimingBand {
  return band !== "mid" && band !== title ? "mid" : band;
}

/** 제목 방향에 맞춘 문장. 제목과 반대인 문장은 같은 소축의 중립 문장으로 바꾼다. 모르는 코드면 던진다. */
export function reconcileTimingSentence(
  code: string,
  axis: TimingSubAxisId,
  title: TimingDirection,
  locale: NarrateLocale,
): { code: string; text: string } {
  const entry = timingSentenceEntries(locale).find((e) => e.code === code);
  const direction = TIMING_SENTENCE_DIRECTION[code];
  if (entry === undefined || direction === undefined) {
    throw new Error(`모르는 시기 문장 코드: ${code} (${axis}, ${title})`);
  }
  const { code: picked, text } = opposes(direction, title) ? TIMING_NEUTRAL_SENTENCES[locale][axis] : entry;
  return { code: picked, text };
}

/** 결과가 보여 주는 시기 제목의 방향. 유형 키의 시기 글자와 같은 규칙으로 정한다(ADR-0079 2.2). */
export function timingTitleDirection(axes: AxesResult): TimingDirection {
  return timingLetterDirection(axes.subAxes, TYPE_DOMAIN_CUTS.E);
}
