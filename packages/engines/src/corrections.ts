/**
 * 계산을 고친 갈래의 이름표. 운영 계산은 늘 `ALL_CORRECTIONS` 다.
 *
 * 이 파일은 `index.ts` 에서 내보내지 않는다. 갈래를 골라 켜는 입구는
 * `internal/corrections.ts` 하나다.
 */

export type CalcCorrection =
  | "thai_source"
  | "lunar_ut"
  | "clock_history"
  | "longitude"
  | "late_zi_rule"
  | "term_table"
  | "lunar_year_seam";

export type Corrections = ReadonlySet<CalcCorrection>;

export const CALC_CORRECTIONS: readonly CalcCorrection[] = [
  "thai_source",
  "lunar_ut",
  "clock_history",
  "longitude",
  "late_zi_rule",
  "term_table",
  "lunar_year_seam",
];

export const ALL_CORRECTIONS: Corrections = new Set(CALC_CORRECTIONS);
export const NO_CORRECTIONS: Corrections = new Set();
