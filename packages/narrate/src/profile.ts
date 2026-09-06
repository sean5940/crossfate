/**
 * 결과를 사람이 읽는 형태로 조립한다.
 *
 * 판정 숫자만 늘어놓으면 읽을 것이 없다. 정체성을 먼저 주고, 능력치로
 * 한눈에 보여주고, 축마다 문장으로 풀어야 결과가 이야기가 된다.
 */

import {
  AXES,
  DOMAINS,
  type AxisVerdict,
  type CrossReading,
  type DomainId,
} from "@crossfate/axes";
import { SYSTEM_LABELS, type SystemId } from "@crossfate/engines";

import { COPY_BOOK } from "./copy";
import { domainCopy, domainNuance } from "./domainCopy";
import { withJosa } from "./josa";
import type { DirectionCopy } from "./types";

/** 대축을 능력치 한 줄로 요약한 것. */
export interface Stat {
  domain: DomainId;
  label: string;
  /** 0에서 100. 그 영역의 기운이 얼마나 뚜렷한지를 나타낸다. */
  intensity: number;
  /** 그 영역에서 가장 뚜렷한 축의 이름. */
  strongest: string;
  /** 그 영역에 상반된 기운이 섞여 있는가. */
  mixed: boolean;
}

export interface AxisNarrative {
  verdict: AxisVerdict;
  about: string;
  /** 합의나 다수일 때의 서술. 갈림이면 비어 있다. */
  direction: DirectionCopy | null;
  /** 갈림일 때의 설명. */
  splitNote: string | null;
  /** 어느 체계가 어느 쪽을 보는지 사람 말로 적은 줄. */
  systemLines: string[];
}

/** 영역 하나를 한 덩어리로 읽히게 묶은 것. 화면의 주인공이다. */
export interface DomainSection {
  domain: DomainId;
  title: string;
  headline: string;
  copy: string;
  points: string[];
  /** 체계가 갈릴 때만 붙는 한 줄. */
  nuance: string | null;
  /** 더 보고 싶은 사람을 위한 소축 서술. */
  details: AxisNarrative[];
}

export interface Profile {
  /** 유형 이름. 결과 화면의 첫 줄이 된다. */
  typeName: string;
  /** 유형을 한 문장으로 설명한 것. */
  typeLine: string;
  /** 네 체계가 한목소리인 비율. */
  agreementScore: number;
  stats: Stat[];
  /** 남들이 보는 나. 합의 축에서 뽑는다. */
  seen: string;
  /** 실제의 나. 갈림 축에서 뽑는다. */
  real: string;
  /** 갈림 축의 서술. 이 제품이 파는 것이다. */
  splits: AxisNarrative[];
  /** 합의 축의 서술. */
  agreements: AxisNarrative[];
  /** 영역별 종합. 화면은 이걸 중심으로 짠다. */
  sections: DomainSection[];
  /** 조심할 것. 상반된 기운이 섞인 자리에서 뽑는다. */
  cautions: Array<{ title: string; body: string }>;
}

/**
 * 유형 이름은 꾸밈말 하나에 이름씨 하나로 짓는다.
 *
 * 대축 다섯 개의 방향을 전부 이어 붙이면 "일찍 트는 펼치는 겹친 결" 같은
 * 말이 나온다. 한국어가 아니다. 이름씨는 성향과 재물에서, 꾸밈말은 관계와
 * 일에서 하나씩만 가져온다.
 */
const TYPE_NOUNS: Record<string, { word: string; blurb: string }> = {
  // 성향 방향 + 재물 방향
  "발산-순환": { word: "바람", blurb: "한자리에 머물지 않고 흘러 다니는 기운" },
  "발산-축적": { word: "태양", blurb: "드러내면서도 안에 쌓아두는 기운" },
  "축적-순환": { word: "강물", blurb: "조용히 품고 있다가 크게 흐르는 기운" },
  "축적-축적": { word: "바위", blurb: "쌓아서 버티는 기운" },
};

/**
 * 꾸밈말은 관계와 일과 시기 세 축에서 가져온다.
 *
 * 관계와 일만 쓰면 넉 자뿐이라 이름씨 넷과 곱해도 열여섯 가지에 그친다.
 * 시기를 더해 서른두 가지로 늘렸다.
 */
const TYPE_ADJECTIVES: Record<string, string> = {
  // 관계 방향 + 일 방향 + 시기 방향
  "속전-확장-만기": "늦게 번지는",
  "속전-확장-조기": "일찍 번지는",
  "속전-심화-만기": "벼려지는",
  "속전-심화-조기": "달구어진",
  "만전-확장-만기": "천천히 퍼지는",
  "만전-확장-조기": "일찍 퍼지는",
  "만전-심화-만기": "깊어지는",
  "만전-심화-조기": "단단한",
};

/**
 * 갈림이 많으면 꾸밈말을 이쪽으로 바꾼다. 그게 이 사람의 특징이다.
 * 이름이 두 낱말을 넘지 않도록 띄어쓰기 없는 말만 쓴다.
 */
const SPLIT_ADJECTIVES = ["엇갈리는", "겹쳐진", "뒤섞인"];

function domainAverage(verdicts: AxisVerdict[], domain: DomainId): number {
  const items = verdicts.filter((v) => v.axis.domain === domain);
  if (items.length === 0) return 0;
  return items.reduce((sum, v) => sum + v.average, 0) / items.length;
}

/** 체계들이 얼마나 한목소리인지 0에서 100으로 잰다. */
function agreementOf(verdicts: AxisVerdict[]): number {
  if (verdicts.length === 0) return 0;
  const weight = { consensus: 1, majority: 0.6, split: 0, none: 0.5 } as const;
  const sum = verdicts.reduce((acc, v) => acc + weight[v.kind], 0);
  return Math.round((sum / verdicts.length) * 100);
}

function systemLine(v: AxisVerdict): string[] {
  return v.scores
    .filter((s) => s.score !== 0)
    .map((s) => {
      const side = s.score > 0 ? v.axis.positive : v.axis.negative;
      const strength = Math.abs(s.score) === 2 ? "뚜렷하게" : "약하게";
      const name = SYSTEM_LABELS[s.system as SystemId];
      return `${withJosa(name, "는")} ${strength} ${side} 쪽으로 봅니다.`;
    });
}

function narrate(v: AxisVerdict): AxisNarrative {
  const copy = COPY_BOOK[v.axis.id];
  const isSplit = v.kind === "split";

  return {
    verdict: v,
    about: copy.about,
    direction:
      isSplit || v.direction === 0
        ? null
        : v.direction > 0
          ? copy.positive
          : copy.negative,
    splitNote: isSplit ? copy.split : null,
    systemLines: systemLine(v),
  };
}

export function buildProfile(cross: CrossReading, nickname?: string): Profile {
  const verdicts = cross.verdicts;
  const agreementScore = agreementOf(verdicts);

  // 이름씨는 성향과 재물에서, 꾸밈말은 관계와 일에서 가져온다.
  const temperament = domainAverage(verdicts, "A") >= 0 ? "발산" : "축적";
  const wealth = domainAverage(verdicts, "B") >= 0 ? "순환" : "축적";
  const relation = domainAverage(verdicts, "C") >= 0 ? "속전" : "만전";
  const work = domainAverage(verdicts, "D") >= 0 ? "확장" : "심화";
  const timing = domainAverage(verdicts, "E") >= 0 ? "만기" : "조기";

  const nounEntry = TYPE_NOUNS[`${temperament}-${wealth}`] ?? TYPE_NOUNS["발산-순환"]!;
  const manySplits = cross.splits.length >= 5;
  const adjective = manySplits
    ? SPLIT_ADJECTIVES[cross.splits.length % SPLIT_ADJECTIVES.length]!
    : (TYPE_ADJECTIVES[`${relation}-${work}-${timing}`] ?? "고른");

  const typeName = `${adjective} ${nounEntry.word}`;

  // 유형 설명에 체계 이야기를 넣지 않는다. 몇 개 축이 갈렸는지는 우리
  // 사정이지 결과를 보러 온 사람이 알고 싶은 것이 아니다.
  const who = nickname ? `${nickname}님은` : "당신은";
  const typeLine = manySplits
    ? `${who} ${nounEntry.blurb}을 타고났습니다. 한마디로 정리되지 않는 사주라, 상황마다 다른 얼굴이 나옵니다.`
    : `${who} ${nounEntry.blurb}을 타고났습니다. 결이 뚜렷해서 어디에 두어도 비슷한 모습이 나오는 편이에요.`;

  // 능력치는 그 영역의 기운이 얼마나 뚜렷한지를 잰다. 체계가 얼마나
  // 동의하는지는 내부 사정이라 화면에 올리지 않는다.
  const stats: Stat[] = DOMAINS.map((d) => {
    const items = verdicts.filter((v) => v.axis.domain === d.id);
    const strongest = [...items].sort(
      (a, b) => Math.abs(b.average) - Math.abs(a.average),
    )[0];
    const intensity = Math.round(
      Math.min(Math.abs(domainAverage(verdicts, d.id)) / 2, 1) * 100,
    );
    return {
      domain: d.id,
      label: d.label,
      intensity,
      strongest: strongest?.axis.label ?? "",
      mixed: items.filter((v) => v.kind === "split").length >= 2,
    };
  });

  const splits = cross.splits.map(narrate);
  const agreements = cross.consensus.map(narrate);

  // 겉으로 일관되게 보이는 면을 "사람들이 보는 나", 안에서 엇갈리는 면을
  // "실제의 나"로 세운다. 체계가 갈린다는 말 대신 이 프레임을 쓴다.
  const seen =
    agreements[0]?.direction?.headline ??
    "겉으로는 한마디로 정리하기 어려운 사람으로 비칩니다.";

  // 갈림 설명은 "~라는 뜻입니다" 로 시작해 설명조라, 뒤에 붙은 구체적인
  // 묘사만 떼어 쓴다. 이 자리에는 설명이 아니라 모습이 들어가야 한다.
  const rawReal = splits[0]?.splitNote;
  const sentences = rawReal?.split(/(?<=\.)\s+/).filter(Boolean) ?? [];
  const real =
    sentences.length > 1
      ? sentences.slice(1).join(" ")
      : (rawReal ??
        "겉과 속이 크게 다르지 않은 편이에요. 보이는 대로가 대체로 맞습니다.");

  // 영역마다 종합 문단을 앞에 세우고 소축은 뒤로 접는다. 체계가 갈리는
  // 영역에만 "다만" 한 줄을 덧붙인다.
  const sections: DomainSection[] = DOMAINS.map((d) => {
    const items = verdicts.filter((v) => v.axis.domain === d.id);
    const avg = domainAverage(verdicts, d.id);
    const copy = domainCopy(d.id, avg);
    const hasSplit = items.some((v) => v.kind === "split");

    // 짚어줄 점은 대축이 아니라 소축 판정에서 뽑는다. 대축 방향만 보면
    // 같은 쪽으로 기운 사람이 전부 같은 문장을 받는다. 소축마다 방향이
    // 갈리므로 여기서 사람마다 다른 조합이 나온다.
    const fromAxes = items
      .filter((v) => v.kind !== "none" && v.direction !== 0)
      .sort((a, b) => Math.abs(b.average) - Math.abs(a.average))
      .flatMap((v) => {
        const c = COPY_BOOK[v.axis.id];
        const side = v.direction > 0 ? c.positive : c.negative;
        return side.points.slice(0, 2);
      });

    // 소축에서 뽑은 것을 앞에 두고, 모자라면 대축 문장으로 채운다.
    const points = [...new Set([...fromAxes, ...copy.points])].slice(0, 5);

    return {
      domain: d.id,
      title: copy.title,
      headline: copy.headline,
      copy: copy.copy,
      points,
      nuance: hasSplit ? domainNuance(d.id) : null,
      details: items.map(narrate),
    };
  }).filter((s) => s.details.length > 0);

  // 조심할 것에도 체계 이름을 넣지 않는다. 무엇을 조심하라는 말만 남긴다.
  const cautions = splits.slice(0, 3).map((s) => ({
    title: s.verdict.axis.label,
    body: s.splitNote ?? s.about,
  }));

  return {
    typeName,
    typeLine,
    agreementScore,
    stats,
    seen,
    real,
    splits,
    agreements,
    sections,
    cautions,
  };
}

export { AXES };
