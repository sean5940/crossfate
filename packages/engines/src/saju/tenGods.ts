/**
 * 십신 판정.
 *
 * 일간을 기준으로 다른 글자와의 오행·음양 관계를 열 갈래로 나눈다.
 * 판정 축 매핑이 기대는 값이 여기서 나온다.
 */

import type { Element, Polarity } from "./ganzhi.js";

export type TenGod =
  | "비견" | "겁재"
  | "식신" | "상관"
  | "정재" | "편재"
  | "정관" | "편관"
  | "정인" | "편인";

/** 오행 상생 순환. 목이 화를 낳는다. */
const GENERATES: Record<Element, Element> = {
  목: "화",
  화: "토",
  토: "금",
  금: "수",
  수: "목",
};

/** 오행 상극 순환. 목이 토를 이긴다. */
const CONTROLS: Record<Element, Element> = {
  목: "토",
  토: "수",
  수: "화",
  화: "금",
  금: "목",
};

/**
 * 일간에서 본 상대 글자의 십신.
 *
 * 음양이 같으면 편(치우침), 다르면 정(바름)으로 가르는 것이 기본이지만
 * 식상과 비겁은 반대로 붙는다. 이 비대칭이 실수하기 쉬운 지점이다.
 */
export function tenGod(
  dayElement: Element,
  dayPolarity: Polarity,
  targetElement: Element,
  targetPolarity: Polarity,
): TenGod {
  const same = dayPolarity === targetPolarity;

  // 같은 오행: 비겁
  if (targetElement === dayElement) return same ? "비견" : "겁재";

  // 일간이 낳는 오행: 식상. 음양이 같으면 식신이다.
  if (GENERATES[dayElement] === targetElement) return same ? "식신" : "상관";

  // 일간이 이기는 오행: 재성. 음양이 다르면 정재다.
  if (CONTROLS[dayElement] === targetElement) return same ? "편재" : "정재";

  // 일간을 이기는 오행: 관성. 음양이 다르면 정관이다.
  if (CONTROLS[targetElement] === dayElement) return same ? "편관" : "정관";

  // 남은 경우는 일간을 낳는 오행: 인성. 음양이 다르면 정인이다.
  return same ? "편인" : "정인";
}

export type TenGodCount = Record<TenGod, number>;

export function emptyTenGodCount(): TenGodCount {
  return {
    비견: 0, 겁재: 0,
    식신: 0, 상관: 0,
    정재: 0, 편재: 0,
    정관: 0, 편관: 0,
    정인: 0, 편인: 0,
  };
}

/** 십신을 다섯 갈래로 묶은 집계. 축 매핑은 대개 이 단위를 본다. */
export interface TenGodGroups {
  /** 비견 + 겁재. 독립과 경쟁. */
  비겁: number;
  /** 식신 + 상관. 표현과 산출. */
  식상: number;
  /** 정재 + 편재. 재물. */
  재성: number;
  /** 정관 + 편관. 규율과 조직. */
  관성: number;
  /** 정인 + 편인. 학습과 내면. */
  인성: number;
}

export function groupTenGods(count: TenGodCount): TenGodGroups {
  return {
    비겁: count.비견 + count.겁재,
    식상: count.식신 + count.상관,
    재성: count.정재 + count.편재,
    관성: count.정관 + count.편관,
    인성: count.정인 + count.편인,
  };
}

export type ElementCount = Record<Element, number>;

export function emptyElementCount(): ElementCount {
  return { 목: 0, 화: 0, 토: 0, 금: 0, 수: 0 };
}
