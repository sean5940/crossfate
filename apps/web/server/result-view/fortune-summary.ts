import type { ReadingSentence } from "./result-reading-source";

export const FORTUNE_SUMMARY_LINES = 3;

export function pickFortuneSummary(
  year: readonly ReadingSentence[],
  month: readonly ReadingSentence[],
): { lines: readonly ReadingSentence[]; short: boolean } {
  const merged: ReadingSentence[] = [];
  const longest = Math.max(year.length, month.length);
  for (let i = 0; i < longest; i += 1) {
    const y = year[i];
    if (y) merged.push(y);
    const m = month[i];
    if (m) merged.push(m);
  }
  const lines = merged.slice(0, FORTUNE_SUMMARY_LINES);
  return { lines, short: lines.length < FORTUNE_SUMMARY_LINES };
}
