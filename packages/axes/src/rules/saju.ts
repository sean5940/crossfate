/**
 * 사주 판정 규칙.
 *
 * 십신은 애초에 영역별로 분화된 체계라 축에 거의 그대로 대응한다. 재성은
 * 재물, 관성은 조직과 규율, 식상은 표현, 비겁은 독립, 인성은 학습이다.
 * 정과 편의 갈림이 같은 영역 안에서 방향을 가른다.
 */

import type { SajuRaw } from "@crossfate/engines";
import { clampScore, type AxisId, type Score } from "../types";

/** 두 힘의 차이를 점수로 바꾼다. 차이가 클수록 한쪽으로 기운다. */
function diff(positive: number, negative: number): Score {
  return clampScore(positive - negative);
}

export interface RuleResult {
  score: Score;
  basis: string;
}

type Rule = (raw: SajuRaw) => RuleResult;

/** 십신 이름과 개수를 근거 문자열로 만든다. */
function basisOf(raw: SajuRaw, keys: Array<keyof SajuRaw["tenGods"]>): string {
  return keys.map((k) => `${k} ${raw.tenGods[k]}`).join(", ");
}

export const SAJU_RULES: Partial<Record<AxisId, Rule>> = {
  A1: (r) => ({
    // 식상과 비겁은 밖으로 뻗고, 인성과 관성은 안으로 거둔다.
    score: diff(r.groups.식상 + r.groups.비겁, r.groups.인성 + r.groups.관성),
    basis: `식상 ${r.groups.식상}, 비겁 ${r.groups.비겁} 대 인성 ${r.groups.인성}, 관성 ${r.groups.관성}`,
  }),

  A2: (r) => ({
    score: diff(
      r.groups.비겁 + r.tenGods.상관 + r.tenGods.편관,
      r.groups.인성 + r.tenGods.정관,
    ),
    basis: basisOf(r, ["비견", "겁재", "상관", "편관", "정관"]),
  }),

  A3: (r) => ({
    score: diff(
      r.tenGods.상관 + r.tenGods.편재 + r.tenGods.겁재,
      r.tenGods.정재 + r.tenGods.정관 + r.tenGods.정인,
    ),
    basis: `상관·편재·겁재 ${r.tenGods.상관 + r.tenGods.편재 + r.tenGods.겁재} 대 정재·정관·정인 ${r.tenGods.정재 + r.tenGods.정관 + r.tenGods.정인}`,
  }),

  A4: (r) => ({
    score: diff(r.groups.식상, r.groups.인성),
    basis: `식상 ${r.groups.식상} 대 인성 ${r.groups.인성}`,
  }),

  B1: (r) => ({
    // 편재는 흐르는 돈, 정재는 고정된 돈이다.
    score: diff(r.wealthBalance.편재, r.wealthBalance.정재),
    basis: `편재 ${r.wealthBalance.편재}, 정재 ${r.wealthBalance.정재}`,
  }),

  B2: (r) => ({
    score: diff(
      r.tenGods.편재 + r.groups.식상,
      r.tenGods.정재 + r.groups.인성,
    ),
    basis: `편재·식상 ${r.tenGods.편재 + r.groups.식상} 대 정재·인성 ${r.tenGods.정재 + r.groups.인성}`,
  }),

  B3: (r) => ({
    score: diff(
      r.tenGods.편재 + r.tenGods.겁재 + r.tenGods.편관,
      r.tenGods.정재 + r.tenGods.정관 + r.tenGods.정인,
    ),
    basis: basisOf(r, ["편재", "겁재", "편관", "정재", "정관", "정인"]),
  }),

  B4: (r) => {
    // 재성이 앞쪽 기둥에 있으면 일찍, 뒤쪽에 있으면 늦게 붙는 재물로 본다.
    const early = r.stages
      .filter((s) => s.stage === "초년" || s.stage === "청년")
      .filter((s) => s.tenGod === "정재" || s.tenGod === "편재").length;
    const late = r.stages
      .filter((s) => s.stage === "중년" || s.stage === "말년")
      .filter((s) => s.tenGod === "정재" || s.tenGod === "편재").length;
    return {
      score: diff(late * 2, early * 2),
      basis: `재성 위치 - 앞쪽 ${early}, 뒤쪽 ${late}`,
    };
  },

  C1: (r) => ({
    score: diff(
      r.tenGods.편재 + r.tenGods.상관 + r.tenGods.겁재,
      r.tenGods.정인 + r.tenGods.정관,
    ),
    basis: basisOf(r, ["편재", "상관", "겁재", "정인", "정관"]),
  }),

  C2: (r) => ({
    // 편관과 상관은 부딪치고, 정인과 식신은 눅인다.
    score: diff(r.tenGods.편관 + r.tenGods.상관, r.tenGods.정인 + r.tenGods.식신),
    basis: basisOf(r, ["편관", "상관", "정인", "식신"]),
  }),

  C3: (r) => ({
    score: diff(
      r.tenGods.편재 + r.tenGods.상관,
      r.tenGods.정재 + r.tenGods.정관,
    ),
    basis: basisOf(r, ["편재", "상관", "정재", "정관"]),
  }),

  C4: (r) => ({
    score: diff(r.groups.비겁, r.groups.인성 + r.tenGods.정관),
    basis: `비겁 ${r.groups.비겁} 대 인성·정관 ${r.groups.인성 + r.tenGods.정관}`,
  }),

  D1: (r) => ({
    score: diff(r.groups.식상 + r.groups.비겁, r.groups.관성),
    basis: `식상·비겁 ${r.groups.식상 + r.groups.비겁} 대 관성 ${r.groups.관성}`,
  }),

  D2: (r) => ({
    score: diff(
      r.groups.식상 + r.tenGods.편재,
      r.groups.인성 + r.tenGods.정관,
    ),
    basis: `식상·편재 ${r.groups.식상 + r.tenGods.편재} 대 인성·정관 ${r.groups.인성 + r.tenGods.정관}`,
  }),

  D3: (r) => ({
    // 정관과 정재는 실적으로, 식상은 드러나는 평판으로 값을 받는다.
    score: diff(r.groups.식상, r.tenGods.정관 + r.tenGods.정재),
    basis: `식상 ${r.groups.식상} 대 정관·정재 ${r.tenGods.정관 + r.tenGods.정재}`,
  }),

  D4: (r) => ({
    score: diff(r.tenGods.편관 * 2, r.groups.인성),
    basis: `편관 ${r.tenGods.편관}, 인성 ${r.groups.인성}`,
  }),

  E1: (r) => {
    // 앞쪽 두 기둥과 뒤쪽 두 기둥 중 어디에 활동성이 실렸는지 본다.
    const active = new Set(["정재", "편재", "식신", "상관", "정관", "편관"]);
    const early = r.stages
      .filter((s) => s.stage === "초년" || s.stage === "청년")
      .filter((s) => active.has(s.tenGod)).length;
    const late = r.stages
      .filter((s) => s.stage === "중년" || s.stage === "말년")
      .filter((s) => active.has(s.tenGod)).length;
    return {
      score: diff(late * 2, early * 2),
      basis: `앞쪽 기둥 ${early}, 뒤쪽 기둥 ${late}`,
    };
  },

  E2: (r) => {
    // 대운을 받았으면 그쪽을 먼저 본다. 열 해 단위의 흐름이 한 해보다
    // 크게 작용한다. 성별을 받지 못했으면 세운만으로 판단한다.
    const rising = ["정재", "편재", "식신", "상관", "비견"];
    const holding = ["정인", "편인", "정관"];

    if (r.currentLuck) {
      const g = r.currentLuck.tenGod;
      const yearGod = r.currentYear.tenGod;
      const luckScore = rising.includes(g) ? 2 : holding.includes(g) ? -2 : 0;
      const yearScore = rising.includes(yearGod) ? 1 : holding.includes(yearGod) ? -1 : 0;
      return {
        score: diff(Math.max(0, luckScore + yearScore), Math.max(0, -(luckScore + yearScore))),
        basis: `${r.currentLuck.fromAge}세부터의 대운 ${g} · 올해 ${yearGod}`,
      };
    }

    const g = r.currentYear.tenGod;
    return {
      score: rising.includes(g) ? 2 : holding.includes(g) ? -2 : 0,
      basis: `${r.currentYear.year}년 ${r.currentYear.pillar.stem}${r.currentYear.pillar.branch} · ${g}`,
    };
  },

  E3: (r) => {
    const g = r.currentYear.tenGod;
    const outward = ["식신", "상관", "편재", "겁재"].includes(g);
    const inward = ["정인", "편인", "정관", "편관"].includes(g);
    return {
      score: outward ? 2 : inward ? -2 : 0,
      basis: `올해 십신 ${g}`,
    };
  },
};
