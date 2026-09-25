/**
 * 판정 축의 타입 정의.
 *
 * 축은 아무거나 되지 않는다. 참여 체계들이 그 축에 대해 각자 독립적으로
 * 판정을 내릴 수 있어야 한다. 한 체계만 말할 수 있으면 그것은 축이 아니라
 * 그 체계의 부가 정보이고, 교차 비교가 성립하지 않는다.
 */

import type { SystemId } from "@crossfate/engines";

import type { Basis } from "./basis";

export type DomainId = "A" | "B" | "C" | "D" | "E";

export type AxisId =
  | "A1" | "A2" | "A3" | "A4"
  | "B1" | "B2" | "B3" | "B4"
  | "C1" | "C2" | "C3" | "C4"
  | "D1" | "D2" | "D3" | "D4"
  | "E1" | "E2" | "E3";

export interface Domain {
  id: DomainId;
  label: string;
  /** 화면에서 대축을 소개할 때 쓰는 한 줄. */
  blurb: string;
}

export interface AxisDef {
  id: AxisId;
  domain: DomainId;
  label: string;
  /** 스펙트럼의 음수 끝. */
  negative: string;
  /** 스펙트럼의 양수 끝. */
  positive: string;
  /** 이 축에 대해 발언할 수 있는 체계. 나머지는 침묵한다. */
  participants: SystemId[];
}

/** 각 체계가 축마다 내는 값. -2에서 +2 사이 정수다. */
export type Score = -2 | -1 | 0 | 1 | 2;

export function clampScore(value: number): Score {
  const r = Math.max(-2, Math.min(2, Math.round(value)));
  return r as Score;
}

/**
 * 한 체계가 한 축에 대해 낸 판정.
 *
 * `basis`가 비어 있으면 안 된다. 왜 그 점수가 나왔는지 밝히지 못하면
 * 지어낸 것과 구별되지 않는다.
 */
export interface AxisScore {
  system: SystemId;
  score: Score;
  /** 그 점수의 근거. 값으로 담고 문장은 화면 언어로 짓는다(basis.ts). */
  basis: Basis;
}

export type VerdictKind =
  /** 참여 체계가 전부 0을 냈다. 축을 표시하지 않는다. */
  | "none"
  /** 0을 뺀 부호가 전부 같다. */
  | "consensus"
  /** 부호가 갈리고 반대가 강하거나 반반이다. */
  | "split"
  /** 부호가 갈리되 반대가 약하다. */
  | "majority";

export interface AxisVerdict {
  axis: AxisDef;
  scores: AxisScore[];
  kind: VerdictKind;
  /** 합의나 다수일 때 어느 쪽으로 기울었는지. 갈림이면 0이다. */
  direction: -1 | 0 | 1;
  /** 스코어 평균. 화면에서 막대를 그릴 때 쓴다. */
  average: number;
  /** 소수 의견을 낸 체계들. 다수와 갈림에서만 채워진다. */
  dissenters: SystemId[];
}
