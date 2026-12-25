/**
 * 일본어 이름 궁합 화면이 쓰는 한글 글꼴을 받는 개발 스크립트다. 가나를 옮긴 글자나 화면 글의 한글이 바뀌었을 때만 돌린다.
 *
 * `corepack pnpm --filter @crossfate/web name-match:font`
 *
 * 일본어 화면은 기기 글꼴로 그려 한글이 가는 바탕체로 바뀐다. 한글 전체 글꼴은 570KB 라 나올 수 있는 글자만 담는다.
 * 글꼴은 Google Fonts 의 Hahmlet 굵기 700 이다(SIL OFL 1.1).
 */
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

import { KANA_SYLLABLES } from "@crossfate/engines/hangul-name/ja";
import { CONSONANTS, VOWELS_BY_STROKES } from "@crossfate/engines/name-match";

const at = (path: string): string => fileURLToPath(new URL(`../../${path}`, import.meta.url));
const FILE = "assets/fonts/hahmlet-700-kana.ttf";

const copy = await readFile(at("content/name-match/ja.json"), "utf8");
const written = copy.match(/[\u3131-\u318e\uac00-\ud7a3]/g) ?? [];
const text = [...new Set([...KANA_SYLLABLES, ...written, ...CONSONANTS, ...VOWELS_BY_STROKES.flatMap(([, vowels]) => [...vowels]), ..."\uc774\ubabd\ub8e1\uc131\ucd98\ud5a5"])].sort().join("");

const css = await (await fetch(`https://fonts.googleapis.com/css2?family=Hahmlet:wght@700&text=${encodeURIComponent(text)}`)).text();
const source = /src: url\((https:\/\/fonts\.gstatic\.com\/[^)]+)\) format\('truetype'\)/.exec(css)?.[1];
if (source === undefined) throw new Error("글꼴 주소를 찾지 못했다");
const font = Buffer.from(await (await fetch(source)).arrayBuffer());
await writeFile(at(FILE), font);
console.log(`${FILE}: ${[...text].length}자, ${font.length}바이트`);
