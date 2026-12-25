/**
 * 궁합 판정.
 *
 * 개인 축에서 파생하되 계산 규칙이 다르다. 같아야 좋은 축과 달라야 좋은
 * 축을 구분하지 않으면 판정이 통째로 틀린다. 흔한 궁합 서비스가 "성격이
 * 반대라 잘 맞아요"를 아무 축에나 적용해서 틀리는 지점이 여기다.
 *
 * 기질은 보완되면 좋지만 가치관은 같아야 한다. 그래서 상보형은 M1 하나뿐이다.
 */

import type { SystemId } from "@crossfate/engines";
import {
  clampScore,
  judge,
  sortByInterest,
  type AxisDef,
  type AxisId,
  type AxisScore,
  type AxisVerdict,
  type CrossReading,
} from "@crossfate/axes";

export type MatchKind =
  /** 값이 같을수록 좋다. 차이가 갈등이 된다. */
  | "convergent"
  /** 값이 다를수록 좋다. 같으면 충돌하거나 정체한다. */
  | "complementary"
  /** 좋고 나쁨을 말하지 않고 조합만 서술한다. */
  | "contextual";

export interface MatchAxisDef {
  id: string;
  label: string;
  kind: MatchKind;
  /** 근거로 삼는 개인 소축. */
  sources: AxisId[];
  blurb: string;
}

export const MATCH_AXES: MatchAxisDef[] = [
  {
    id: "M1",
    label: "기질 결합",
    kind: "complementary",
    sources: ["A1", "A2"],
    blurb: "둘 다 앞에 나서면 부딪힙니다. 한 사람이 당기고 한 사람이 받쳐야 굴러갑니다.",
  },
  {
    id: "M2",
    label: "생활 리듬",
    kind: "convergent",
    sources: ["A3", "D4"],
    blurb: "한 사람은 떠나고 싶고 한 사람은 머물고 싶으면 매주 부딪힙니다.",
  },
  {
    id: "M3",
    label: "감정 소통",
    kind: "convergent",
    sources: ["A4", "C2"],
    blurb: "직설과 회피가 만나는 조합이 가장 오래 곪습니다.",
  },
  {
    id: "M4",
    label: "거리 조율",
    kind: "convergent",
    sources: ["C4", "C1"],
    blurb: "밀착을 원하는 쪽과 독립을 원하는 쪽은 상시 갈등원입니다.",
  },
  {
    id: "M5",
    label: "돈 가치관",
    kind: "convergent",
    sources: ["B1", "B2", "B3"],
    blurb: "재물관 차이는 장기 파탄의 첫 번째 원인입니다.",
  },
  {
    id: "M6",
    label: "성장 궤도",
    kind: "contextual",
    sources: ["D1", "D2", "E1"],
    blurb: "좋고 나쁨이 아니라 어떤 모양으로 같이 가는지를 봅니다.",
  },
];

function scoreOf(cross: CrossReading, axisId: AxisId, system: SystemId): number | null {
  const found = cross.byAxis[axisId]?.scores.find((s) => s.system === system);
  return found ? found.score : null;
}

/**
 * 한 체계가 한 궁합 축에 대해 내는 점수.
 *
 * 근거 소축 중 그 체계가 발언할 수 있는 것만 쓴다. 하나도 없으면 그
 * 체계는 이 궁합 축에서 침묵한다.
 */
function systemMatchScore(
  def: MatchAxisDef,
  system: SystemId,
  a: CrossReading,
  b: CrossReading,
): AxisScore | null {
  const diffs: number[] = [];
  const pairs: Array<{ axis: AxisId; a: number; b: number }> = [];

  for (const axisId of def.sources) {
    const sa = scoreOf(a, axisId, system);
    const sb = scoreOf(b, axisId, system);
    if (sa === null || sb === null) continue;

    diffs.push(Math.abs(sa - sb));
    pairs.push({ axis: axisId, a: sa, b: sb });
  }

  if (diffs.length === 0) return null;

  const avgDiff = diffs.reduce((x, y) => x + y, 0) / diffs.length;

  // 차이는 0에서 4 사이다. 수렴형은 차이가 작을수록, 상보형은 클수록 높다.
  const raw = def.kind === "complementary" ? avgDiff - 2 : 2 - avgDiff;

  return {
    system,
    score: clampScore(raw),
    basis: { key: "match.pairs", pairs },
  };
}

export interface MatchVerdict {
  def: MatchAxisDef;
  verdict: AxisVerdict;
  /** 맥락형은 좋고 나쁨을 말하지 않는다. */
  scored: boolean;
}

export interface MatchReading {
  verdicts: MatchVerdict[];
  /** 갈림이 나온 궁합 축. 공유를 만드는 지점이다. */
  splits: MatchVerdict[];
  /** 점수가 매겨진 축들의 평균. 화면 상단 요약에 쓴다. */
  overall: number;
}

const ALL_SYSTEMS: SystemId[] = ["saju", "thai", "western", "numerology"];

export function matchRead(a: CrossReading, b: CrossReading): MatchReading {
  const verdicts: MatchVerdict[] = MATCH_AXES.map((def) => {
    const scores = ALL_SYSTEMS.map((s) => systemMatchScore(def, s, a, b)).filter(
      (s): s is AxisScore => s !== null,
    );

    // 궁합 축도 개인 축과 같은 판정 규칙을 쓴다. 갈림이 먼저다.
    // 양끝 이름은 코드 값으로 둔다. 화면 이름은 서술 레이어의 사전에 있다.
    const asAxis: AxisDef = {
      id: def.sources[0]!,
      domain: "A",
      label: def.label,
      negative: def.kind === "complementary" ? "tooSimilar" : "mismatch",
      positive: def.kind === "complementary" ? "complements" : "fits",
      participants: scores.map((s) => s.system),
    };

    return {
      def,
      verdict: judge(asAxis, scores),
      scored: def.kind !== "contextual",
    };
  });

  const scored = verdicts.filter((v) => v.scored);
  const overall =
    scored.length === 0
      ? 0
      : scored.reduce((sum, v) => sum + v.verdict.average, 0) / scored.length;

  return {
    verdicts,
    splits: verdicts.filter((v) => v.scored && v.verdict.kind === "split"),
    overall,
  };
}

export { sortByInterest };
export { matchTier, toScore, type MatchTier } from "./score";
export { pickBoard, type BoardAxis, type BoardLine, type BoardPick, type BoardReading, type BoardSlot } from "./board";
