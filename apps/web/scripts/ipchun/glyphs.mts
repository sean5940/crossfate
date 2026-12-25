/**
 * 입춘첩 글자의 윤곽선을 만드는 개발 스크립트다. 아무것도 내려받지 않고 받은 글꼴 파일만 읽는다.
 *
 * 한글 여덟 자: `corepack pnpm --filter @crossfate/web ipchun:glyphs`
 * 한자까지: `corepack pnpm --filter @crossfate/web ipchun:glyphs --font=<TrueType 글꼴 파일의 절대 경로>`
 *
 * 한자를 채운 뒤에는 `ipchun:files` 와 `share:previews` 를 이어서 돌린다. 그러면 글귀 네 벌이 화면에 나온다.
 */
import { readFile } from "node:fs/promises";

import { PHRASE_IDS, PHRASES } from "../../content/ipchun/phrases.ts";
import { at, openFont, outlines, writeGlyphs } from "../glyph-outlines.mts";

/** Hahmlet 700 가운데 정해진 한국어 글자만 담은 파일이다. */
const HANGUL_FONT = at("assets/fonts/hahmlet-700-og-title.ttf");

const chars = [...new Set(PHRASE_IDS.flatMap((id) => PHRASES[id].columns.flatMap((column) => [...column.chars])))].sort();
const isHangul = (char: string): boolean => /\p{Script=Hangul}/u.test(char);

async function fontAt(file: string): Promise<ReturnType<typeof openFont>> {
  const bytes = await readFile(file);
  return openFont(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer);
}

const hangul = chars.filter(isHangul);
await writeGlyphs("content/ipchun/glyphs/hangul.json", outlines(await fontAt(HANGUL_FONT), hangul));
console.log(`한글 ${hangul.length}자의 윤곽선을 담았다.`);

const font = process.argv.find((arg) => arg.startsWith("--font="))?.slice("--font=".length);
if (font !== undefined) {
  const hanja = chars.filter((char) => !isHangul(char));
  await writeGlyphs("content/ipchun/glyphs/hanja.json", outlines(await fontAt(font), hanja));
  console.log(`한자 ${hanja.length}자의 윤곽선을 담았다. ipchun:files 와 share:previews 를 이어서 돌린다.`);
}
