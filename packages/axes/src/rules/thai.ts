/**
 * 태국 점성술 판정 규칙.
 *
 * 태어난 요일의 행성이 기본 성향을 정하고, 각 영역은 그 영역을 맡은
 * 타크사 궁에 어떤 행성이 앉았는지로 읽는다. 재물을 뜻하는 시 궁에
 * 토성이 앉으면 느리게 모으는 재물이고, 화성이 앉으면 빠르게 들어오고
 * 빠르게 나가는 재물이다.
 */

import type { TaksaHouseKey, ThaiRaw } from "@crossfate/engines";
import { clampScore, type AxisId, type Score } from "../types.js";
import type { RuleResult } from "./saju.js";

type Rule = (raw: ThaiRaw) => RuleResult;

/** 궁에 앉은 행성의 특정 성질을 점수로 꺼낸다. */
function houseTrait(
  raw: ThaiRaw,
  house: TaksaHouseKey,
  trait: keyof ThaiRaw["traits"],
): { score: Score; basis: string } {
  const p = raw.byHouse[house];
  return {
    score: clampScore(p.day.traits[trait]),
    basis: `${p.houseKo} 궁에 ${p.day.planetKo}`,
  };
}

/** 두 궁의 힘을 견준다. */
function compareHouses(
  raw: ThaiRaw,
  positive: TaksaHouseKey,
  negative: TaksaHouseKey,
  trait: keyof ThaiRaw["traits"],
): RuleResult {
  const p = raw.byHouse[positive];
  const n = raw.byHouse[negative];
  return {
    score: clampScore(p.day.traits[trait] - n.day.traits[trait]),
    basis: `${p.houseKo}에 ${p.day.planetKo}, ${n.houseKo}에 ${n.day.planetKo}`,
  };
}

export const THAI_RULES: Partial<Record<AxisId, Rule>> = {
  A1: (r) => ({
    score: clampScore(r.traits.outward),
    basis: `${r.day.ko}생 · ${r.day.planetKo}`,
  }),
  A2: (r) => ({
    score: clampScore(r.traits.initiative),
    basis: `${r.day.planetKo}의 ${r.day.keyword}`,
  }),
  A3: (r) => ({
    score: clampScore(r.traits.mobility),
    basis: `${r.day.planetKo}`,
  }),
  A4: (r) => ({
    score: clampScore(r.traits.expressive),
    basis: `${r.day.planetKo}`,
  }),

  // 시 궁은 들어오는 재물, 물라 궁은 뿌리내린 재산이다.
  B1: (r) => compareHouses(r, "sri", "mula", "mobility"),
  B2: (r) => compareHouses(r, "sri", "mula", "outward"),
  B3: (r) => houseTrait(r, "utsaha", "initiative"),
  B4: (r) => {
    // 물라가 튼튼하면 늦게 자리 잡는 재물로 본다.
    const mula = r.byHouse.mula;
    return {
      score: clampScore(mula.day.traits.endurance),
      basis: `물라 궁에 ${mula.day.planetKo}`,
    };
  },

  C1: (r) => houseTrait(r, "boriwan", "initiative"),
  C2: (r) => houseTrait(r, "kalakini", "expressive"),
  C3: (r) => {
    // 보리완에 버티는 행성이 앉으면 오래 가는 관계로 본다.
    const b = r.byHouse.boriwan;
    return {
      score: clampScore(-b.day.traits.endurance),
      basis: `보리완 궁에 ${b.day.planetKo}`,
    };
  },
  C4: (r) => compareHouses(r, "boriwan", "montri", "outward"),

  D1: (r) => compareHouses(r, "utsaha", "montri", "initiative"),
  D2: (r) => houseTrait(r, "deja", "mobility"),
  D3: (r) => compareHouses(r, "sri", "deja", "expressive"),
  D4: (r) => houseTrait(r, "kalakini", "endurance"),

  E1: (r) => {
    // 아유 궁이 활력의 지속을 뜻한다. 버티는 행성이면 늦게 오르는 곡선이다.
    const ayu = r.byHouse.ayu;
    return {
      score: clampScore(ayu.day.traits.endurance),
      basis: `아유 궁에 ${ayu.day.planetKo}`,
    };
  },
  E2: (r) => {
    // 데차는 지금 드러나는 힘이고, 깔라끼니는 지금 걸리는 것이다.
    const d = r.byHouse.deja;
    const k = r.byHouse.kalakini;
    return {
      score: clampScore(d.day.traits.outward - k.day.traits.outward),
      basis: `데차에 ${d.day.planetKo}, 깔라끼니에 ${k.day.planetKo}`,
    };
  },
  E3: (r) => houseTrait(r, "utsaha", "mobility"),
};
