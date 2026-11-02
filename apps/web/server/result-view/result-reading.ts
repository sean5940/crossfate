import { crossRead, type DomainId } from "@crossfate/axes";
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

/** 결과 읽기와 골든이 함께 쓰는 판정 값을 한 번에 만든다. */
export function buildReadingBundle(
  input: BirthFixtureInput,
  locale: AppLocale,
  referenceTime: Date,
): ReadingBundle {
  const readings = computeAll(input, referenceTime);
  const cross = crossRead(readings);
  const profile = buildProfile(cross, undefined, locale);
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

  const currentTenGod = readings.saju.raw.currentYear.tenGod;
  const yearFortune = [
    sentence(thisYearLine(readings, locale), "stage", tenGodName(currentTenGod), 3),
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
): Promise<ResultReading> {
  return Promise.resolve(buildReadingBundle(input, locale, referenceTime).reading);
}
