/**
 * 자기 칸(태어난 날 × 띠)의 이름과 글(ADR-0079 2.4·2.5).
 *
 * 날짜 글 366개, 띠 글 12개, 잇는 글 144개를 엮어 칸 4,392개의 이름과 글을 만든다.
 * 앞말이 날짜마다 하나라 칸 이름을 보면 태어난 달과 날이 풀린다. 개인 결과 밖에서는 계절 이름(`birthCellSeasonView`)을 쓴다.
 */

import { birthCellOf, type BirthCell, type BirthInput } from "@crossfate/engines";

import type { Locale } from "../locale";
import { CELL_BRIDGES } from "./bridges";
import { DATE_PROFILES } from "./date-profiles";
import { DDI_PROFILES } from "./ddi-profiles";
import { BIRTH_CELL_PACKS, birthCellPackOf, type BirthCellLocale } from "./packs";
import type { BirthCellPack } from "./types";

export { BIRTH_CELL_PACKS, CELL_BRIDGES, DATE_PROFILES, DDI_PROFILES };
export { CELL_BASIS_TEXT, CELL_IPCHUN_TEXT } from "./packs";
export type { BirthCellLocale } from "./packs";
export type { BirthCellPack, DateProfile, DdiProfile } from "./types";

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

function nameOf(pack: BirthCellPack, front: string, ddiBranch: number): string {
  return pack.name.replace("{date}", front).replace("{ddi}", pack.ddis[ddiBranch]!.suffix);
}

/** 칸 하나의 이름과 글을 엮는다. `allBirthCells` 가 내는 칸을 받는다. */
export function birthCellText(
  { month, dateIndex, ddiBranch }: Pick<BirthCell, "month" | "dateIndex" | "ddiBranch">,
  locale: BirthCellLocale = "ko",
): BirthCellText {
  const pack = BIRTH_CELL_PACKS[locale];
  const date = pack.dates[dateIndex]!;
  const sentences = [date.sentence, pack.ddis[ddiBranch]!.sentence, pack.bridges[month - 1]![ddiBranch]!];
  return { name: nameOf(pack, date.prefix, ddiBranch), text: sentences.join(pack.join) };
}

/** 적은 날짜와 시각을 그대로 쓴다. 출생지 경도나 표준시로 고치지 않는다. */
function cellOfInput({ date, time }: Pick<BirthInput, "date" | "time">): BirthCell | null {
  const [year = NaN, month = NaN, day = NaN] = date.split("-").map(Number);
  const [hour = NaN, minute = NaN] = time ? time.split(":").map(Number) : [];
  return birthCellOf({ year, month, day }, time ? { hour, minute } : undefined);
}

/** 입춘과 설 사이가 드는 달이다. 띠를 다른 날 바꾸는 나라의 언어는 자료에서 따로 고른다. */
const YEAR_TURN_MONTHS: readonly number[] = [1, 2];

/** `basis` 는 근거 문장이다. 띠가 바뀌는 날 무렵에 태어났으면 띠를 가르는 날 문장이 하나 더 붙는다. */
export type BirthCellView = { index: number; name: string; text: string; basis: readonly string[] };

/** 개인 결과에 그릴 자기 칸. 글이 없는 언어이거나 칸을 셀 수 없으면 null 이다. */
export function birthCellView(input: BirthInput, locale: Locale): BirthCellView | null {
  const pack = birthCellPackOf(locale);
  const cell = pack && cellOfInput(input);
  if (!pack || !cell) return null;
  return {
    index: cell.index,
    ...birthCellText(cell, locale as BirthCellLocale),
    basis: (pack.yearTurnMonths ?? YEAR_TURN_MONTHS).includes(cell.month) ? [pack.basis, pack.yearTurn] : [pack.basis],
  };
}

/** 궁합과 그룹에 그릴 이름. `basis` 는 무엇으로 지었는지 밝히는 문장이다. */
export type BirthCellSeasonView = { name: string; basis: string };

/**
 * 다른 사람에게 보이는 자기 칸 이름. 날짜 앞말 자리에 태어난 계절을 넣어 달과 날이 드러나지 않는다.
 * 남반구에서 태어났으면 여섯 달을 옮겨 그곳의 계절로 본다.
 */
export function birthCellSeasonView(input: Pick<BirthInput, "date" | "time" | "lat">, locale: Locale): BirthCellSeasonView | null {
  const pack = birthCellPackOf(locale);
  const cell = pack && cellOfInput(input);
  if (!pack || !cell) return null;
  const shift = (input.lat ?? 0) < 0 ? 6 : 0;
  const season = pack.seasons[(cell.month - 1 + shift) % 12]!;
  return { name: nameOf(pack, season, cell.ddiBranch), basis: pack.shortBasis };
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
