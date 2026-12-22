/** 결과 화면에서 계산 기준을 알리는 안내의 자리. 글은 아직 비어 있고 화면에도 넣지 않았다. */

import type { Locale } from "./locale";

export type CalculationBasisItemId =
  | "day_boundary"
  | "late_zi_hour"
  | "longitude"
  | "clock_history"
  | "lunar"
  | "thai_source";

/** 화면에 놓는 순서다. */
export const CALCULATION_BASIS_ITEM_IDS: readonly CalculationBasisItemId[] = [
  "day_boundary",
  "late_zi_hour",
  "longitude",
  "clock_history",
  "lunar",
  "thai_source",
];

export interface CalculationBasisNoticeData {
  title: string;
  items: readonly { id: CalculationBasisItemId; text: string }[];
}

/** 안내는 한국어판과 영어판에만 있다. */
export function calculationBasisNotice(_locale: Extract<Locale, "ko" | "en">): CalculationBasisNoticeData {
  return { title: "", items: CALCULATION_BASIS_ITEM_IDS.map((id) => ({ id, text: "" })) };
}
