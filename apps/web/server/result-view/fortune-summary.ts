// TASK-0a 스텁. 몸체는 구현 task 가 채운다(ADR-0016 6절).
import type { ReadingSentence } from "./result-reading-source";

export const FORTUNE_SUMMARY_LINES = 3;

export function pickFortuneSummary(
  _year: readonly ReadingSentence[],
  _month: readonly ReadingSentence[],
): { lines: readonly ReadingSentence[]; short: boolean } {
  return { lines: [], short: false };
}
