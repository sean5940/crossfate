import { crossRead, splitCountOf, type DomainId } from "@crossfate/axes";
import { computeAll } from "@crossfate/engines";
import {
  buildProfile,
  isChildChapter,
  lifeChapters,
  luckChapters,
  pack,
  thisYearLine,
  type Locale as AppLocale,
} from "@crossfate/narrate";

import { getMessages } from "../../i18n/messages";
import type { BirthFixtureInput } from "../results/selection-snapshot";
import type {
  ReadingCustomSection,
  ReadingSection,
  ReadingSentence,
  ResultReading,
} from "./result-reading-source";
import {
  assertSourcesValid,
  domainAverage,
  domainSentences,
  previousSame,
  repeatVerdict,
  sentence,
  tenGodName,
} from "./sentence-sources";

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

export interface ReadingBundle {
  reading: ResultReading;
  type32: string;
  scores: Record<string, number>;
  crossVerdicts: string[];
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
 */
export function buildReadingBundle(
  input: BirthFixtureInput,
  locale: AppLocale,
  referenceTime: Date,
  summaryYear?: number,
): ReadingBundle {
  const readings = computeAll(input, referenceTime);
  const yearReadings = summaryYear === undefined ? readings : computeAll(input, yearSummaryInstant(summaryYear));
  const cross = crossRead(readings);
  // 유형 이름 칸(앞말 포함)과 유형 줄은 기준 시각을 읽지 않는 갈림 수로 고른다(ADR-0026 2.11).
  // 같은 출생 입력이면 어느 해에 열어도 화면 유형 이름이 같다. 다른 문장 고르기는 `cross` 그대로다.
  const profile = buildProfile(cross, undefined, locale, splitCountOf(input));
  const ui = getMessages(locale).ui;
  const fortunePack = pack(locale).fortune;
  const stages = fortunePack.stages as Record<string, StageMeaningShape>;
  const childOf = (tenGod: string): StageMeaningShape => stages[tenGod] ?? {};

  const averageOf = (domain: DomainId) => domainAverage(cross.verdicts, domain);
  const sectionOf = (domain: DomainId) => profile.sections.find((s) => s.domain === domain);

  const personality = sectionOf("A");
  const personalitySentences = personality
    ? domainSentences(personality, averageOf("A"))
    : [];
  const features = personality
    ? personality.points.map((text, i) => ({ text, source: personality.pointSources[i]! }))
    : [];
  // 같은 객체인지가 아니라 자리 값으로 견준다. 한쪽이 복사본을 만들어도 특징 문장이 다시 끼지 않게 한다.
  const sourceKey = (s: ReadingSentence["source"]) => `${s.system}:${s.verdict}:${s.slot}`;
  const featureKeys = new Set(features.map((f) => sourceKey(f.source)));
  const others = personalitySentences.filter((s) => !featureKeys.has(sourceKey(s.source)));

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
        sentences: domainSentences(section, averageOf(domain)),
      },
    ];
  };

  const custom = (id: string, title: string): ReadingCustomSection => ({
    id,
    title,
    kind: "custom",
  });

  const reading: ResultReading = {
    resultId: "",
    locale,
    typeBlock: {
      name: profile.typeName,
      imageSrc: `/types/${profile.typeArt}`,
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
  };
  assertSourcesValid(reading);

  return {
    reading,
    type32: profile.typeKey,
    scores: Object.fromEntries(cross.verdicts.map((v) => [v.axis.id, v.average])),
    crossVerdicts: cross.verdicts.map((v) => `${v.axis.id}:${v.kind}:${v.direction}`),
  };
}

export function buildResultReading(
  input: BirthFixtureInput,
  locale: AppLocale,
  referenceTime: Date,
  summaryYear?: number,
): Promise<ResultReading> {
  return Promise.resolve(buildReadingBundle(input, locale, referenceTime, summaryYear).reading);
}
