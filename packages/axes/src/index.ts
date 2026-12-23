/**
 * 판정 축 패키지의 공개 진입점.
 *
 * 엔진이 낸 원시 값을 19소축 스코어로 옮기고, 축마다 교차 판정을 붙인다.
 * 엔진은 축을 모르고 축은 화면을 모른다. 이 경계를 지켜야 축을 바꿀 때
 * 엔진을 건드리지 않는다.
 */

import {
  computeBirthReadings,
  type BirthInput,
  type BirthReadings,
  type SystemId,
} from "@crossfate/engines";

import { AXES, AXIS_BY_ID, DOMAINS, EXPECTED_RULE_COUNT, axesOfDomain } from "./definitions";
import { SUB_AXIS_IDS, typeKeyOf, type SubAxisId, type TypeKey } from "./keys";
import { NUMEROLOGY_RULES } from "./rules/numerology";
import { SAJU_RULES } from "./rules/saju";
import { THAI_RULES } from "./rules/thai";
import { WESTERN_RULES } from "./rules/western";
import { timingIndicatorsFromReadings } from "./timing/indicators";
import { judgeE2, judgeE3, type E2Judgement, type E3Judgement } from "./timing/judge";
import type { DomainCuts } from "./type-cuts";
import type { AxisDef, AxisId, AxisScore, AxisVerdict } from "./types";
import { judge, sortByInterest } from "./verdict";

export * from "./basis";
export * from "./types";
export * from "./definitions";
export * from "./verdict";
export * from "./keys";
export * from "./splits";
export * from "./subtypes";
export * from "./time/kst";
export * from "./timing/indicators";
export * from "./timing/judge";
export * from "./timing/spec";
export * from "./timing/sign";
export * from "./type-cuts";
export * from "./type-cuts.generated";

/**
 * 한 축에 대해 참여 체계의 점수를 모은다.
 *
 * 참여 목록에 있는데 규칙이 없으면 설계와 구현이 어긋난 것이므로 그대로
 * 던진다. 조용히 건너뛰면 발언권 매트릭스가 거짓말이 된다.
 */
function scoresFor(axis: AxisDef, readings: BirthReadings): AxisScore[] {
  const out: AxisScore[] = [];

  for (const system of axis.participants) {
    let result: Pick<AxisScore, "score" | "basis"> | undefined;
    switch (system) {
      case "saju":
        result = SAJU_RULES[axis.id]?.(readings.saju.raw);
        break;
      case "thai":
        result = THAI_RULES[axis.id]?.(readings.thai.raw);
        break;
      case "western":
        result = WESTERN_RULES[axis.id]?.(readings.western.raw);
        break;
      case "numerology":
        result = NUMEROLOGY_RULES[axis.id]?.(readings.numerology.raw);
        break;
    }

    if (!result) {
      throw new Error(
        `${axis.id} 축의 참여 체계로 ${system}이 선언됐는데 규칙이 없습니다.`,
      );
    }
    out.push({ system, score: result.score, basis: result.basis });
  }

  return out;
}

export interface CrossReading {
  verdicts: AxisVerdict[];
  byAxis: Record<AxisId, AxisVerdict>;
  /** 갈림이 나온 축. 이 서비스가 팔려는 것이다. */
  splits: AxisVerdict[];
  /** 네 체계가 같은 말을 한 축. */
  consensus: AxisVerdict[];
  /** 출생 입력만 읽는 시기 판정. E2·E3 의 verdict 가 이 값에서 나온다. */
  timing: { e2: E2Judgement; e3: E3Judgement };
}

/**
 * 시기 판정 값 하나를 verdict 로 옮긴다. 체계 교차가 아니라 점수 목록이 비어 있고
 * 평균이 판정 값이다. 값이 0 이 아니면 부호가 방향인 합의이고 0 이면 판정하지 않는다.
 */
export function timingVerdict(axis: AxisDef, value: number): AxisVerdict {
  const direction = value > 0 ? 1 : value < 0 ? -1 : 0;
  return {
    axis,
    scores: [],
    kind: direction === 0 ? "none" : "consensus",
    direction,
    average: value,
    dissenters: [],
  };
}

export function crossRead(readings: BirthReadings): CrossReading {
  const indicators = timingIndicatorsFromReadings(readings);
  const timing = { e2: judgeE2(indicators), e3: judgeE3(indicators) };
  const verdicts = AXES.map((axis) => {
    if (axis.id === "E2") return timingVerdict(axis, timing.e2.value);
    if (axis.id === "E3") return timingVerdict(axis, timing.e3.value);
    return judge(axis, scoresFor(axis, readings));
  });
  const byAxis = Object.fromEntries(
    verdicts.map((v) => [v.axis.id, v]),
  ) as Record<AxisId, AxisVerdict>;

  return {
    verdicts,
    byAxis,
    splits: verdicts.filter((v) => v.kind === "split"),
    consensus: verdicts.filter((v) => v.kind === "consensus"),
    timing,
  };
}

export interface AxesResult {
  subAxes: Readonly<Record<SubAxisId, number>>;
  e2: E2Judgement;
  e3: E3Judgement;
  typeKey: TypeKey;
}

/**
 * 출생 입력 하나로 소축 19개의 값과 E2·E3 판정과 유형 키를 낸다.
 * 시기 필드를 뺀 출생 읽기만 쓰므로 이 계산은 기준 시각을 읽지 않는다.
 */
export function computeAxes(input: BirthInput): AxesResult {
  return axesOfReadings(computeBirthReadings(input));
}

/**
 * 이미 셈한 출생 읽기로 `computeAxes` 와 같은 값을 낸다.
 * `cuts` 는 바꾸기 전 규칙과 견주는 도구만 넘긴다. 운영 코드는 생성 파일의 가르는 값을 쓴다.
 */
export function axesOfReadings(readings: BirthReadings, cuts?: DomainCuts): AxesResult {
  const cross = crossRead(readings);
  const subAxes = Object.fromEntries(
    SUB_AXIS_IDS.map((id) => [id, cross.byAxis[id].average]),
  ) as Record<SubAxisId, number>;

  return { subAxes, e2: cross.timing.e2, e3: cross.timing.e3, typeKey: typeKeyOf(cross.verdicts, cuts) };
}

export { AXES, AXIS_BY_ID, DOMAINS, EXPECTED_RULE_COUNT, axesOfDomain, judge, sortByInterest };
