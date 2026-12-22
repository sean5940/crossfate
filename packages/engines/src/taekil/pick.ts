/**
 * 목적과 달을 받아 좋은 날을 고른다(Product ADR-0071 2절 4·6절).
 * 고르는 규칙은 상수로 두고 고르는 함수는 아직 스텁이다.
 */

import type { DateKey, LunarDate } from "../lunar/types";
import type { ManseError } from "../manse/types";
import type { Pillar } from "../saju/ganzhi";
import type { TenGod } from "../saju/tenGods";
import type { BirthInput } from "../types";

/** 이사·혼인·개업·계약. */
export type TaekilPurpose = "move" | "marriage" | "opening" | "contract";

/** `YYYY-MM` 꼴이다. */
export type YearMonth = string;

export const TAEKIL_MAX_PICKS = 5;

/** `sonFree` 가 `required` 면 손 없는 날만 고르고 `preferred` 면 손 없는 날을 앞에 둔다. */
export const TAEKIL_RULES: Readonly<
  Record<TaekilPurpose, { favored: readonly TenGod[]; sonFree: "required" | "preferred" }>
> = {
  move: { favored: ["정인", "편인", "정재", "식신"], sonFree: "required" },
  marriage: { favored: ["정재", "정관", "정인"], sonFree: "preferred" },
  opening: { favored: ["식신", "정재", "편재"], sonFree: "preferred" },
  contract: { favored: ["정관", "정인", "정재"], sonFree: "preferred" },
};

export interface TaekilDay {
  date: DateKey;
  lunar: LunarDate;
  sonFree: boolean;
  iljin: Pillar;
  relation: TenGod;
}

export interface TaekilPick extends TaekilDay {
  relationLabel: string;
  reason: string;
}

export interface TaekilMonth {
  ok: true;
  purpose: TaekilPurpose;
  month: YearMonth;
  /** 그 달의 모든 날. */
  days: readonly TaekilDay[];
  /** 0개부터 `TAEKIL_MAX_PICKS` 개까지이고 모두 `month` 안의 날이다. */
  picks: readonly TaekilPick[];
  /** `picks` 가 비면 `no_pick` 이다. */
  emptyReason: "no_pick" | null;
  rules: string;
  disclaimer: string;
}

export type TaekilResult = TaekilMonth | { ok: false; error: ManseError | "invalid_month" };

export function pickTaekil(input: BirthInput, purpose: TaekilPurpose, month: YearMonth): TaekilResult {
  return { ok: false, error: "invalid_month" };
}
