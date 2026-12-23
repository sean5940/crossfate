/**
 * 자기 칸(태어난 날 × 띠)의 이름과 글(ADR-0079 2.4·2.5).
 *
 * 지금은 이름과 타입과 고정 문장만 있다. 글 자료는 비어 있고 `birthCellView` 는 늘 null 이라 화면에 나오지 않는다.
 */

import type { BirthCell, BirthInput } from "@crossfate/engines";

import type { NarrateLocale } from "../timing";

export type DateProfile = { prefix: string; sentence: string };
export type DdiProfile = { suffix: string; sentence: string };

/** 날짜마다 하나씩, `dateIndex` 순서다. */
export const DATE_PROFILES: readonly DateProfile[] = [];

/** 띠마다 하나씩, 자부터 해까지다. */
export const DDI_PROFILES: readonly DdiProfile[] = [];

/** `[월 - 1][띠 지지]` 로 찾는 이음 문장. */
export const CELL_BRIDGES: readonly (readonly string[])[] = [];

export const CELL_BASIS_TEXT = "이 유형은 태어난 날과 띠만으로 정한 것입니다.";
export const CELL_IPCHUN_TEXT = "1월·2월에 태어난 분의 띠는 입춘을 기준으로 셈했습니다.";

/** 칸 이름과 글에 쓰지 않는 말. */
export const BIRTH_CELL_FORBIDDEN_WORDS: readonly string[] = [
  "사주",
  "태국",
  "별자리",
  "수비학",
  "네 체계",
  "교차",
  "입춘",
];

export type BirthCellText = { name: string; text: string };

/** 칸 하나의 이름과 글을 엮는다. */
export function birthCellText(_cell: Pick<BirthCell, "month" | "dateIndex" | "ddiBranch">): BirthCellText {
  return { name: "", text: "" };
}

/** `basis` 는 근거 문장이다. 1월·2월생에게는 입춘 문장이 하나 더 붙는다. */
export type BirthCellView = { index: number; name: string; text: string; basis: readonly string[] };

/** 화면에 그릴 자기 칸. 한국어가 아니거나 칸을 셀 수 없으면 null 이다. */
export function birthCellView(_input: BirthInput, _locale: NarrateLocale): BirthCellView | null {
  return null;
}

/** 두 글에 함께 나오는 가장 긴 연속 구간의 글자 수. */
export function longestCommonRun(_a: string, _b: string): number {
  return 0;
}
