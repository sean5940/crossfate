/** 육십갑자 한 장의 HTML 이다. 그림(1080×1350)과 A4 인쇄용이 같은 짜임을 쓰고 `--u` 로 크기만 바꾼다. 흑백으로 뽑아도 읽히게 칸을 칠하지 않고 선으로만 나눈다. */
import { BRANCHES, STEMS } from "@/content/date-tools/codes";
import { POSTER } from "@/content/ganji/ko";
import { KR_TOKENS } from "@/lib/design/kr-tokens";
import { GANJI_PATH, GANJI_POSTER_SIZE } from "@/lib/ganji/paths";
import { ganjiGlyphs, ganjiName, SIXTY } from "@/lib/ganji/year";
import { yearsOf } from "@/server/ganji/view";

export type PosterForm = "png" | "pdf";

const INK = KR_TOKENS.light;

/** 「4갑 5을 …」. 갑과 자는 둘 다 나머지가 4 인 해에 온다. */
const countLine = (letters: readonly string[]): string => letters.map((letter, index) => `<span>${(index + 4) % letters.length}${letter}</span>`).join(" ");

export function posterHtml(form: PosterForm): string {
  const { width: w, height: h } = GANJI_POSTER_SIZE;
  const [width, height, unit] = form === "png" ? [`${w}px`, `${h}px`, "1px"] : ["210mm", "297mm", `calc(210mm / ${w})`];
  const cells = SIXTY.map((index) => {
    const [first, second] = yearsOf(index);
    return `<li><strong>${ganjiName(index)}</strong><b>${index + 1}</b><i lang="zh-Hant">${ganjiGlyphs(index)}</i><small>${first}<br>${second}</small></li>`;
  }).join("\n");
  return `<!doctype html>
<html lang="ko"><head><meta charset="utf-8"><title>${POSTER.title}</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Hahmlet:wght@700&family=Gothic+A1:wght@500;700&family=Noto+Serif+KR:wght@700&display=block">
<style>
@page { size: ${width} ${height}; margin: 0 }
* { box-sizing: border-box; margin: 0; padding: 0 }
main { --u: ${unit}; width: ${width}; height: ${height}; overflow: hidden; display: flex; flex-direction: column; padding: calc(44 * var(--u)) calc(48 * var(--u)) calc(36 * var(--u)); background: ${form === "png" ? INK["kr-saemosi"] : "#fff"}; color: ${INK["kr-ottchil"]}; font-family: "Gothic A1", sans-serif; font-weight: 500; word-break: keep-all }
h1 { font: 700 calc(64 * var(--u)) / 1.2 "Hahmlet", serif }
ol { flex: 1; min-height: 0; margin: calc(18 * var(--u)) 0 calc(20 * var(--u)); display: grid; grid-auto-flow: column; grid-template: repeat(10, minmax(0, 1fr)) / repeat(6, minmax(0, 1fr)); column-gap: calc(12 * var(--u)); border-block: calc(3 * var(--u)) solid; list-style: none }
li { min-width: 0; overflow: hidden; display: grid; grid-template-columns: 1fr auto; align-content: center; align-items: center; padding: 0 calc(4 * var(--u)); border-bottom: calc(1.5 * var(--u)) solid ${INK["kr-seam-day"]} }
li:nth-child(10n) { border-bottom: 0 }
strong { font: 700 calc(34 * var(--u)) / 1.1 "Hahmlet", serif }
b { font-size: calc(20 * var(--u)); line-height: 1.1; text-align: right }
i { font: 700 calc(49 * var(--u)) / 1.1 "Noto Serif KR", serif; white-space: nowrap }
small { font-size: calc(19 * var(--u)); line-height: 1.25; text-align: right }
dl { font-size: calc(23 * var(--u)); line-height: 1.5; display: grid; grid-template-columns: auto 1fr; column-gap: calc(20 * var(--u)) }
dt { font-weight: 700 }
dd { display: flex; justify-content: space-between; white-space: nowrap }
footer { margin-top: calc(8 * var(--u)); font-size: calc(18 * var(--u)); line-height: 1.2; text-align: right }
</style></head>
<body><main>
<h1>${POSTER.title}</h1>
<ol>
${cells}
</ol>
<dl><dt>${POSTER.stems}</dt><dd>${countLine(STEMS)}</dd><dt>${POSTER.branches}</dt><dd>${countLine(BRANCHES)}</dd></dl>
<footer>crossfate.app${GANJI_PATH}</footer>
</main></body></html>`;
}
