/** 띠 순서표 한 장의 HTML 이다. 그림(1080×1350)과 A4 인쇄용이 같은 짜임을 쓰고 `--u` 로 크기만 바꾼다. */
import { zodiacCopy } from "@/content/zodiac";
import { BRANCH_GLYPHS } from "@/content/date-tools/codes";
import type { ZodiacLocale } from "@/i18n/zodiac-locales";
import { publicPath } from "@/i18n/public-path";
import { KR_TOKENS } from "@/lib/design/kr-tokens";
import { POSTER_SIZE, ZODIAC_PATH } from "@/lib/zodiac/paths";
import { kitAssetOfBranch, kitImageSrc } from "@/server/newyear/kit-names";

export type PosterForm = "png" | "pdf";

const INK = KR_TOKENS.light;

const FONTS: Readonly<Record<ZodiacLocale, { serif: string; sans: string; link: string }>> = {
  ko: { serif: "Hahmlet", sans: "Gothic A1", link: "family=Hahmlet:wght@700&family=Gothic+A1:wght@500;700" },
  en: { serif: "Hahmlet", sans: "Gothic A1", link: "family=Hahmlet:wght@700&family=Gothic+A1:wght@500;700" },
  ja: { serif: "Noto Serif JP", sans: "Noto Sans JP", link: "family=Noto+Serif+JP:wght@700&family=Noto+Sans+JP:wght@500;700&family=Gothic+A1:wght@500;700" },
};

/** 넷씩 끊는 줄마다 바탕이 다르다. */
const ROWS = [INK["kr-yeonjjok"], INK["kr-yeonssuk"], INK["kr-yeonchija"]] as const;

export function posterHtml(locale: ZodiacLocale, form: PosterForm): string {
  const { print, signs } = zodiacCopy(locale);
  const { serif, sans, link } = FONTS[locale];
  const [width, height, unit] = form === "png" ? [`${POSTER_SIZE.width}px`, `${POSTER_SIZE.height}px`, "1px"] : ["210mm", "297mm", `calc(210mm / ${POSTER_SIZE.width})`];
  // 한국어 이름과 소리까지 적는 판은 그림을 줄여 자리를 낸다.
  const picture = signs[0]?.native === undefined ? 196 : 138;
  const cells = signs
    .map(
      ({ name, sound, native, say }, branch) => `<li style="background:${ROWS[Math.floor(branch / 4)]}">
<span class="top"><b>${branch + 1}</b><span><i lang="zh-Hant">${BRANCH_GLYPHS.charAt(branch)}</i> ${sound}</span></span>
<img src="${kitImageSrc(kitAssetOfBranch(branch), 384)}" alt="">
<strong>${name}</strong>${native === undefined ? "" : `<small><span lang="ko">${native}</span><br>${say}</small>`}
</li>`,
    )
    .join("\n");
  return `<!doctype html>
<html lang="${locale}"><head><meta charset="utf-8"><title>${print.posterTitle}</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${link}&family=Noto+Serif+KR:wght@700&display=block">
<style>
@page { size: ${width} ${height}; margin: 0 }
* { box-sizing: border-box; margin: 0; padding: 0 }
main { --u: ${unit}; width: ${width}; height: ${height}; overflow: hidden; display: flex; flex-direction: column; padding: calc(48 * var(--u)); background: ${INK["kr-saemosi"]}; color: ${INK["kr-ottchil"]}; font-family: "${sans}", "Gothic A1", sans-serif; font-weight: 500; word-break: keep-all }
h1 { font: 700 calc(84 * var(--u)) / 1.2 "${serif}", serif }
header p { margin-top: calc(6 * var(--u)); font-size: calc(30 * var(--u)); line-height: 1.4 }
ol { flex: 1; min-height: 0; margin: calc(26 * var(--u)) 0 calc(24 * var(--u)); display: grid; grid-template: repeat(3, minmax(0, 1fr)) / repeat(4, minmax(0, 1fr)); gap: calc(3 * var(--u)); padding: calc(3 * var(--u)); background: ${INK["kr-seam-day"]}; list-style: none }
li { min-width: 0; overflow: hidden; display: flex; flex-direction: column; align-items: center; justify-content: space-between; padding: calc(14 * var(--u)) calc(12 * var(--u)) calc(16 * var(--u)); text-align: center }
.top { width: 100%; display: flex; justify-content: space-between; align-items: baseline; font-size: calc(28 * var(--u)); line-height: 1.2; white-space: nowrap }
.top b { font: 700 calc(42 * var(--u)) / 1.1 "${serif}", serif }
.top i { font: 700 calc(34 * var(--u)) / 1.1 "Noto Serif KR", serif }
img { width: calc(${picture} * var(--u)); height: calc(${picture} * var(--u)); object-fit: contain }
strong { font: 700 calc(40 * var(--u)) / 1.2 "${serif}", serif; white-space: nowrap }
small { font-size: calc(25 * var(--u)); line-height: 1.3; white-space: nowrap }
footer { font-size: calc(24 * var(--u)); line-height: 1.3; text-align: right }
</style></head>
<body><main>
<header><h1>${print.posterTitle}</h1><p>${print.posterNote}</p></header>
<ol>
${cells}
</ol>
<footer>crossfate.app${publicPath(locale, ZODIAC_PATH)}</footer>
</main></body></html>`;
}
