/**
 * 이름 카드에 쓰는 글자의 글꼴과 윤곽선을 만드는 개발 스크립트다. 이름을 더하거나 뺐을 때만 돌린다.
 *
 * `corepack pnpm --filter @crossfate/web names:glyphs`
 *
 * 화면의 이름표와 표는 `assets/fonts/*-names.ttf` 를 쓰고 카드는 `content/korean-name/glyphs.json` 의 윤곽선을 쓴다.
 * 카드는 자개를 글자 모양으로 오리고 도장을 새겨야 해서 윤곽선이 있어야 하고, 그래야 저장한 그림과 화면이 같다.
 * 글꼴은 Google Fonts 의 Hahmlet 과 Noto Serif KR 굵기 700 이다(SIL OFL 1.1).
 */
import { writeFile } from "node:fs/promises";

import { KOREAN_NAMES } from "@crossfate/engines/korean-name/names";

import { NAME_RADICALS } from "../../lib/korean-name/how.ts";
import { at, fetchFont, openFont, outlines, writeGlyphs } from "../glyph-outlines.mts";

/** 부를 때 붙는 「아·야」 까지 이름과 같은 글꼴로 보인다. */
const CALLING = "\uc544\uc57c";

async function download(family: string, text: string, file: string): Promise<ArrayBuffer> {
  const data = await fetchFont(family, 700, text);
  await writeFile(at(file), Buffer.from(data));
  return data;
}

const hangul = [...new Set(KOREAN_NAMES.flatMap((name) => [...name.hangul]))].sort();
const hanja = [...new Set(KOREAN_NAMES.flatMap((name) => [...name.hanja]))].sort();
/** 짓는 법 쪽의 부수 표에만 쓴다. 카드에는 나오지 않아 윤곽선을 담지 않는다. */
const radicals = Object.values(NAME_RADICALS).flatMap((list) => list.flatMap(({ radical }) => [...radical]));

const hangulFont = await download("Hahmlet", [...new Set([...hangul, ...CALLING])].join(""), "assets/fonts/hahmlet-700-names.ttf");
const hanjaFont = await download("Noto Serif KR", [...new Set([...hanja, ...radicals])].sort().join(""), "assets/fonts/noto-serif-kr-700-names.ttf");
const glyphs = {
  hangul: outlines(openFont(hangulFont), hangul),
  hanja: outlines(openFont(hanjaFont), hanja),
};
await writeGlyphs("content/korean-name/glyphs.json", glyphs);
console.log(`한글 ${hangul.length}자와 한자 ${hanja.length}자의 윤곽선을 담았다.`);
