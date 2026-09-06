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
import { withJosa } from "./josa";
import type { DirectionCopy } from "./types";

/** 대축을 능력치 한 줄로 요약한 것. */
export interface Stat {
  domain: DomainId;
  label: string;
  /** 0에서 100. 체계들이 얼마나 한목소리인지를 나타낸다. */
  agreement: number;
  /** 그 영역에서 가장 뚜렷한 축의 이름. */
  strongest: string;
  /** 갈림이 난 축의 수. */
  splitCount: number;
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
  /** 대축별로 묶은 전체 서술. */
  byDomain: Array<{ domain: DomainId; label: string; blurb: string; items: AxisNarrative[] }>;
  /** 조심할 것. 갈림에서 뽑는다. */
  cautions: string[];
}

/**
 * 유형 이름은 꾸밈말 하나에 이름씨 하나로 짓는다.
 *
 * 대축 다섯 개의 방향을 전부 이어 붙이면 "일찍 트는 펼치는 겹친 결" 같은
 * 말이 나온다. 한국어가 아니다. 이름씨는 성향과 재물에서, 꾸밈말은 관계와
 * 일에서 하나씩만 가져온다.
 */
const TYPE_NOUNS: Record<string, string> = {
  // 성향 방향 + 재물 방향
  "발산-순환": "바람",
  "발산-축적": "태양",
  "축적-순환": "강물",
  "축적-축적": "바위",
};

const TYPE_ADJECTIVES: Record<string, string> = {
  // 관계 방향 + 일 방향
  "속전-확장": "번지는",
  "속전-심화": "벼려진",
  "만전-확장": "퍼지는",
  "만전-심화": "깊어지는",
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

  const noun = TYPE_NOUNS[`${temperament}-${wealth}`] ?? "바람";
  const adjective =
    cross.splits.length >= 5
      ? SPLIT_ADJECTIVES[cross.splits.length % SPLIT_ADJECTIVES.length]!
      : (TYPE_ADJECTIVES[`${relation}-${work}`] ?? "고른");

  const typeName = `${adjective} ${noun}`;

  const who = nickname ? `${nickname}님은` : "당신은";
  const typeLine =
    cross.splits.length === 0
      ? `${who} 네 체계가 거의 같은 말을 하는 드문 경우입니다.`
      : `${who} ${verdicts.length}개 축 가운데 ${cross.splits.length}개에서 체계들의 판단이 엇갈립니다.`;

  const stats: Stat[] = DOMAINS.map((d) => {
    const items = verdicts.filter((v) => v.axis.domain === d.id);
    const strongest = [...items].sort(
      (a, b) => Math.abs(b.average) - Math.abs(a.average),
    )[0];
    return {
      domain: d.id,
      label: d.label,
      agreement: agreementOf(items),
      strongest: strongest?.axis.label ?? "",
      splitCount: items.filter((v) => v.kind === "split").length,
    };
  });

  const splits = cross.splits.map(narrate);
  const agreements = cross.consensus.map(narrate);

  // 남들이 보는 나는 합의 축에서, 진짜 나는 갈림 축에서 나온다.
  // 겉으로 일관되게 보이는 면과 안에서 엇갈리는 면을 나란히 세우는 장치다.
  const seen =
    agreements[0]?.direction?.headline ??
    "체계마다 보는 눈이 달라 한마디로 정리되지 않는 사람입니다.";
  const real =
    splits[0]?.splitNote ??
    "겉과 속이 크게 다르지 않은 편입니다. 보이는 대로가 대체로 맞습니다.";

  const byDomain = DOMAINS.map((d) => ({
    domain: d.id,
    label: d.label,
    blurb: d.blurb,
    items: verdicts.filter((v) => v.axis.domain === d.id).map(narrate),
  })).filter((g) => g.items.length > 0);

  const cautions = splits.slice(0, 3).map((s) => {
    const dissent = s.verdict.scores
      .filter((x) => x.score !== 0)
      .sort((a, b) => a.score - b.score);
    const low = dissent[0];
    const high = dissent[dissent.length - 1];
    if (!low || !high) return s.about;
    const lowName = withJosa(SYSTEM_LABELS[low.system as SystemId], "는");
    const highName = withJosa(SYSTEM_LABELS[high.system as SystemId], "는");
    return `${s.verdict.axis.label}에서 ${lowName} ${s.verdict.axis.negative} 쪽을, ${highName} ${s.verdict.axis.positive} 쪽을 가리킵니다. 한쪽만 믿고 결정하지 마세요.`;
  });

  return {
    typeName,
    typeLine,
    agreementScore,
    stats,
    seen,
    real,
    splits,
    agreements,
    byDomain,
    cautions,
  };
}

export { AXES };
