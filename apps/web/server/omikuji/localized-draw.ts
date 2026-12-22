/**
 * 뽑은 결과를 언어별 글로 옮긴다(ADR-0074 6절). 순수 모듈이고 화면은 아직 부르지 않는다.
 * 등급과 번호는 `drawSlipOutcome` 이 난수만으로 정한다. 언어는 글을 고를 때만 쓴다.
 */
import { omikujiExpressions } from "../../content/expressions/index";
import type { ExpressionLocale } from "../../content/expressions/types";
import {
  OMIKUJI_FORTUNE_ITEMS,
  OMIKUJI_FORTUNE_ITEM_LABELS,
  OMIKUJI_SLIP_GRADE_LABELS,
  OMIKUJI_SLIP_POOL_KO,
  type OmikujiFortuneItem,
  type OmikujiSlipPool,
} from "../../content/omikuji/slips.ko";
import { drawSlipOutcome, type SlipOutcome } from "./draw";
import type { RandomSource } from "./random";

export type DrawLocale = "ko" | ExpressionLocale;

export interface LocalizedSlipView {
  locale: DrawLocale;
  drawName: string;
  gradeName: string;
  gradeDescription: string | null;
  items: readonly { item: OmikujiFortuneItem; name: string; line: string }[];
  poemForm: string | null;
  poem: readonly [string, string, string];
}

const DRAW_NAME_KO = "오미쿠지";

/** 번호에 맞는 글을 낸다. 없으면 빈 글을 보이지 않고 오류를 낸다. 자료가 번호를 모두 덮는지는 `expressionPackViolations` 가 본다. */
function required<T>(value: T | undefined, what: string): T {
  if (value === undefined) throw new RangeError(`localizeSlip: ${what} 에 맞는 글이 없다`);
  return value;
}

function viewOf(outcome: SlipOutcome, locale: DrawLocale, ko: OmikujiSlipPool): LocalizedSlipView {
  const { grade, poemNo, itemLines } = outcome;
  const pack = locale === "ko" ? null : omikujiExpressions(locale);
  const lines = (pack ?? ko).lines[grade];
  const items = OMIKUJI_FORTUNE_ITEMS.map((item, at) => {
    const lineNo = itemLines[at] ?? 0;
    return {
      item,
      name: pack ? pack.items[item].name.value : OMIKUJI_FORTUNE_ITEM_LABELS[item],
      line: required(lines[item][lineNo - 1], `${locale} ${grade} ${item} ${lineNo}번`),
    };
  });
  const poemLabel = `${locale} ${grade} 시 ${poemNo}번`;

  if (pack === null) {
    const poem = required(ko.poems[grade].find(({ no }) => no === poemNo), poemLabel);
    return {
      locale,
      drawName: DRAW_NAME_KO,
      gradeName: OMIKUJI_SLIP_GRADE_LABELS[grade].ko,
      gradeDescription: null,
      items,
      poemForm: null,
      poem: [poem.chojang, poem.jungjang, poem.jongjang],
    };
  }
  return {
    locale,
    drawName: pack.name.value,
    gradeName: pack.grades[grade].name.value,
    gradeDescription: pack.grades[grade].description,
    items,
    poemForm: pack.poemForm,
    poem: required(pack.poems[grade].find(({ no }) => no === poemNo), poemLabel).lines,
  };
}

/** 뽑은 결과를 그 언어의 글로 옮긴다. `outcome` 은 바꾸지 않는다. */
export function localizeSlip(outcome: SlipOutcome, locale: DrawLocale): LocalizedSlipView {
  return viewOf(outcome, locale, OMIKUJI_SLIP_POOL_KO);
}

/** 쪽지를 뽑아 그 언어의 글로 옮긴다. 요청 키와 언어는 뽑기 결과에 닿지 않는다. */
export function drawLocalizedSlip(input: {
  requestKey: string;
  locale: DrawLocale;
  random: RandomSource;
  pool?: OmikujiSlipPool;
}): { outcome: SlipOutcome; view: LocalizedSlipView } {
  const pool = input.pool ?? OMIKUJI_SLIP_POOL_KO;
  const outcome = drawSlipOutcome(input.random, pool);
  return { outcome, view: viewOf(outcome, input.locale, pool) };
}
