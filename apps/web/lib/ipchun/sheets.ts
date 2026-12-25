/**
 * 화면에 내는 입춘첩이다. 글자의 윤곽선이 모두 있는 글귀만 나온다.
 * 한자 글귀는 `ipchun:glyphs` 가 `glyphs/hanja.json` 을 채우면 저절로 나온다.
 */
import hangul from "@/content/ipchun/glyphs/hangul.json";
import hanja from "@/content/ipchun/glyphs/hanja.json";
import { PHRASE_IDS, PHRASES, type Phrase } from "@/content/ipchun/phrases";

export type Glyphs = Readonly<Record<string, string>>;

export const IPCHUN_GLYPHS: Glyphs = { ...hangul, ...hanja };

export function sheetsOf(glyphs: Glyphs): readonly Phrase[] {
  return PHRASE_IDS.map((id) => PHRASES[id]).filter(({ columns }) => columns.every(({ chars }) => [...chars].every((char) => glyphs[char] !== undefined)));
}

export const IPCHUN_SHEETS: readonly Phrase[] = sheetsOf(IPCHUN_GLYPHS);
