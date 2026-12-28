/** 비교 여섯 쪽이 함께 보기로 쓰는 지어낸 사람과 그 사람의 답이다. 언어마다 태어난 도시만 다르고 답은 모두 같다. */
import { crossRead, type AxisId } from "@crossfate/axes";
import { computeBirthReadings, type SystemId } from "@crossfate/engines";

import { compareDepth } from "../../compare-depth";
import type { SystemDepthLang } from "../../system-depth";

import { birthIn, writtenOf } from "./person";

export const COMPARE_PERSON = { date: "1998-02-10", time: "21:50" } as const;

/** 쪽마다 표에 적는 물음이고 이 차례가 표의 줄 차례다. 한 방식의 같은 답이 여러 쪽에 되풀이되지 않게 골랐다. */
export const COMPARE_ROWS = {
  "saju-vs-thai": { same: ["B4", "D1"], opposite: ["A1", "B2", "C2"] },
  "saju-vs-western": { same: ["A3", "C1", "D4"], opposite: ["B1", "D2"] },
  "thai-vs-western": { same: ["A2", "C3", "D3"], opposite: ["B3", "C2"] },
  "saju-vs-numerology": { same: ["A2", "B3"], opposite: ["B4", "C3", "D3"] },
  "thai-vs-numerology": { same: ["A3", "C1", "E1"], opposite: ["B1", "D2"] },
  "western-vs-numerology": { same: ["A1", "A4", "C4"], opposite: ["B2", "D1"] },
} as const satisfies Record<string, { same: readonly AxisId[]; opposite: readonly AxisId[] }>;

export type ComparePair = keyof typeof COMPARE_ROWS;
export const COMPARE_PAIRS = Object.keys(COMPARE_ROWS) as ComparePair[];
export const systemsOf = (pair: ComparePair) => pair.split("-vs-") as [SystemId, SystemId];

/** 두 점수가 같은 쪽인지, 반대쪽인지, 어느 하나라도 가운데(0)인지 가른다. */
export function sideOf(a: number, b: number): "same" | "opposite" | "silent" {
  if (a === 0 || b === 0) return "silent";
  return a > 0 === b > 0 ? "same" : "opposite";
}

/** 이 사람이 물음마다 받은 답이다. 양수는 물음의 앞쪽, 음수는 뒤쪽이고 `basis` 는 그렇게 고른 까닭이다. 묻지 않는 물음은 undefined 다. */
export function answersIn(lang: SystemDepthLang) {
  const { verdicts } = crossRead(computeBirthReadings(birthIn(lang, COMPARE_PERSON)));
  const answer = (system: SystemId, axis: AxisId) => verdicts.find((v) => v.axis.id === axis)?.scores.find((s) => s.system === system);
  /** 두 방식이 같은 쪽을 고른 물음과 반대쪽을 고른 물음이다. */
  const sides = (pair: ComparePair) => {
    const [left, right] = systemsOf(pair);
    const found = { same: [] as AxisId[], opposite: [] as AxisId[], silent: [] as AxisId[] };
    for (const { axis } of verdicts) {
      const [a, b] = [answer(left, axis.id), answer(right, axis.id)];
      if (a !== undefined && b !== undefined) found[sideOf(a.score, b.score)].push(axis.id);
    }
    return found;
  };
  return { answer, sides };
}

export const compareWritten = (lang: SystemDepthLang, pair: ComparePair) => writtenOf(compareDepth(lang, pair));
