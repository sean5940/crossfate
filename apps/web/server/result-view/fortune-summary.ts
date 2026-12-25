import type { ReadingSentence } from "./result-reading-source";

export const FORTUNE_SUMMARY_LINES = 3;

// 문장 끝 부호. 줄임표(…)는 넣지 않아서 줄임표로 이어진 글은 한 문장으로 남는다
export const FORTUNE_SENTENCE_END = [".", "?", "!", "。", "？", "！"] as const;

// 끝 부호 바로 뒤에 붙어 같은 문장에 드는 닫는 부호
export const FORTUNE_SENTENCE_CLOSERS = ['"', "'", "”", "’", ")", "」", "』"] as const;

const END_CHARS: readonly string[] = FORTUNE_SENTENCE_END;
const CLOSER_CHARS: readonly string[] = FORTUNE_SENTENCE_CLOSERS;
/** 전각 끝 부호 뒤에는 띄어쓰기가 없다. 일본어·번체 글은 이 부호에서 바로 나눈다. 닫는 따옴표가 이어지면 따옴표 뒤 글까지 한 문장으로 본다. */
const FULL_WIDTH_END = /[\u3002\uff1f\uff01]/;

function splitLine(line: string): string[] {
  const parts: string[] = [];
  let start = 0;
  let i = 0;
  while (i < line.length) {
    if (!END_CHARS.includes(line.charAt(i))) {
      i += 1;
      continue;
    }
    let j = i;
    while (j < line.length && END_CHARS.includes(line.charAt(j))) j += 1;
    while (j < line.length && CLOSER_CHARS.includes(line.charAt(j))) j += 1;
    if (j >= line.length || /\s/.test(line.charAt(j)) || FULL_WIDTH_END.test(line.charAt(j - 1))) {
      parts.push(line.slice(start, j));
      start = j;
    }
    i = j;
  }
  parts.push(line.slice(start));
  return parts;
}

export function splitFortuneSentences(text: string): string[] {
  return text
    .split(/\r\n|\n|\r/)
    .flatMap(splitLine)
    .map((part) => part.trim())
    .filter((part) => part !== "");
}

export function pickFortuneSummary(year: readonly ReadingSentence[]): {
  lines: readonly string[];
  sentenceCount: number;
} {
  const sentences = year.flatMap((item) => splitFortuneSentences(item.text));
  return {
    lines: sentences.slice(0, FORTUNE_SUMMARY_LINES),
    sentenceCount: sentences.length,
  };
}
