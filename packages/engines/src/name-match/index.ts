/**
 * 이름 궁합의 셈이다. 하위 경로 `@crossfate/engines/name-match` 로 부른다.
 * 셈은 획수 배열만 받는다. 이름을 모르는 화면(받은 빈 칸)도 같은 셈을 쓰고 이름은 `readHangulName` 이 따로 읽는다.
 */

/** 획을 세는 법이다. `line` 은 꺾이는 곳마다 나누고 `brush` 는 한 번에 긋는 줄을 한 획으로 센다. */
export type StrokeWay = "line" | "brush";

export const STROKE_WAYS = ["line", "brush"] as const satisfies readonly StrokeWay[];

/** 한 이름에 넣을 수 있는 글자 수다. */
export const MAX_SYLLABLES = 6;

/** 두 이름을 합쳐 이보다 적으면 더할 것이 없다. */
export const MIN_CELLS = 3;

export const CONSONANTS = ["ㄱ", "ㄴ", "ㄷ", "ㄹ", "ㅁ", "ㅂ", "ㅅ", "ㅇ", "ㅈ", "ㅊ", "ㅋ", "ㅌ", "ㅍ", "ㅎ"] as const;

const CONSONANT_STROKES: Readonly<Record<StrokeWay, readonly number[]>> = {
  line: [2, 2, 3, 5, 4, 4, 2, 1, 3, 4, 3, 4, 4, 3],
  brush: [1, 1, 2, 3, 3, 4, 2, 1, 2, 3, 2, 3, 4, 3],
};

/** 획수가 같은 모음끼리 묶은 표다. 두 세는 법이 같다. */
export const VOWELS_BY_STROKES: readonly (readonly [strokes: number, vowels: string])[] = [
  [1, "ㅡㅣ"],
  [2, "ㅏㅓㅗㅜㅢ"],
  [3, "ㅑㅕㅛㅠㅐㅔㅚㅟ"],
  [4, "ㅒㅖㅘㅝ"],
  [5, "ㅙㅞ"],
];

const VOWEL_STROKES = new Map(VOWELS_BY_STROKES.flatMap(([strokes, vowels]) => [...vowels].map((vowel) => [vowel, strokes] as const)));

/** 겹글자는 이루는 자음을 하나씩 센다. */
const PAIRED: Readonly<Record<string, string>> = {
  ㄲ: "ㄱㄱ", ㄸ: "ㄷㄷ", ㅃ: "ㅂㅂ", ㅆ: "ㅅㅅ", ㅉ: "ㅈㅈ", ㄳ: "ㄱㅅ", ㄵ: "ㄴㅈ", ㄶ: "ㄴㅎ",
  ㄺ: "ㄹㄱ", ㄻ: "ㄹㅁ", ㄼ: "ㄹㅂ", ㄽ: "ㄹㅅ", ㄾ: "ㄹㅌ", ㄿ: "ㄹㅍ", ㅀ: "ㄹㅎ", ㅄ: "ㅂㅅ",
};

const LEADS = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ";
const VOWELS = "ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ";
const TAILS = "ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ";

const FIRST = 0xac00;
const LAST = 0xd7a3;

/** 낱자 하나의 획수다. */
export function jamoStrokes(jamo: string, way: StrokeWay = "line"): number {
  const vowel = VOWEL_STROKES.get(jamo);
  if (vowel !== undefined) return vowel;
  let sum = 0;
  for (const one of PAIRED[jamo] ?? jamo) {
    const strokes = CONSONANT_STROKES[way][(CONSONANTS as readonly string[]).indexOf(one)];
    if (strokes === undefined) throw new RangeError("한글 낱자가 아니다");
    sum += strokes;
  }
  return sum;
}

export function isSyllable(char: string): boolean {
  const code = char.charCodeAt(0);
  return char.length === 1 && code >= FIRST && code <= LAST;
}

/** 완성된 한 글자를 첫소리·가운뎃소리·받침으로 나눈다. */
export function jamoOf(syllable: string): readonly string[] {
  if (!isSyllable(syllable)) throw new RangeError("완성된 한글 한 글자가 아니다");
  const at = syllable.charCodeAt(0) - FIRST;
  const tail = at % 28;
  return [LEADS[Math.floor(at / 588)]!, VOWELS[Math.floor((at % 588) / 28)]!, ...(tail === 0 ? [] : [TAILS[tail - 1]!])];
}

export function syllableStrokes(syllable: string, way: StrokeWay = "line"): number {
  return jamoOf(syllable).reduce((sum, jamo) => sum + jamoStrokes(jamo, way), 0);
}

export function nameStrokes(name: string, way: StrokeWay = "line"): number[] {
  return [...name].map((syllable) => syllableStrokes(syllable, way));
}

export type NameFault = "empty" | "letters" | "long";

export type NameReading = { ok: true; name: string } | { ok: false; fault: NameFault };

/** 빈칸과 가운뎃점과 붙임표다. 이 밖의 글자는 빼지 않고 틀렸다고 알린다. */
const SKIPPED = /[\s\u00b7\u2022\u2027\u30fb\uff65\u318d\u002d\u2010-\u2015\uff0d]/gu;

/** 친 글을 셀 수 있는 이름으로 읽는다. 풀어 쓴 한글은 합친다. 길어도 자르지 않는다. */
export function readHangulName(typed: string): NameReading {
  const name = typed.normalize("NFC").replace(SKIPPED, "");
  if (name === "") return { ok: false, fault: "empty" };
  if (![...name].every(isSyllable)) return { ok: false, fault: "letters" };
  return name.length > MAX_SYLLABLES ? { ok: false, fault: "long" } : { ok: true, name };
}

/** 앞에 놓인 이름이 0, 뒤에 놓인 이름이 1 이다. */
export type Side = 0 | 1;

export interface Placed<T> {
  side: Side;
  value: T;
}

/** 두 이름을 하나씩 번갈아 놓는다. 한쪽이 길면 남은 것을 뒤에 잇는다. */
export function alternate<T>(first: readonly T[], second: readonly T[]): Placed<T>[] {
  const placed: Placed<T>[] = [];
  for (let at = 0; at < Math.max(first.length, second.length); at += 1) {
    if (at < first.length) placed.push({ side: 0, value: first[at]! });
    if (at < second.length) placed.push({ side: 1, value: second[at]! });
  }
  return placed;
}

export interface Tally {
  /** 첫 줄부터 마지막 줄까지다. 마지막 줄은 두 칸이거나 1·0·0 세 칸이다. */
  rows: readonly (readonly number[])[];
  percent: number;
}

const isHundred = (row: readonly number[]) => row.length === 3 && row[0] === 1 && row[1] === 0 && row[2] === 0;

/** 이웃한 두 수를 더해 끝자리만 남기며 내려간다. 더해서 만든 줄이 1·0·0 이면 거기서 멈춘다. */
export function tally(first: readonly number[]): Tally {
  if (first.length < MIN_CELLS) throw new RangeError("세 칸부터 셀 수 있다");
  const rows: number[][] = [[...first]];
  let row = rows[0]!;
  while (row.length > 2) {
    const above = row;
    row = above.slice(1).map((value, at) => (above[at]! + value) % 10);
    rows.push(row);
    if (isHundred(row)) return { rows, percent: 100 };
  }
  return { rows, percent: row[0]! * 10 + row[1]! };
}

/** 두 획수 배열을 번갈아 놓고 센다. */
export function matchStrokes(first: readonly number[], second: readonly number[]): Tally {
  return tally(alternate(first, second).map(({ value }) => value));
}

/** 두 이름의 점수만 낸다. */
export function matchNames(first: string, second: string, way: StrokeWay = "line"): number {
  return matchStrokes(nameStrokes(first, way), nameStrokes(second, way)).percent;
}
