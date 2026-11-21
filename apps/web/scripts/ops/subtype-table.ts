/**
 * 세부형 자르기 표 셈(ADR-0039 2.2 절차). `calibrate-subtypes.ts` 가 부른다.
 *
 * 패키지 모듈은 모듈 해석 hook 이 걸린 뒤에 동적으로 가져온다(`alias-hook.mjs`).
 * axes 의 세부형 모듈은 패키지 `index.ts` 가 내보내기 전에도 돌도록 상대 경로로 가져온다.
 */

import type { SubAxisId } from "@crossfate/axes";

import type { SubtypeRule } from "../../../../packages/axes/src/subtypes.ts";

export interface SubtypeTable {
  spec: Record<string, SubtypeRule | null>;
  coverage: Record<string, { "1": number; "2"?: number }>;
  scores: Record<string, Record<string, number>>;
  undivided: string[];
  /** 표본이 두 명 이상인데 나뉘지 않거나 표본이 0명인 대유형이 있을 때만 있다. 종료 1 의 사유다. */
  failed?: { typeKey: string; n: number }[];
}

/** 대유형 구분과 소축 값만 든 사람이다. */
export interface AxesPerson {
  typeKey: string;
  subAxes: Readonly<Record<SubAxisId, number>>;
}

/**
 * 사람 목록에서 대유형마다 가르는 소축과 자르는 값을 고른다. `scores` 는 소축마다 그 소축만 보았을 때의 점수다
 * (값이 하나뿐인 소축은 빠진다). 표본이 한 명인 대유형은 `spec` 칸이 `null` 이고 `coverage` 가 `{ "1": 1 }` 이다.
 */
export async function calibrateFromAxes(people: readonly AxesPerson[]): Promise<SubtypeTable> {
  const axes = await import("@crossfate/axes");
  const subtypes = await import("../../../../packages/axes/src/subtypes.ts");
  const spec: SubtypeTable["spec"] = {};
  const coverage: SubtypeTable["coverage"] = {};
  const scores: SubtypeTable["scores"] = {};
  const undivided: string[] = [];
  const failed: { typeKey: string; n: number }[] = [];

  const zeros = Object.fromEntries(axes.SUB_AXIS_IDS.map((axis) => [axis, 0])) as Record<SubAxisId, number>;

  for (const typeKey of axes.TYPE_KEYS) {
    const members = people.filter((person) => person.typeKey === typeKey).map((person) => person.subAxes);

    // 소축 하나만 남기고 나머지를 0 으로 두면 `chooseSubtypeRule` 이 그 소축의 점수만 낸다.
    const perAxis: Record<string, number> = {};
    for (const axis of axes.SUB_AXIS_IDS) {
      const only = subtypes.chooseSubtypeRule(members.map((value) => ({ ...zeros, [axis]: value[axis] })));
      if (only !== null) perAxis[axis] = only.score;
    }
    scores[typeKey] = perAxis;

    if (members.length === 1) {
      spec[typeKey] = null;
      coverage[typeKey] = { "1": 1 };
      undivided.push(typeKey);
      continue;
    }

    const chosen = members.length === 0 ? null : subtypes.chooseSubtypeRule(members);
    if (chosen === null) {
      failed.push({ typeKey, n: members.length });
      continue;
    }
    spec[typeKey] = chosen.rule;
    const first = members.filter((value) => value[chosen.rule.axis] < chosen.rule.cut).length;
    coverage[typeKey] = { "1": first, "2": members.length - first };
  }

  return failed.length === 0 ? { spec, coverage, scores, undivided } : { spec, coverage, scores, undivided, failed };
}

/** 셈한 표와 코드의 표가 다른 유형 키마다 한 줄이다. 같으면 빈 목록이다. */
export function diffSpec(
  computed: Readonly<Record<string, SubtypeRule | null>>,
  code: Readonly<Record<string, SubtypeRule | null>>,
): string[] {
  const show = (rule: SubtypeRule | null | undefined): string =>
    rule === undefined ? "없음" : rule === null ? "null" : `${rule.axis} ${rule.cut}`;
  const keys = [...new Set([...Object.keys(computed), ...Object.keys(code)])];
  return keys
    .filter((key) => show(computed[key]) !== show(code[key]))
    .map((key) => `${key}: 셈 ${show(computed[key])} / 코드 ${show(code[key])}`);
}
