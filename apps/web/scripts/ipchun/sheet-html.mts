/** 입춘첩 파일 세 가지의 내용이다. 화면에 얹는 종이(SVG), A4 인쇄 파일(PDF), 저장하는 그림(PNG)이 같은 글씨를 쓴다. */
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { Door } from "@/components/ipchun/Door";
import { DOOR_GAP, pairWidth, STRIP, StripPair } from "@/components/ipchun/Strips";
import { ANSWER } from "@/content/ipchun/ko";
import type { Phrase } from "@/content/ipchun/phrases";
import { fmt } from "@/i18n/format";
import { KR_TOKENS } from "@/lib/design/kr-tokens";
import { IPCHUN_PATH, PICTURE_SIZE, PICTURE_YEAR } from "@/lib/ipchun/paths";
import { IPCHUN_GLYPHS } from "@/lib/ipchun/sheets";
import { clockOfTerm, dayText, weekdayText } from "@/server/ipchun/view";
import { termIn } from "@/server/jeolgi/terms";

const INK = KR_TOKENS.light;
const ADDRESS = `crossfate.app${IPCHUN_PATH}`;
/** 밖에서 글꼴을 받지 않게 저장소의 파일을 가리킨다. 그릴 때 `files.mts` 가 글 안에 싣는다. */
export const FONT_FILES = { Hahmlet: "hahmlet-var.woff2", "Gothic A1": "gothic-a1-500.woff2" } as const;
const FACES = Object.entries(FONT_FILES).map(([family, file]) => `@font-face { font-family: "${family}"; font-weight: 100 900; src: url("font:${file}") format("woff2") }`);

function pair(phrase: Phrase, gap: number, paper: string, cut: boolean): string {
  return renderToStaticMarkup(createElement(StripPair, { phrase, gap, glyphs: IPCHUN_GLYPHS, ink: INK["kr-ottchil"], paper, cut }));
}

/** 화면의 대문 위에 얹는 두 폭이다. */
export function paperSvg(phrase: Phrase): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${pairWidth(DOOR_GAP)} ${STRIP.height}">${pair(phrase, DOOR_GAP, INK["kr-saemosi"], false)}</svg>\n`;
}

const page = (width: string, height: string, style: string, body: string): string => `<!doctype html>
<html lang="ko"><head><meta charset="utf-8"><title>입춘첩</title>
<style>
${FACES.join("\n")}
@page { size: ${width} ${height}; margin: 0 }
* { box-sizing: border-box; margin: 0; padding: 0 }
main { position: relative; width: ${width}; height: ${height}; overflow: hidden; color: ${INK["kr-ottchil"]}; word-break: keep-all }
${style}
</style></head>
<body><main>${body}</main></body></html>`;

/** A4 한 장이다. 두 폭 사이의 빈 자리에 주소를 세로로 적어 아래 여백이 넓은 프린터에서도 잘리지 않는다. */
const A4 = { width: 210, height: 297, gap: 18 } as const;

export function sheetHtml(phrase: Phrase): string {
  const wide = pairWidth(A4.gap);
  const [left, top] = [(A4.width - wide) / 2, (A4.height - STRIP.height) / 2];
  return page(
    `${A4.width}mm`,
    `${A4.height}mm`,
    `svg { position: absolute; left: ${left}mm; top: ${top}mm; width: ${wide}mm; height: ${STRIP.height}mm; overflow: visible }
p { position: absolute; left: ${A4.width / 2 - 3}mm; top: 0; width: 6mm; height: ${A4.height}mm; writing-mode: vertical-rl; text-align: center; font: 500 3.2mm / 6mm "Gothic A1" }`,
    `<svg viewBox="0 0 ${wide} ${STRIP.height}">${pair(phrase, A4.gap, "#fff", true)}</svg><p>${ADDRESS}</p>`,
  );
}

/** 저장해서 보내는 그림이다. 날짜가 있어 해마다 새로 굽는다. */
export function pictureHtml(phrase: Phrase): string {
  const term = termIn(PICTURE_YEAR, "ipchun");
  if (term === null) throw new Error(`${PICTURE_YEAR}년 입춘 시각이 없다`);
  const { width, height } = PICTURE_SIZE;
  const [door, strips] = [1010, 890];
  const wide = (strips * pairWidth(DOOR_GAP)) / STRIP.height;
  const tones = { wood: INK["kr-chija"], seam: INK["kr-seam-day"], batten: INK["kr-chija-mid"], ring: INK["kr-ink-muted"] };
  const [first, second] = phrase.columns;
  const sound = first.chars === first.sound ? "" : `<p class="sound">${first.sound} ${second.sound}</p>`;
  return page(
    `${width}px`,
    `${height}px`,
    `main { background: ${INK["kr-saemosi"]} }
.door { position: relative; height: ${door}px; border-bottom: 3px solid ${INK["kr-seam-day"]}; overflow: hidden }
.door > svg { position: absolute; inset: 0; width: 100%; height: 100% }
.door > .strips { inset: auto; left: ${(width - wide) / 2}px; top: ${(door - strips) / 2}px; width: ${wide}px; height: ${strips}px }
.words { height: ${height - door}px; padding: 0 56px; display: flex; flex-direction: column; justify-content: center; gap: 14px; text-align: center; text-wrap: balance }
.sound { font: 700 40px / 1.3 "Hahmlet" }
.meaning { font: 700 46px / 1.35 "Hahmlet" }
.date { font: 500 32px / 1.4 "Gothic A1" }
.address { font: 500 22px / 1.3 "Gothic A1" }`,
    `<div class="door">${renderToStaticMarkup(createElement(Door, { tones }))}<svg class="strips" viewBox="0 0 ${pairWidth(DOOR_GAP)} ${STRIP.height}">${pair(phrase, DOOR_GAP, INK["kr-saemosi"], false)}</svg></div>
<div class="words">${sound}<p class="meaning">${phrase.meaning}</p><p class="date">${fmt(ANSWER.day, { year: PICTURE_YEAR, date: dayText(term.date) })} ${weekdayText(term.date)} ${clockOfTerm(term)}</p><p class="address">${ADDRESS}</p></div>`,
  );
}
