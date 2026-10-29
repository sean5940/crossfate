/**
 * 일하는 방식 축 넷의 정의다 (ADR-0007 6절 `work-axes.ts`). `WORK_AXES` 와 `ROMANCE_AXIS_LABELS_KO` 는 실제 값이고
 * 계산 함수는 TASK-11 이 채웠다.
 *
 * Source 배치 확인(impl 문서 N절 행 2·14):
 *   - 개인 소축 id 는 `A1~A4 B1~B4 C1~C4 D1~D4 E1~E3` 열아홉이다 (`packages/axes/src/definitions.ts:28-57`).
 *   - 소축 한 칸의 값은 체계 점수 평균(-2~+2 실수)이라 ADR 의 0~100 과 다르다. `subAxisPercent` 가 `(원값 + 2) * 25` 로 옮긴다.
 *   - `ROMANCE_AXIS_LABELS_KO` 라는 이름의 기존 상수는 없다. 연애 6축의 기계 이름은 `MATCH_AXES` M1~M6 의 `label` 이다 (`packages/match/src/index.ts:48-83`).
 *     화면에 보이는 연애 6축 제목은 `packages/narrate/src/locales/ko/match.json` 의 `titles` 여섯이다.
 *
 * 소축 묶음은 의미가 가까운 쌍을 고른 기본안이다 (impl 문서 A8). 한 소축은 많아야 한 축에 든다.
 */

import { MATCH_AXES } from "@crossfate/match";

import type { SubAxisValues } from "@/server/fortune-calendar/person-source";

export type WorkAxisId = "pace" | "structure" | "communication" | "decision";

export interface WorkAxisDef {
  id: WorkAxisId;
  label: string;
  subAxes: readonly string[];
}

export const WORK_AXES: readonly WorkAxisDef[] = [
  { id: "pace", label: "일의 속도", subAxes: ["A2", "D4"] },
  { id: "structure", label: "계획과 즉흥", subAxes: ["A3", "D2"] },
  { id: "communication", label: "말하는 방식", subAxes: ["A4", "C2"] },
  { id: "decision", label: "정하는 방식", subAxes: ["A1", "B3"] },
];

/** 기존 연애 6축 이름이다. */
export const ROMANCE_AXIS_LABELS_KO: readonly string[] = MATCH_AXES.map((axis) => axis.label);

export class MissingSubAxisError extends Error {
  subAxis: string;

  constructor(subAxis: string) {
    super(`일하는 방식 축에 묶인 소축 값이 없다: ${subAxis}`);
    this.name = "MissingSubAxisError";
    this.subAxis = subAxis;
  }
}

/** 개인 소축 원값의 범위다. */
export const SUB_AXIS_RAW_MIN = -2;
export const SUB_AXIS_RAW_MAX = 2;

/** 원값이 -2~+2 밖이거나 유한하지 않을 때 던진다. 값은 자르지 않고 넣은 그대로 담는다. */
export class SubAxisRangeError extends Error {
  subAxis: string;
  value: number;

  constructor(subAxis: string, value: number) {
    super(`소축 원값이 ${SUB_AXIS_RAW_MIN}~${SUB_AXIS_RAW_MAX} 밖이다: ${subAxis}=${value}`);
    this.name = "SubAxisRangeError";
    this.subAxis = subAxis;
    this.value = value;
  }
}

/** 소축 원값(-2~+2)을 0~100 으로 옮긴다. 반올림하지 않는다. 범위 밖이면 `SubAxisRangeError` 를 던진다. */
export function subAxisPercent(subAxis: string, raw: number): number {
  if (!Number.isFinite(raw) || raw < SUB_AXIS_RAW_MIN || raw > SUB_AXIS_RAW_MAX) {
    throw new SubAxisRangeError(subAxis, raw);
  }
  return (raw + 2) * 25;
}

/** 묶인 소축을 0~100 으로 옮긴 값의 평균에 `Math.round` 를 한 번 건다. 없는 소축이면 `MissingSubAxisError` 를 던진다. */
export function workAxisValue(values: SubAxisValues, axis: WorkAxisDef): number {
  let sum = 0;
  for (const subAxis of axis.subAxes) {
    const raw = values[subAxis];
    if (raw === undefined) throw new MissingSubAxisError(subAxis);
    sum += subAxisPercent(subAxis, raw);
  }
  return Math.round(sum / axis.subAxes.length);
}

export interface WorkAxisScore {
  id: WorkAxisId;
  label: string;
  score: number;
  viewerValue: number;
  peerValue: number;
}

/** `WORK_AXES` 순서다. score = 100 - |viewerValue - peerValue| */
export function workAxisScores(viewer: SubAxisValues, peer: SubAxisValues): WorkAxisScore[] {
  return WORK_AXES.map((axis) => {
    const viewerValue = workAxisValue(viewer, axis);
    const peerValue = workAxisValue(peer, axis);
    return { id: axis.id, label: axis.label, score: 100 - Math.abs(viewerValue - peerValue), viewerValue, peerValue };
  });
}

/** 평균의 `Math.round` 다. */
export function overallWorkScore(scores: readonly WorkAxisScore[]): number {
  return Math.round(scores.reduce((sum, item) => sum + item.score, 0) / scores.length);
}
