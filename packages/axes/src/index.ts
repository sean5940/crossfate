/**
 * 판정 축 패키지의 공개 진입점.
 *
 * 엔진이 낸 원시 값을 19소축 스코어로 옮기고, 축마다 교차 판정을 붙인다.
 * 엔진은 축을 모르고 축은 화면을 모른다. 이 경계를 지켜야 축을 바꿀 때
 * 엔진을 건드리지 않는다.
 */

import type { AllReadings, BirthInput, SystemId } from "@crossfate/engines";

import { AXES, AXIS_BY_ID, DOMAINS, EXPECTED_RULE_COUNT, axesOfDomain } from "./definitions";
import type { SubAxisId, TypeKey } from "./keys";
import { NUMEROLOGY_RULES } from "./rules/numerology";
import { SAJU_RULES } from "./rules/saju";
import { THAI_RULES } from "./rules/thai";
import { WESTERN_RULES } from "./rules/western";
import { computeTimingIndicators } from "./timing/indicators";
import { judgeE2, judgeE3, type E2Judgement, type E3Judgement } from "./timing/judge";
import type { AxisDef, AxisId, AxisScore, AxisVerdict } from "./types";
import { judge, sortByInterest } from "./verdict";

export * from "./basis";
export * from "./types";
export * from "./definitions";
export * from "./verdict";
export * from "./keys";
export * from "./time/kst";
export * from "./timing/indicators";
export * from "./timing/judge";
export * from "./timing/spec";

/**
 * 한 축에 대해 참여 체계의 점수를 모은다.
 *
 * 참여 목록에 있는데 규칙이 없으면 설계와 구현이 어긋난 것이므로 그대로
 * 던진다. 조용히 건너뛰면 발언권 매트릭스가 거짓말이 된다.
 */
function scoresFor(axis: AxisDef, readings: AllReadings): AxisScore[] {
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
}

export function crossRead(readings: AllReadings): CrossReading {
  const verdicts = AXES.map((axis) => judge(axis, scoresFor(axis, readings)));
  const byAxis = Object.fromEntries(
    verdicts.map((v) => [v.axis.id, v]),
  ) as Record<AxisId, AxisVerdict>;

  return {
    verdicts,
    byAxis,
    splits: verdicts.filter((v) => v.kind === "split"),
    consensus: verdicts.filter((v) => v.kind === "consensus"),
  };
}

export interface AxesResult {
  subAxes: Readonly<Record<SubAxisId, number>>;
  e2: E2Judgement;
  e3: E3Judgement;
  typeKey: TypeKey;
}

/** 구현 전 스텁이다. 소축 점수와 유형 키를 채우는 일은 뒤 task 가 맡는다. */
export function computeAxes(input: BirthInput): AxesResult {
  const indicators = computeTimingIndicators(input);
  return {
    subAxes: {} as Record<SubAxisId, number>,
    e2: judgeE2(indicators),
    e3: judgeE3(indicators),
    typeKey: "",
  };
}

export { AXES, AXIS_BY_ID, DOMAINS, EXPECTED_RULE_COUNT, axesOfDomain, judge, sortByInterest };
