/**
 * 판정 축 패키지의 공개 진입점.
 *
 * 엔진이 낸 원시 값을 19소축 스코어로 옮기고, 축마다 교차 판정을 붙인다.
 * 엔진은 축을 모르고 축은 화면을 모른다. 이 경계를 지켜야 축을 바꿀 때
 * 엔진을 건드리지 않는다.
 */

import type { AllReadings, SystemId } from "@crossfate/engines";
import { SYSTEM_LABELS } from "@crossfate/engines";

import { AXES, AXIS_BY_ID, DOMAINS, EXPECTED_RULE_COUNT, axesOfDomain } from "./definitions.js";
import { NUMEROLOGY_RULES } from "./rules/numerology.js";
import { SAJU_RULES } from "./rules/saju.js";
import { THAI_RULES } from "./rules/thai.js";
import { WESTERN_RULES } from "./rules/western.js";
import type { AxisDef, AxisId, AxisScore, AxisVerdict } from "./types.js";
import { judge, sortByInterest, verdictHeadline } from "./verdict.js";

export * from "./types.js";
export * from "./definitions.js";
export * from "./verdict.js";

/**
 * 한 축에 대해 참여 체계의 점수를 모은다.
 *
 * 참여 목록에 있는데 규칙이 없으면 설계와 구현이 어긋난 것이므로 그대로
 * 던진다. 조용히 건너뛰면 발언권 매트릭스가 거짓말이 된다.
 */
function scoresFor(axis: AxisDef, readings: AllReadings): AxisScore[] {
  const out: AxisScore[] = [];

  for (const system of axis.participants) {
    let result: { score: AxisScore["score"]; basis: string } | undefined;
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

export function headline(v: AxisVerdict): string {
  return verdictHeadline(v, (s: SystemId) => SYSTEM_LABELS[s]);
}

export { AXES, AXIS_BY_ID, DOMAINS, EXPECTED_RULE_COUNT, axesOfDomain, judge, sortByInterest };
