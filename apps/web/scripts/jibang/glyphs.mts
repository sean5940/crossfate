/**
 * 지방에 쓰는 글자의 윤곽선과 글귀 표의 글꼴을 만드는 개발 스크립트다. 글귀나 본관 표를 고쳤을 때만 돌린다.
 *
 * `corepack pnpm --filter @crossfate/web jibang:glyphs`
 *
 * 종이는 윤곽선으로 그린다. 글꼴로 그리면 받기 전에 다른 글꼴이나 빈 네모가 종이에 나올 수 있다.
 * 한자는 Noto Serif KR 500, 한글은 Hahmlet 500 이다(SIL OFL 1.1). 『사례편람』이 지방을 가늘게 쓰라고 해서 굵기 500 을 쓴다.
 */
import { writeFile } from "node:fs/promises";

import { CLANS, HANGUL_ONLY, JIBANG_PHRASES } from "@crossfate/engines/jibang";

import { MEANINGS, PHRASES } from "../../content/jesa/jibang.ts";
import { at, fetchFont, openFont, outlines, writeGlyphs } from "../glyph-outlines.mts";

const WEIGHT = 500;
const unique = (texts: readonly string[]): string[] => [...new Set(texts.flatMap((text) => [...text]))].sort();

const phrases = Object.values(JIBANG_PHRASES);
const hanja = unique(phrases.flatMap((phrase) => [...phrase.hanja]));
const clans = unique(CLANS.flatMap((clan) => [clan.seatHanja, clan.surnameHanja])).filter((char) => !hanja.includes(char));
const hangul = unique([...phrases.map((phrase) => phrase.hangul), ...Object.values(HANGUL_ONLY)]);
/** 영어판과 일본어판이 헷갈리기 쉬운 글자로 나란히 보이는 두 자다. 지방에는 쓰지 않는다. */
const MISTAKEN = "\u5983\u5112";
/** 표와 글자의 뜻에 글로 적는 한자다. */
const written = unique([...phrases, ...PHRASES.named].flatMap((phrase) => [...phrase.hanja]).concat(MEANINGS.rows.map(([chars]) => chars), MISTAKEN));

const serif = openFont(await fetchFont("Noto Serif KR", WEIGHT, [...hanja, ...clans].join("")));
await writeGlyphs("content/jesa/jibang-glyphs.json", {
  ...outlines(openFont(await fetchFont("Hahmlet", WEIGHT, hangul.join(""))), hangul),
  ...outlines(serif, hanja),
});
await writeGlyphs("content/jesa/jibang-clan-glyphs.json", outlines(serif, clans));
await writeFile(at("assets/fonts/noto-serif-kr-500-jibang.ttf"), Buffer.from(await fetchFont("Noto Serif KR", WEIGHT, written.join(""))));
console.log(`한글 ${hangul.length}자와 글귀 한자 ${hanja.length}자, 본관 한자 ${clans.length}자의 윤곽선, 표에 쓰는 한자 ${written.length}자의 글꼴을 담았다.`);
