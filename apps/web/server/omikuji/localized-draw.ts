/**
 * 뽑은 결과를 언어별 글로 옮긴다(ADR-0074 6절). 순수 모듈이고 화면은 아직 부르지 않는다.
 * 지금은 이름과 타입만 있는 스텁이다.
 */
import type { ExpressionLocale } from "../../content/expressions/types";
import {
  OMIKUJI_FORTUNE_ITEMS,
  OMIKUJI_SLIP_GRADES,
  type OmikujiFortuneItem,
  type OmikujiSlipPool,
} from "../../content/omikuji/slips.ko";
import type { SlipOutcome } from "./draw";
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

/** 뽑은 결과를 그 언어의 글로 옮긴다. `outcome` 은 바꾸지 않는다. 스텁은 글이 모두 비어 있다. */
export function localizeSlip(outcome: SlipOutcome, locale: DrawLocale): LocalizedSlipView {
  void outcome;
  return {
    locale,
    drawName: "",
    gradeName: "",
    gradeDescription: null,
    items: OMIKUJI_FORTUNE_ITEMS.map((item) => ({ item, name: "", line: "" })),
    poemForm: null,
    poem: ["", "", ""],
  };
}

/** 스텁이 늘 내는 결과다. */
const STUB_OUTCOME: SlipOutcome = {
  grade: OMIKUJI_SLIP_GRADES[0],
  stickNo: 1,
  poemNo: 1,
  artNo: 1,
  itemLines: OMIKUJI_FORTUNE_ITEMS.map(() => 0),
};

/** 쪽지를 뽑아 그 언어의 글로 옮긴다. 요청 키와 언어는 뽑기 결과에 닿지 않는다. 스텁은 난수기를 부르지 않는다. */
export function drawLocalizedSlip(input: {
  requestKey: string;
  locale: DrawLocale;
  random: RandomSource;
  pool?: OmikujiSlipPool;
}): { outcome: SlipOutcome; view: LocalizedSlipView } {
  return { outcome: STUB_OUTCOME, view: localizeSlip(STUB_OUTCOME, input.locale) };
}
