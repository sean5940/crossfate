/**
 * 만세력·일진·택일이 돌려주는 글을 한곳에 둔다(Product ADR-0071 6절).
 * 아직 글을 짓지 않아 모든 칸이 비어 있다.
 */

import type { Stem } from "../saju/ganzhi";
import type { TenGod } from "../saju/tenGods";
import type { TaekilPurpose } from "../taekil/pick";

const EMPTY_ROW: Readonly<Record<Stem, string>> = {
  갑: "",
  을: "",
  병: "",
  정: "",
  무: "",
  기: "",
  경: "",
  신: "",
  임: "",
  계: "",
};

/** 태어난 날 천간 → 그날 일진의 천간 → 글. 100칸이다. */
export const DAILY_TEXTS: Readonly<Record<Stem, Readonly<Record<Stem, string>>>> = {
  갑: EMPTY_ROW,
  을: EMPTY_ROW,
  병: EMPTY_ROW,
  정: EMPTY_ROW,
  무: EMPTY_ROW,
  기: EMPTY_ROW,
  경: EMPTY_ROW,
  신: EMPTY_ROW,
  임: EMPTY_ROW,
  계: EMPTY_ROW,
};

/** 목적 → 십신 → 고른 까닭 글. 손 없는 날이면 `sonFree`, 아니면 `plain` 을 쓴다. */
export const TAEKIL_REASON_TEMPLATES: Readonly<
  Record<TaekilPurpose, Readonly<Partial<Record<TenGod, { sonFree: string; plain: string }>>>>
> = {
  move: {},
  marriage: {},
  opening: {},
  contract: {},
};

export const MANSE_RULES_TEXT: string = "";
export const TAEKIL_RULES_TEXT: string = "";
export const DISCLAIMER_TEXT: string = "";

/** 이 파일이 가진 모든 글. 금지 표현을 훑는 시험이 쓴다. */
export function listAllTextTemplates(): readonly string[] {
  return [];
}
