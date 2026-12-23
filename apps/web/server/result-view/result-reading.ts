import {
  axesOfReadings,
  crossRead,
  domainAverage,
  subtypeOf,
  timingLetterDirection,
  TYPE_DOMAIN_CUTS,
  type DomainCuts,
  type DomainId,
} from "@crossfate/axes";
import { computeAll } from "@crossfate/engines";
import {
  buildProfile,
  isChildChapter,
  lifeChapters,
  luckChapters,
  pack,
  reconcileTimingBand,
  thisYearLine,
  timingSentence,
  type Locale as AppLocale,
} from "@crossfate/narrate";

import { getMessages } from "../../i18n/messages";
import { typeArtSrcForArt } from "../../lib/design/type-art-path";
import type { BirthFixtureInput } from "../results/selection-snapshot";
import { narrateLocaleOf } from "../results/timing-reading";
import type {
  ReadingCustomSection,
  ReadingSection,
  ReadingSentence,
  ResultReading,
} from "./result-reading-source";
import {
  assertSourcesValid,
  domainSentences,
  previousSame,
  repeatVerdict,
  sentence,
  tenGodName,
} from "./sentence-sources";
import { applySubtypeSentences } from "./subtype-reading";
import { subtypeCodeOf } from "./subtypes";
import { TIMING_ITEM_SYSTEM, isTimingSource, traitAxisOfSource } from "./timing-item";

/** 영역 구획의 id. 성격(A)은 `personality` 로 따로 담는다. */
const DOMAIN_SECTION_IDS: Readonly<Record<string, string>> = {
  C: "domain_c",
  D: "domain_d",
  B: "domain_b",
  E: "domain_e",
};

interface StageMeaningShape {
  childHeadline?: string;
  childCopy?: string;
}

/** 출생 입력과 기준 시각으로 네 체계 값을 내는 계산. `computeAll` 과 같은 꼴이다. */
export type ComputeReadings = typeof computeAll;

export interface ReadingBundle {
  reading: ResultReading;
  type32: string;
  scores: Record<string, number>;
  crossVerdicts: string[];
}

// 같은 객체인지가 아니라 자리 값으로 견준다. 한쪽이 복사본을 만들어도 특징 문장이 다시 끼지 않게 한다.
const sourceKey = (s: ReadingSentence["source"]) => `${s.system}:${s.verdict}:${s.slot}`;

/**
 * 성격 문장을 특징과 나머지로 나눈다. 시기 축(E2·E3) 문장은 특징에서 빼고, 시기는 따로 싣는 E2 문장은 나머지에서도 뺀다.
 * E3 문장은 나머지로 간다. 지금 특징은 A 영역 소축 A1~A4 와 영역 문장에서만 와서 실데이터에서는 걸리는 문장이 없다.
 */
export function distributePersonality(
  features: readonly ReadingSentence[],
  sentences: readonly ReadingSentence[],
): { features: ReadingSentence[]; others: ReadingSentence[] } {
  const kept = features.filter((f) => !isTimingSource(f.source));
  const keptKeys = new Set(kept.map((f) => sourceKey(f.source)));
  const others = sentences.filter(
    (s) => !keptKeys.has(sourceKey(s.source)) && traitAxisOfSource(s.source) !== "E2",
  );
  return { features: kept, others };
}

/**
 * 올해 운세 요약을 계산할 때 엔진에 넘기는 그해의 대표 시각이다(그해 7월 1일 12:00 UTC).
 * 엔진은 세운을 `kstYear` 로 읽어 한국 시간 기준의 해를 쓴다. 한 해의 한가운데를 넘기면 해 경계에서 멀어 어느 시간대에서도 같은 해가 나오고,
 * 같은 해 안에서는 늘 같은 시각이라 같은 문장이 나온다.
 */
export function yearSummaryInstant(year: number): Date {
  return new Date(Date.UTC(year, 6, 1, 12));
}

/**
 * 결과 읽기와 골든이 함께 쓰는 판정 값을 한 번에 만든다.
 * 유형·축 판정·성격과 영역 문장은 `referenceTime` 으로 계산한다. `summaryYear` 를 주면 올해 운세 요약 한 줄만 그해로 따로 계산한다.
 * 주지 않으면 요약도 `referenceTime` 의 해로 만든다(골든·문장 목록이 쓰는 고정 갈래).
 * 네 체계 값은 모두 `compute` 한 곳에서 받고 유형 글자는 `cuts` 로 가른다.
 * 고치기 전후를 견주는 도구만 두 기본값(`computeAll`·`TYPE_DOMAIN_CUTS`)이 아닌 것을 넘긴다.
 */
export function buildReadingBundle(
  input: BirthFixtureInput,
  locale: AppLocale,
  referenceTime: Date,
  summaryYear?: number,
  compute: ComputeReadings = computeAll,
  cuts: DomainCuts = TYPE_DOMAIN_CUTS,
): ReadingBundle {
  const readings = compute(input, referenceTime);
  const yearReadings = summaryYear === undefined ? readings : compute(input, yearSummaryInstant(summaryYear));
  // 판정은 출생 값만 읽는다(`crossRead` 는 `BirthReadings` 를 받는다). 그래서 갈림 수는 `splitCountOf(input)` 과,
  // 시기 판정은 `timingReadingOf(input)` 과 같고 같은 출생 입력이면 어느 해에 열어도 화면 유형 이름이 같다(ADR-0026 2.11).
  const cross = crossRead(readings);
  const profile = buildProfile(cross, undefined, locale, cross.splits.length, cuts);
  const axes = axesOfReadings(readings, cuts);
  const timingDirection = timingLetterDirection(axes.subAxes, cuts.E);
  const ui = getMessages(locale).ui;
  const fortunePack = pack(locale).fortune;
  const stages = fortunePack.stages as Record<string, StageMeaningShape>;
  const childOf = (tenGod: string): StageMeaningShape => stages[tenGod] ?? {};

  /** 영역 글의 출처를 정하는 값. `buildProfile` 처럼 시기 영역만 시기 글자의 방향을 따른다. */
  const sideValueOf = (domain: DomainId) =>
    domain === "E" ? (timingDirection === "late" ? 1 : -1) : domainAverage(cross.verdicts, domain);
  const sectionOf = (domain: DomainId) => profile.sections.find((s) => s.domain === domain);

  const personality = sectionOf("A");
  const personalitySentences = personality
    ? domainSentences(personality, sideValueOf("A"))
    : [];
  const allFeatures = personality
    ? personality.points.map((text, i) => ({ text, source: personality.pointSources[i]! }))
    : [];
  const { features, others } = distributePersonality(allFeatures, personalitySentences);

  const currentTenGod = yearReadings.saju.raw.currentYear.tenGod;
  const yearFortune = [
    sentence(thisYearLine(yearReadings, locale), "stage", tenGodName(currentTenGod), 3),
  ];

  const lifeStages = readings.saju.raw.stages;
  const lifeSentences = lifeChapters(readings, locale).flatMap((c, i) => {
    const name = tenGodName(lifeStages[i]!.tenGod);
    const prev = previousSame(lifeStages, i);
    return [
      sentence(c.headline, "stage", name, 0),
      prev >= 0
        ? sentence(c.copy, "repeat", repeatVerdict(prev, i, "life"), 0)
        : sentence(c.copy, "stage", name, 1),
    ];
  });

  const luckList = readings.saju.raw.luck ?? [];
  const luckSentences = luckChapters(readings, locale).flatMap((c, i) => {
    const p = luckList[i]!;
    const name = tenGodName(p.tenGod);
    const child = isChildChapter(p.toAge);
    const meaning = childOf(p.tenGod);
    const prev = previousSame(luckList, i);
    const headlineSlot = child && meaning.childHeadline !== undefined ? 4 : 0;
    const copySlot = child && meaning.childCopy !== undefined ? 5 : 2;
    return [
      sentence(c.headline, "stage", name, headlineSlot),
      prev >= 0
        ? sentence(c.copy, "repeat", repeatVerdict(prev, i, "decade"), 0)
        : sentence(c.copy, "stage", name, copySlot),
    ];
  });

  const cautionSentences = profile.splits.slice(0, 3).map((s, i) => {
    const id = s.verdict.axis.id;
    const body = profile.cautions[i]!.body;
    return s.splitNote !== null
      ? sentence(body, "axis", `${id}_split`, 0)
      : sentence(body, "axis", `${id}_about`, 0);
  });

  const domainSection = (domain: DomainId): ReadingSection[] => {
    const section = sectionOf(domain);
    if (!section) return [];
    return [
      {
        id: DOMAIN_SECTION_IDS[domain]!,
        title: section.title,
        kind: "sentences",
        sentences: domainSentences(section, sideValueOf(domain)),
      },
    ];
  };

  const custom = (id: string, title: string): ReadingCustomSection => ({
    id,
    title,
    kind: "custom",
  });

  // 구간(`band`)은 E2 판정 그대로 두고 문장만 시기 제목과 부딪히지 않게 고른다(ADR-0073 2.2).
  // 출처는 고른 문장을 가리킨다. 반응 항목 키는 판정 구간으로 만들어 저장된 반응이 그대로 이어진다.
  const { band } = cross.timing.e2;
  const shownBand = reconcileTimingBand(band, timingDirection);

  const reading: ResultReading = {
    resultId: "",
    locale,
    typeBlock: {
      name: profile.typeName,
      imageSrc: typeArtSrcForArt(profile.typeArt),
      imageAlt: profile.typeName,
    },
    yearFortune,
    personality: { features, others },
    birthTimeKnown: Boolean(input.time),
    sections: [
      ...domainSection("C"),
      ...domainSection("D"),
      ...domainSection("B"),
      { id: "life_flow", title: ui.fortune.lifeTitle, kind: "sentences", sentences: lifeSentences },
      { id: "luck_flow", title: ui.fortune.luckTitle, kind: "sentences", sentences: luckSentences },
      ...domainSection("E"),
      {
        id: "cautions",
        title: ui.result.cautionsTitle,
        kind: "sentences",
        sentences: cautionSentences,
      },
      custom("lucky_items", ui.fortune.luckyTitle),
      custom("cross_compare", ui.result.howSummary),
    ],
    timing: {
      band,
      text: timingSentence(shownBand, narrateLocaleOf(locale)),
      source: { system: TIMING_ITEM_SYSTEM, verdict: shownBand, slot: 0 },
    },
    typeKey: axes.typeKey,
    // 세부형 코드는 `buildResultReading` 이 채운다. 유형 키·번호·가르는 소축은 실제 값이라 갈래(`subtypeResultKindOf`)가 읽는다.
    subtype: { code: "", ...subtypeOf(axes) },
  };
  assertSourcesValid(reading);

  return {
    reading,
    type32: profile.typeKey,
    scores: Object.fromEntries(cross.verdicts.map((v) => [v.axis.id, v.average])),
    crossVerdicts: cross.verdicts.map((v) => `${v.axis.id}:${v.kind}:${v.direction}`),
  };
}

/**
 * `subtypeSentences` 가 false 면 세부형 문장으로 바꾸지 않는다(기본 true). `summaryYear` 는 숫자 넷째 인자와 같다.
 * `compute` 와 `cuts` 는 고치기 전후를 견주는 도구가 다른 계산이나 가르는 값을 넘길 때만 쓴다
 * (기본 `computeAll`·`TYPE_DOMAIN_CUTS`).
 */
export interface ResultReadingOptions {
  subtypeSentences?: boolean;
  summaryYear?: number;
  compute?: ComputeReadings;
  cuts?: DomainCuts;
}

/** 넷째 인자가 숫자면 지금처럼 올해 운세 요약의 해다. */
export function buildResultReading(
  input: BirthFixtureInput,
  locale: AppLocale,
  referenceTime: Date,
  yearOrOptions?: number | ResultReadingOptions,
): Promise<ResultReading> {
  const options: ResultReadingOptions =
    typeof yearOrOptions === "number" ? { summaryYear: yearOrOptions } : (yearOrOptions ?? {});
  const { summaryYear, compute, cuts } = options;
  const bundle = buildReadingBundle(input, locale, referenceTime, summaryYear, compute, cuts).reading;
  const reading: ResultReading = { ...bundle, subtype: { ...bundle.subtype, code: subtypeCodeOf(bundle.subtype) } };
  if (options.subtypeSentences === false) return Promise.resolve(reading);
  return Promise.resolve(applySubtypeSentences(reading, reading.subtype));
}
