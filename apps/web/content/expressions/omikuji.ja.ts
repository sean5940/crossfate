/** 일본어 뽑기 표현 자료다. 아직 글이 없는 빈 틀이다. */
import type { OmikujiFortuneItem } from "../omikuji/slips.ko";
import type { OmikujiExpressionPack, Sourced } from "./types";

const EMPTY_NAME: Sourced<string> = { value: "", sources: [] };
const EMPTY_GRADE = { name: EMPTY_NAME, description: "" };
const EMPTY_ITEM = { name: EMPTY_NAME };
const EMPTY_LINES: Readonly<Record<OmikujiFortuneItem, readonly string[]>> = {
  wish: [],
  waiting: [],
  lost: [],
  travel: [],
  business: [],
  study: [],
  love: [],
  health: [],
};

export const OMIKUJI_EXPRESSIONS_JA: OmikujiExpressionPack = {
  locale: "ja",
  name: EMPTY_NAME,
  grades: {
    daikichi: EMPTY_GRADE,
    kichi: EMPTY_GRADE,
    chukichi: EMPTY_GRADE,
    shokichi: EMPTY_GRADE,
    hankichi: EMPTY_GRADE,
    suekichi: EMPTY_GRADE,
    sueshokichi: EMPTY_GRADE,
    shokyo: EMPTY_GRADE,
    kyo: EMPTY_GRADE,
    daikyo: EMPTY_GRADE,
  },
  items: {
    wish: EMPTY_ITEM,
    waiting: EMPTY_ITEM,
    lost: EMPTY_ITEM,
    travel: EMPTY_ITEM,
    business: EMPTY_ITEM,
    study: EMPTY_ITEM,
    love: EMPTY_ITEM,
    health: EMPTY_ITEM,
  },
  lines: {
    daikichi: EMPTY_LINES,
    kichi: EMPTY_LINES,
    chukichi: EMPTY_LINES,
    shokichi: EMPTY_LINES,
    hankichi: EMPTY_LINES,
    suekichi: EMPTY_LINES,
    sueshokichi: EMPTY_LINES,
    shokyo: EMPTY_LINES,
    kyo: EMPTY_LINES,
    daikyo: EMPTY_LINES,
  },
  poemForm: "",
  poems: {
    daikichi: [],
    kichi: [],
    chukichi: [],
    shokichi: [],
    hankichi: [],
    suekichi: [],
    sueshokichi: [],
    shokyo: [],
    kyo: [],
    daikyo: [],
  },
};
