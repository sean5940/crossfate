/**
 * 운세 뽑기 쪽지의 한국어 문구 2판이다 (ADR-0075 6절). 1판(`slips.ko.ts`)은 이미 발급한 쪽지가 읽으므로 고치지 않는다.
 *
 * 지금은 이름과 타입만 있는 스텁이다. 라벨은 빈 문자열이고 문구 풀과 금지어 목록은 비어 있다.
 */

import type { OmikujiPoem, OmikujiSlipGrade } from "./slips.ko";

/** 쪽지 한 장이 어느 문구 판으로 발급됐는지다. */
export type OmikujiCopyEdition = 1 | 2;

/** 새 쪽지를 발급할 문구 판이다. */
export const OMIKUJI_COPY_EDITION_CURRENT = 2 as const;

/** 2판 항목 열 개다. 화면에 나오는 차례와 같다. */
export const OMIKUJI_FORTUNE_ITEMS_V2 = [
  "wish",
  "business",
  "love",
  "waiting",
  "study",
  "travel",
  "move",
  "lost",
  "gossip",
  "health",
] as const;

export type OmikujiFortuneItemV2 = (typeof OMIKUJI_FORTUNE_ITEMS_V2)[number];

/** 1판에 없던 항목 둘이다. 이 차례로 `extra_item_lines` 에 담는다. */
export const OMIKUJI_EXTRA_ITEMS_V2 = ["move", "gossip"] as const;

export const OMIKUJI_FORTUNE_ITEM_LABELS_V2: Record<OmikujiFortuneItemV2, string> = {
  wish: "",
  business: "",
  love: "",
  waiting: "",
  study: "",
  travel: "",
  move: "",
  lost: "",
  gossip: "",
  health: "",
};

export const OMIKUJI_SLIP_GRADE_LABELS_V2: Record<OmikujiSlipGrade, { ko: string; hanja: string }> = {
  daikichi: { ko: "", hanja: "" },
  kichi: { ko: "", hanja: "" },
  chukichi: { ko: "", hanja: "" },
  shokichi: { ko: "", hanja: "" },
  hankichi: { ko: "", hanja: "" },
  suekichi: { ko: "", hanja: "" },
  sueshokichi: { ko: "", hanja: "" },
  shokyo: { ko: "", hanja: "" },
  kyo: { ko: "", hanja: "" },
  daikyo: { ko: "", hanja: "" },
};

export interface OmikujiSlipPoolV2 {
  lines: Record<OmikujiSlipGrade, Record<OmikujiFortuneItemV2, readonly string[]>>;
  poems: Record<OmikujiSlipGrade, readonly OmikujiPoem[]>;
}

const emptyLines = (): Record<OmikujiFortuneItemV2, readonly string[]> => ({
  wish: [],
  business: [],
  love: [],
  waiting: [],
  study: [],
  travel: [],
  move: [],
  lost: [],
  gossip: [],
  health: [],
});

export const OMIKUJI_SLIP_POOL_KO_V2: OmikujiSlipPoolV2 = {
  lines: {
    daikichi: emptyLines(),
    kichi: emptyLines(),
    chukichi: emptyLines(),
    shokichi: emptyLines(),
    hankichi: emptyLines(),
    suekichi: emptyLines(),
    sueshokichi: emptyLines(),
    shokyo: emptyLines(),
    kyo: emptyLines(),
    daikyo: emptyLines(),
  },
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

/** 한국어 화면에 보이면 안 되는 낱말 넷이다. 셋째는 한자라 코드 점 이스케이프로 적는다. */
export const OMIKUJI_HIDDEN_TERMS = ["오미쿠지", "おみくじ", "\u5fa1\u795e\u7c64", "신사"] as const;

export const GUSEOL_FORBIDDEN_TERMS: readonly string[] = [];

export const MOVE_FORBIDDEN_TERMS: readonly string[] = [];

export const MOVE_FORBIDDEN_PATTERNS: readonly RegExp[] = [];

export const HEALTH_FORBIDDEN_TERMS_V2: readonly string[] = [];

/** 문구 풀의 어긋난 점을 글로 낸다. 빈 배열이면 어긋난 점이 없다는 뜻이다. 스텁이라 아직 검사하지 않는다. */
export function validateOmikujiSlipsV2(pool: OmikujiSlipPoolV2): string[] {
  void pool;
  return [];
}
