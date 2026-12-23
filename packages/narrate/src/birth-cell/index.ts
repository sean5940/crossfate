/**
 * 자기 칸(태어난 날 × 띠)의 이름과 글(ADR-0079 2.4·2.5).
 *
 * 날짜 글 366개, 띠 글 12개, 잇는 글 144개를 엮어 칸 4,392개의 이름과 글을 만든다.
 */

import { birthCellOf, type BirthCell, type BirthInput } from "@crossfate/engines";

import type { NarrateLocale } from "../timing";
import { CELL_BRIDGES } from "./bridges";
import { DATE_PROFILES } from "./date-profiles";
import { DDI_PROFILES } from "./ddi-profiles";

export { CELL_BRIDGES, DATE_PROFILES, DDI_PROFILES };
export type { DateProfile, DdiProfile } from "./types";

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

/** 칸 하나의 이름과 글을 엮는다. `allBirthCells` 가 내는 칸을 받는다. */
export function birthCellText({
  month,
  dateIndex,
  ddiBranch,
}: Pick<BirthCell, "month" | "dateIndex" | "ddiBranch">): BirthCellText {
  const date = DATE_PROFILES[dateIndex]!;
  const ddi = DDI_PROFILES[ddiBranch]!;
  const bridge = CELL_BRIDGES[month - 1]![ddiBranch]!;
  return { name: `${date.prefix} ${ddi.suffix}`, text: `${date.sentence} ${ddi.sentence} ${bridge}` };
}

/** `basis` 는 근거 문장이다. 1월·2월생에게는 입춘 문장이 하나 더 붙는다. */
export type BirthCellView = { index: number; name: string; text: string; basis: readonly string[] };

/**
 * 화면에 그릴 자기 칸. 한국어가 아니거나 칸을 셀 수 없으면 null 이다.
 * 적은 날짜와 시각을 그대로 쓴다. 출생지 경도나 표준시로 고치지 않는다.
 */
export function birthCellView({ date, time }: BirthInput, locale: NarrateLocale): BirthCellView | null {
  if (locale !== "ko") return null;
  const [year = NaN, month = NaN, day = NaN] = date.split("-").map(Number);
  const [hour = NaN, minute = NaN] = time ? time.split(":").map(Number) : [];
  const cell = birthCellOf({ year, month, day }, time ? { hour, minute } : undefined);
  if (cell === null) return null;
  return {
    index: cell.index,
    ...birthCellText(cell),
    basis: cell.month <= 2 ? [CELL_BASIS_TEXT, CELL_IPCHUN_TEXT] : [CELL_BASIS_TEXT],
  };
}

/** 두 글에 함께 나오는 가장 긴 연속 구간의 글자 수. */
export function longestCommonRun(a: string, b: string): number {
  const right = Array.from(b);
  let longest = 0;
  let previous: number[] = [];
  for (const char of a) {
    const current = right.map((other, j) => (char === other ? (previous[j - 1] ?? 0) + 1 : 0));
    longest = current.reduce((max, run) => Math.max(max, run), longest);
    previous = current;
  }
  return longest;
}
