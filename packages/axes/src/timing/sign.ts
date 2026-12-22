/**
 * 시기 소축의 부호 표.
 *
 * E1·E2·E3 는 양수가 뜻하는 쪽이 서로 다르다. E1 의 양수는 늦게 피는 쪽이고
 * E2 의 양수는 이르게 피는 쪽이라 그대로 더하면 서로를 지운다. 이 표로 부호를
 * 늦은 쪽에 맞춘 뒤에 평균을 낸다. 유형 키와 결과의 시기 제목·문장이 모두 이 값을 읽는다.
 */

import type { SubAxisId } from "../keys";
import type { AxisVerdict } from "../types";

export type TimingDirection = "late" | "early";
export type TimingSubAxisId = "E1" | "E2" | "E3";

/** 소축 값에 곱하면 양수가 늦은 쪽이 되는 부호. */
export const TIMING_SIGN_TABLE: Readonly<Record<TimingSubAxisId, 1 | -1>> = { E1: 1, E2: -1, E3: 1 };

/** 소축 값의 양수가 뜻하는 것과 그 뜻을 정한 문서. */
export const TIMING_SIGN_MEANING: Readonly<
  Record<TimingSubAxisId, { positive: TimingDirection | "widening"; source: string }>
> = {
  E1: { positive: "late", source: "definitions.ts E1 「만기형」" },
  E2: { positive: "early", source: "ADR-0026 2.2" },
  E3: { positive: "widening", source: "ADR-0026 2.3" },
};

/** 시기 영역 평균에 드는 소축. */
export const TIMING_DOMAIN_SUB_AXES: readonly TimingSubAxisId[] = ["E1", "E2", "E3"];

/** 소축 값을 양수가 늦은 쪽이 되도록 맞춘다. 0 을 더해 -0 을 0 으로 바꾼다. */
export function alignedSubAxis(id: TimingSubAxisId, value: number): number {
  return TIMING_SIGN_TABLE[id] * value + 0;
}

/** 부호를 맞춘 세 소축의 산술평균. */
export function alignedTimingValue(subAxes: Readonly<Record<SubAxisId, number>>): number {
  const sum = TIMING_DOMAIN_SUB_AXES.reduce((acc, id) => acc + alignedSubAxis(id, subAxes[id]), 0);
  return sum / TIMING_DOMAIN_SUB_AXES.length;
}

/** 맞춘 값이 0 이상이면 늦은 쪽이다. */
export function timingDirectionOf(aligned: number): TimingDirection {
  return aligned >= 0 ? "late" : "early";
}

/** 소축 판정 목록을 소축 값 표로 옮긴다. 유형 키 셈처럼 판정 목록만 든 곳에서 쓴다. */
export function subAxisValuesOf(verdicts: readonly AxisVerdict[]): Record<SubAxisId, number> {
  return Object.fromEntries(verdicts.map((v) => [v.axis.id, v.average])) as Record<SubAxisId, number>;
}
