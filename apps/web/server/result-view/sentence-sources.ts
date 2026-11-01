import type { DomainId } from "@crossfate/axes";
import type { DomainSection } from "@crossfate/narrate";

import { ITEM_KEY_PATTERN } from "./reaction-items";
import type { ReadingSentence, ResultReading, SentenceSource } from "./result-reading-source";

/** 십신 이름을 항목 키 꼴(`[A-Za-z0-9_-]`)에 맞는 영문 이름으로 옮기는 고정 표. */
const TEN_GOD_NAME: Readonly<Record<string, string>> = {
  비견: "bigyeon",
  겁재: "geobjae",
  식신: "siksin",
  상관: "sanggwan",
  정재: "jeongjae",
  편재: "pyeonjae",
  정관: "jeonggwan",
  편관: "pyeongwan",
  정인: "jeongin",
  편인: "pyeonin",
};

export function tenGodName(tenGod: string): string {
  return TEN_GOD_NAME[tenGod] ?? "plain";
}

export function sentence(
  text: string,
  system: string,
  verdict: string,
  slot: number,
): ReadingSentence {
  return { text, source: { system, verdict, slot } };
}

/** 가장 가까운 앞 구간이 같은 십신이면 그 위치, 없으면 -1. `fortune.ts` 의 `lastBefore` 와 같은 규칙이다. */
export function previousSame(list: readonly { tenGod: string }[], i: number): number {
  for (let j = i - 1; j >= 0; j -= 1) {
    if (list[j]!.tenGod === list[i]!.tenGod) return j;
  }
  return -1;
}

export function repeatVerdict(prev: number, i: number, span: "life" | "decade"): string {
  return `${prev === i - 1 ? "adjacent" : "later"}_${span}`;
}

export function domainAverage(
  verdicts: readonly { axis: { domain: DomainId }; average: number }[],
  domain: DomainId,
): number {
  const items = verdicts.filter((v) => v.axis.domain === domain);
  if (items.length === 0) return 0;
  return items.reduce((sum, v) => sum + v.average, 0) / items.length;
}

/** 영역 구획의 문장: 제목줄, 설명, 짚을 점, 갈림 덧붙임 순서. */
export function domainSentences(section: DomainSection, average: number): ReadingSentence[] {
  const side = average >= 0 ? "positive" : "negative";
  const verdict = `${section.domain}_${side}`;
  const out: ReadingSentence[] = [
    sentence(section.headline, "domain", verdict, 0),
    sentence(section.copy, "domain", verdict, 1),
    ...section.points.map((text, i) => ({ text, source: section.pointSources[i]! })),
  ];
  if (section.nuance !== null) {
    out.push(sentence(section.nuance, "domain", `${section.domain}_nuance`, 0));
  }
  return out;
}

/** 모든 문장의 출처가 항목 키 꼴과 길이(128자)에 맞는지 본다. 어긋나면 던진다. */
export function assertSourcesValid(reading: ResultReading): void {
  const all: SentenceSource[] = [
    ...reading.yearFortune,
    ...reading.monthFortune,
    ...reading.personality.features,
    ...reading.personality.others,
    ...reading.sections.flatMap((s) => (s.kind === "sentences" ? s.sentences : [])),
  ].map((s) => s.source);
  for (const { system, verdict, slot } of all) {
    const key = `${system}:${verdict}:${slot}`;
    if (!ITEM_KEY_PATTERN.test(key) || key.length > 128) {
      throw new Error(`항목 키 꼴에 맞지 않는 출처: ${key}`);
    }
  }
}
