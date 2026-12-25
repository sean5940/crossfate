/** 이름 궁합의 짧은 셈 도우미다. 브라우저가 함께 쓰므로 글을 끌어오지 않는다. */
import { alternate, jamoOf, jamoStrokes, nameStrokes, type Side } from "@crossfate/engines/name-match";

import type { BoardCell } from "./board";
import { withEul, withGwa } from "./josa";

/** 한쪽 이름이다. 보내는 쪽의 이름을 모르면 `hangul` 이 null 이다. */
export interface Person {
  /** 화면에 적는 이름이다. */
  shown: string;
  hangul: string | null;
  strokes: readonly number[];
}

export const personOf = (hangul: string, shown = hangul): Person => ({ shown, hangul, strokes: nameStrokes(hangul) });

/** 두 이름을 번갈아 놓은 첫 줄이다. */
export function cellsOf(first: Person, second: Person): BoardCell[] {
  const letters = ({ strokes, hangul }: Person) => strokes.map((value, at) => ({ strokes: value, letter: hangul?.[at] ?? null }));
  return alternate(letters(first), letters(second)).map(({ side, value }) => ({ side, ...value }));
}

/** 빈 칸이다. 친 글자가 있으면 글자만 놓고 폭은 빈 칸으로 둔다. */
export const blankCells = (side: Side, letters: readonly string[], count: number): BoardCell[] =>
  Array.from({ length: count }, (_, at) => ({ side, strokes: null, letter: letters[at] ?? null }));

/** 「ㄱ2 ㅣ1 ㅁ4」 */
export const jamoText = (syllable: string): string => jamoOf(syllable).map((jamo) => `${jamo}${jamoStrokes(jamo)}`).join(" ");

/** 0부터 99까지 열씩 끊고 100은 따로 둔다. */
export const bandOf = (percent: number): number => Math.floor(percent / 10);

/** `{name}` 자리를 채운다. 공용 `fmt` 는 풀이 꾸러미를 거쳐 와서 이 화면의 브라우저 코드에는 쓰지 않는다. */
export const fill = (template: string, values: Readonly<Record<string, string | number>>): string =>
  template.replace(/\{(\w+)\}/g, (whole, key: string) => String(values[key] ?? whole));

/** 제목 줄에 적는 이름이다. 다른 글자로 쳤으면 한글을 함께 쓴다(「Emma 엠마」). */
export const nameTag = ({ shown, hangul }: Person): string => (hangul === null || hangul === shown ? shown : `${shown} ${hangul}`);

/** 첫 두 칸을 더하는 법이다. 조사가 붙는 자리는 한국어 글만 쓴다. */
export function sumLine(copy: { carry: string; plain: string }, first: Person, second: Person): string {
  const [a, b] = [first.strokes[0]!, second.strokes[0]!];
  const [sum, digit] = [a + b, (a + b) % 10];
  return fill(sum < 10 ? copy.plain : copy.carry, { a, b, sum, digit, aGwa: withGwa(a), bEul: withEul(b), digitEul: withEul(digit) });
}
