/**
 * 교차 판정.
 *
 * 평가 순서가 중요하다. 순서를 못박지 않으면 +2, +2, +2, -2 같은 조합이
 * 다수(3 대 1)와 갈림(최대-최소 차이 4) 양쪽에 걸린다. 갈림을 다수보다
 * 먼저 보는 것은 의도적이다. 소수 의견이 강하게 반대하는 경우를 다수결로
 * 뭉개면 이 제품이 팔려는 것을 스스로 지우는 셈이다.
 */

import type { SystemId } from "@crossfate/engines";
import type { AxisDef, AxisScore, AxisVerdict, VerdictKind } from "./types";

export function judge(axis: AxisDef, scores: AxisScore[]): AxisVerdict {
  // 평균과 폭을 재려면 Score 리터럴 유니온이 아니라 일반 수로 다뤄야 한다.
  const values: number[] = scores.map((s) => s.score);
  const nonZero = scores.filter((s) => s.score !== 0);

  const average =
    values.length === 0
      ? 0
      : values.reduce((a, b) => a + b, 0) / values.length;

  // 1단계. 참여 체계가 전부 중립이면 축을 표시하지 않는다.
  if (nonZero.length === 0) {
    return { axis, scores, kind: "none", direction: 0, average, dissenters: [] };
  }

  const positives = nonZero.filter((s) => s.score > 0);
  const negatives = nonZero.filter((s) => s.score < 0);

  // 2단계. 0을 뺀 부호가 전부 같으면 합의다.
  if (positives.length === 0 || negatives.length === 0) {
    return {
      axis,
      scores,
      kind: "consensus",
      direction: positives.length > 0 ? 1 : -1,
      average,
      dissenters: [],
    };
  }

  const spread = Math.max(...values) - Math.min(...values);
  const minority = positives.length < negatives.length ? positives : negatives;
  const majority = positives.length < negatives.length ? negatives : positives;

  const dissenters: SystemId[] = minority.map((s) => s.system);

  // 3단계. 반대가 강하면(양 끝이 다 나오면) 갈림이다.
  // 4단계. 반반으로 갈려도 갈림이다.
  const kind: VerdictKind =
    spread >= 4 || positives.length === negatives.length ? "split" : "majority";

  return {
    axis,
    scores,
    kind,
    // 5단계. 다수일 때만 방향이 있다. 갈림은 방향을 말하지 않는다.
    direction: kind === "split" ? 0 : majority === positives ? 1 : -1,
    average,
    dissenters,
  };
}

/** 판정을 화면에 붙일 한 줄로 바꾼다. */
export function verdictHeadline(v: AxisVerdict, systemLabel: (s: SystemId) => string): string {
  const n = v.scores.length;
  switch (v.kind) {
    case "none":
      return "판단을 유보합니다";
    case "consensus":
      return `${n}개 체계가 같은 말을 합니다`;
    case "majority": {
      const who = v.dissenters.map(systemLabel).join(", ");
      return `${who}만 다르게 봅니다`;
    }
    case "split":
      return "여기서 갈립니다";
  }
}

/** 갈림이 나온 축을 앞에 세운다. 갈림이 이 제품의 상품이다. */
export function sortByInterest(verdicts: AxisVerdict[]): AxisVerdict[] {
  const rank: Record<VerdictKind, number> = {
    split: 0,
    majority: 1,
    consensus: 2,
    none: 3,
  };
  return [...verdicts].sort((a, b) => {
    const d = rank[a.kind] - rank[b.kind];
    if (d !== 0) return d;
    // 같은 등급이면 스코어가 뚜렷한 축을 앞에 둔다.
    return Math.abs(b.average) - Math.abs(a.average);
  });
}
