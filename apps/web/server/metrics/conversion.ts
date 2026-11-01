// TASK-0a 스텁. 몸체는 구현 task 가 채운다(ADR-0018 6절).
import type { LuckDeepPurchaseRow, PersonalResultRow } from "./conversion-source";
import type { Period } from "./period";

export interface ConversionResult {
  period: Period;
  results: number;
  convertedResults: number;
  ratePercent: number | null;
  orphanPaid: number;
}

export function computeConversion(
  _results: readonly PersonalResultRow[],
  _purchases: readonly LuckDeepPurchaseRow[],
  period: Period,
): ConversionResult {
  return { period, results: 0, convertedResults: 0, ratePercent: null, orphanPaid: 0 };
}

export function formatConversion(_result: ConversionResult): string[] {
  return [];
}
