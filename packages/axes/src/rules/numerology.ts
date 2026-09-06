/**
 * 수비학 판정 규칙.
 *
 * 생명수가 인생 방향을, 재능수가 타고난 도구를 뜻한다. 갈등 대응과 압박
 * 내성에서는 빠진다. 수 하나로 그 둘을 가르면 근거 없이 지어내는 셈이다.
 * 시기 축에서는 개인년을 쓴다.
 */

import type { NumerologyRaw } from "@crossfate/engines";
import { clampScore, type AxisId, type Score } from "../types.js";
import type { RuleResult } from "./saju.js";

type Rule = (raw: NumerologyRaw) => RuleResult;

/** 생명수와 재능수를 섞는다. 생명수에 두 배 무게를 준다. */
function blend(
  raw: NumerologyRaw,
  trait: keyof NumerologyRaw["lifePath"]["traits"],
): RuleResult {
  const life = raw.lifePath.traits[trait];
  const gift = raw.birthday.traits[trait];
  return {
    score: clampScore((life * 2 + gift) / 3),
    basis: `생명수 ${raw.lifePath.n} ${raw.lifePath.ko}, 재능수 ${raw.birthday.n}`,
  };
}

export const NUMEROLOGY_RULES: Partial<Record<AxisId, Rule>> = {
  A1: (r) => blend(r, "outward"),
  A2: (r) => blend(r, "initiative"),
  A3: (r) => blend(r, "mobility"),
  A4: (r) => blend(r, "expressive"),

  B1: (r) => blend(r, "variableIncome"),
  B2: (r) => blend(r, "variableIncome"),
  B3: (r) => blend(r, "risk"),
  B4: (r) => {
    // 마스터 넘버는 늦게 자리를 잡는다고 본다.
    const master = [11, 22, 33].includes(r.lifePath.n);
    return {
      score: master ? 2 : clampScore(-r.lifePath.traits.initiative),
      basis: `생명수 ${r.lifePath.n}${master ? " (마스터 넘버)" : ""}`,
    };
  },

  C1: (r) => blend(r, "initiative"),
  C3: (r) => blend(r, "mobility"),
  C4: (r) => blend(r, "independence"),

  D1: (r) => blend(r, "independence"),
  D2: (r) => blend(r, "mobility"),
  D3: (r) => blend(r, "expressive"),

  E1: (r) => {
    const master = [11, 22, 33].includes(r.lifePath.n);
    return {
      score: master ? 2 : clampScore(-r.lifePath.traits.initiative),
      basis: `생명수 ${r.lifePath.n}`,
    };
  },
  E2: (r) => {
    // 개인년 1에서 4까지는 쌓는 구간, 5에서 9까지는 펼치는 구간으로 본다.
    const n = r.personalYear.number.n;
    const rising = n >= 5 && n <= 9;
    return {
      score: rising ? 2 : n <= 2 ? -2 : -1,
      basis: `${r.personalYear.year}년 개인년 ${n} ${r.personalYear.number.ko}`,
    };
  },
  E3: (r) => ({
    score: clampScore(r.personalYear.number.traits.mobility),
    basis: `개인년 ${r.personalYear.number.n} ${r.personalYear.number.ko}`,
  }),
};
