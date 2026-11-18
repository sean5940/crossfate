/**
 * 세부형: 대유형(유형 키) 하나를 소축 값 하나로 둘로 나눈 갈래.
 *
 * 표 `SUBTYPE_SPEC` 이 대유형마다 가르는 소축과 자르는 값을 정하고 `subtypeOf` 가
 * 그 표로 번호를 낸다. 시각을 읽지 않는 순수 함수라 같은 입력이면 늘 같은 세부형이다.
 * 표 값은 604명 표본에 `chooseSubtypeRule` 절차를 돌려 한 번 박는다(ADR-0039 2.2).
 */

import type { AxesResult } from "./index";
import { SUB_AXIS_IDS, type SubAxisId, type TypeKey } from "./keys";

export const SUBTYPES_PER_TYPE = 2;

export type SubtypeNumber = 1 | 2;

/** 시기 소축 둘은 기준 시각에 따라 값이 바뀌므로 가르는 소축 후보에서 뺀다. */
export const SUBTYPE_AXIS_EXCLUDED: readonly SubAxisId[] = ["E2", "E3"];

/** `subAxes[axis] < cut` 이면 1, 아니면 2 다. */
export interface SubtypeRule {
  axis: SubAxisId;
  cut: number;
}

/**
 * 대유형마다 가르는 소축과 자르는 값. 합성 604명 표본을 `apps/web/scripts/calibrate-subtypes.ts` 로 센 값이다.
 * 표본에 한 명뿐이라 나눌 수 없는 대유형 셋(발산-축적-속전-심화-만기, 축적-순환-만전-심화-조기,
 * 축적-축적-속전-심화-조기)은 아직 표에 없다. 그 셋을 어떻게 가를지는 상류 결정을 기다린다.
 */
export const SUBTYPE_SPEC: Readonly<Record<TypeKey, SubtypeRule>> = {
  "발산-순환-속전-확장-만기": { axis: "A2", cut: 0.75 },
  "발산-순환-속전-확장-조기": { axis: "A4", cut: 0.75 },
  "발산-순환-속전-심화-만기": { axis: "A4", cut: 0.25 },
  "발산-순환-속전-심화-조기": { axis: "A1", cut: 1.25 },
  "발산-순환-만전-확장-만기": { axis: "B3", cut: 0.5 },
  "발산-순환-만전-확장-조기": { axis: "A1", cut: 0.5 },
  "발산-순환-만전-심화-만기": { axis: "A3", cut: 0 },
  "발산-순환-만전-심화-조기": { axis: "A1", cut: 0.5 },
  "발산-축적-속전-확장-만기": { axis: "B2", cut: 0 },
  "발산-축적-속전-확장-조기": { axis: "B1", cut: -0.25 },
  "발산-축적-속전-심화-조기": { axis: "A2", cut: 0.5 },
  "발산-축적-만전-확장-만기": { axis: "C4", cut: 0 },
  "발산-축적-만전-확장-조기": { axis: "A1", cut: 0.5 },
  "발산-축적-만전-심화-만기": { axis: "A1", cut: 0.25 },
  "발산-축적-만전-심화-조기": { axis: "A1", cut: 0.5 },
  "축적-순환-속전-확장-만기": { axis: "A1", cut: -0.25 },
  "축적-순환-속전-확장-조기": { axis: "A1", cut: -0.5 },
  "축적-순환-속전-심화-만기": { axis: "A1", cut: -0.5 },
  "축적-순환-속전-심화-조기": { axis: "A1", cut: -0.25 },
  "축적-순환-만전-확장-만기": { axis: "E1", cut: 1 },
  "축적-순환-만전-확장-조기": { axis: "A1", cut: 0 },
  "축적-순환-만전-심화-만기": { axis: "A1", cut: -0.75 },
  "축적-축적-속전-확장-만기": { axis: "A2", cut: 0 },
  "축적-축적-속전-확장-조기": { axis: "A1", cut: -0.75 },
  "축적-축적-속전-심화-만기": { axis: "A2", cut: 0 },
  "축적-축적-만전-확장-만기": { axis: "A1", cut: -0.25 },
  "축적-축적-만전-확장-조기": { axis: "A1", cut: -0.5 },
  "축적-축적-만전-심화-만기": { axis: "A3", cut: -0.5 },
  "축적-축적-만전-심화-조기": { axis: "A3", cut: -0.5 },
};

export interface Subtype {
  typeKey: TypeKey;
  n: SubtypeNumber;
  axis: SubAxisId;
}

export function subtypeOf(axes: Pick<AxesResult, "subAxes" | "typeKey">): Subtype {
  const rule = SUBTYPE_SPEC[axes.typeKey];
  if (rule === undefined) throw new Error(`세부형 표에 없는 유형 키: ${axes.typeKey}`);
  return { typeKey: axes.typeKey, n: axes.subAxes[rule.axis] < rule.cut ? 1 : 2, axis: rule.axis };
}

/**
 * 한 대유형 표본의 소축 값 목록에서 가르는 소축과 자르는 값을 고른다(ADR-0039 2.2 의 3~5).
 *
 * 소축마다 서로 다른 값 가운데 가장 작은 값을 뺀 각 값 v 를 자르는 값 후보로 보고
 * `below`(v 보다 작은 사람)와 `above`(v 이상인 사람)의 차이가 가장 작은 v 를 고른다.
 * 차이가 같으면 작은 v 다. 소축의 점수는 `min(below, above)` 이고 점수가 가장 큰 소축을
 * 고르되 같으면 `SUB_AXIS_IDS` 에서 앞의 소축이다. 후보가 하나도 없으면 null 이다.
 */
export function chooseSubtypeRule(
  values: readonly Readonly<Record<SubAxisId, number>>[],
): { rule: SubtypeRule; score: number } | null {
  let best: { rule: SubtypeRule; score: number } | null = null;

  for (const axis of SUB_AXIS_IDS) {
    if (SUBTYPE_AXIS_EXCLUDED.includes(axis)) continue;

    const column = values.map((v) => v[axis]);
    const distinct = [...new Set(column)].sort((a, b) => a - b);

    let pick: { cut: number; gap: number; score: number } | null = null;
    for (const cut of distinct.slice(1)) {
      const below = column.filter((x) => x < cut).length;
      const above = column.length - below;
      const gap = Math.abs(below - above);
      if (pick === null || gap < pick.gap) pick = { cut, gap, score: Math.min(below, above) };
    }
    if (pick === null) continue;

    if (best === null || pick.score > best.score) {
      best = { rule: { axis, cut: pick.cut }, score: pick.score };
    }
  }

  return best;
}
