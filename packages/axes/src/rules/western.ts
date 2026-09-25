/**
 * 서양 점성술 판정 규칙.
 *
 * 원소는 기질을, 모드는 행동 양식을 정한다. 태양은 의식적인 방향, 달은
 * 감정의 기본값, 상승궁은 남에게 보이는 태도다. 시기 축에서는 빠진다.
 * 세 요소만으로는 시점을 말할 수 없고, 그러려면 트랜싯이 필요하다.
 */

import type { WesternRaw, ZodiacElement, ZodiacMode } from "@crossfate/engines";

import type { Basis, BasisBody } from "../basis";
import { clampScore, type AxisId } from "../types";
import type { RuleResult } from "./saju";

type Rule = (raw: WesternRaw) => RuleResult;

/** 원소별 성질. 불과 공기는 밖으로, 흙과 물은 안으로 향한다. */
const ELEMENT_OUTWARD: Record<ZodiacElement, number> = {
  불: 2, 공기: 1, 흙: -1, 물: -2,
};
const ELEMENT_INITIATIVE: Record<ZodiacElement, number> = {
  불: 2, 공기: 0, 흙: -1, 물: -1,
};
const ELEMENT_EXPRESSIVE: Record<ZodiacElement, number> = {
  불: 2, 공기: 1, 흙: -1, 물: -1,
};
/** 흙은 고정 수입, 불은 변동 수입 쪽이다. */
const ELEMENT_VARIABLE: Record<ZodiacElement, number> = {
  불: 2, 공기: 1, 물: 0, 흙: -2,
};
const ELEMENT_RISK: Record<ZodiacElement, number> = {
  불: 2, 공기: 1, 물: -1, 흙: -2,
};

/** 모드별 성질. 변통은 움직이고 고정은 머문다. */
const MODE_MOBILITY: Record<ZodiacMode, number> = {
  변통: 2, 활동: 1, 고정: -2,
};
const MODE_ENDURANCE: Record<ZodiacMode, number> = {
  고정: 2, 활동: 0, 변통: -1,
};

/** 태양·달·상승(시각을 모르면 둘)과 각각의 별자리. */
function bodiesOf(raw: WesternRaw) {
  return [
    { body: "sun" as const, sign: raw.sun.sign },
    { body: "moon" as const, sign: raw.moon.sign },
    ...(raw.asc ? [{ body: "asc" as const, sign: raw.asc.sign }] : []),
  ];
}

function partsOf(raw: WesternRaw): BasisBody[] {
  return bodiesOf(raw).map((p) => ({ body: p.body, sign: p.sign.index }));
}

/** 세 요소(또는 둘)의 가중 평균을 낸다. 근거에는 원소를 적는다. */
function weighted(
  raw: WesternRaw,
  table: Record<ZodiacElement, number>,
): { value: number; basis: Basis } {
  const parts = bodiesOf(raw);
  const value =
    parts.reduce((sum, p) => sum + table[p.sign.element], 0) / parts.length;
  return { value, basis: { key: "western.elements", parts: partsOf(raw) } };
}

/** 근거에 모드를 적는 가중 평균. */
function weightedMode(
  raw: WesternRaw,
  table: Record<ZodiacMode, number>,
): { value: number; basis: Basis } {
  const parts = bodiesOf(raw);
  const value =
    parts.reduce((sum, p) => sum + table[p.sign.mode], 0) / parts.length;
  return { value, basis: { key: "western.modes", parts: partsOf(raw) } };
}

function fromElement(
  raw: WesternRaw,
  table: Record<ZodiacElement, number>,
): RuleResult {
  const { value, basis } = weighted(raw, table);
  return { score: clampScore(value), basis };
}

function fromMode(raw: WesternRaw, table: Record<ZodiacMode, number>): RuleResult {
  const { value, basis } = weightedMode(raw, table);
  return { score: clampScore(value), basis };
}

export const WESTERN_RULES: Partial<Record<AxisId, Rule>> = {
  A1: (r) => fromElement(r, ELEMENT_OUTWARD),
  A2: (r) => fromElement(r, ELEMENT_INITIATIVE),
  A3: (r) => fromMode(r, MODE_MOBILITY),
  A4: (r) => fromElement(r, ELEMENT_EXPRESSIVE),

  B1: (r) => fromElement(r, ELEMENT_VARIABLE),
  B2: (r) => {
    // 고정 모드는 쥐고 있고 변통 모드는 흘려보낸다.
    const { value, basis } = weightedMode(r, MODE_MOBILITY);
    return { score: clampScore(value), basis };
  },
  B3: (r) => fromElement(r, ELEMENT_RISK),

  C1: (r) => fromElement(r, ELEMENT_INITIATIVE),
  C2: (r) => {
    // 불과 공기는 말로 부딪치고, 물과 흙은 삼킨다.
    const { value, basis } = weighted(r, ELEMENT_EXPRESSIVE);
    return { score: clampScore(value), basis };
  },
  C3: (r) => fromMode(r, MODE_MOBILITY),
  C4: (r) => {
    // 달이 물이면 밀착을 원하고, 공기면 거리를 둔다.
    const moon = r.moon.sign;
    const table: Record<ZodiacElement, number> = { 공기: 2, 불: 1, 흙: -1, 물: -2 };
    return {
      score: clampScore(table[moon.element]),
      basis: { key: "western.elements", parts: [{ body: "moon", sign: moon.index }] },
    };
  },

  D1: (r) => {
    const { value, basis } = weightedMode(r, MODE_MOBILITY);
    return { score: clampScore(value), basis };
  },
  D2: (r) => fromMode(r, MODE_MOBILITY),
  D3: (r) => {
    // 상승궁은 남에게 보이는 얼굴이라 평판 축에 바로 걸린다.
    const sign = r.asc?.sign ?? r.sun.sign;
    const table: Record<ZodiacElement, number> = { 불: 2, 공기: 2, 물: 0, 흙: -2 };
    return {
      score: clampScore(table[sign.element]),
      basis: r.asc
        ? { key: "western.asc", sign: sign.index }
        : { key: "western.noAsc", sun: sign.index },
    };
  },
  D4: (r) => fromMode(r, MODE_ENDURANCE),
};
