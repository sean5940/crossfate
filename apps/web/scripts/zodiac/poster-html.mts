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

interface Fonts {
  serif: string;
  /** 앞의 글꼴에 없는 글자는 뒤의 글꼴로 그린다. */
  sans: readonly string[];
  /** 제목 아래 한 줄만 다른 글꼴로 그린다. */
  note?: string;
  /** Google Fonts 에서 받을 글꼴이다. 없으면 `faces` 의 저장소 글꼴만 쓴다. */
  link?: string;
  faces?: readonly FontFace[];
}

/** 저장소에 둔 글꼴이다. `files.mts` 가 글 안에 싣는다. */
interface FontFace {
  family: string;
  /** `apps/web` 에서 본 자리다. */
  file: string;
}

/** 한국어 이름과 로마자다. */
const KOREAN_FACES: readonly FontFace[] = [
  { family: "Gothic A1", file: "public/og-fonts/gothic-a1-700.ttf" },
  { family: "Noto Serif KR", file: "assets/fonts/noto-serif-kr-700-branches.ttf" },
];

const FONTS: Readonly<Record<ZodiacLocale, Fonts>> = {
  ko: { serif: "Hahmlet", sans: ["Gothic A1"], link: "family=Hahmlet:wght@700&family=Gothic+A1:wght@500;700" },
  en: { serif: "Hahmlet", sans: ["Gothic A1"], link: "family=Hahmlet:wght@700&family=Gothic+A1:wght@500;700" },
  ja: { serif: "Noto Serif JP", sans: ["Noto Sans JP"], link: "family=Noto+Serif+JP:wght@700&family=Noto+Sans+JP:wght@500;700&family=Gothic+A1:wght@500;700" },
  // 번체 글꼴은 공유 그림에 쓰는 글자만 담은 조각이고 태국어 글꼴에는 태국 글자가 다 있다. 글자가 빠지면 시험이 알려 준다.
  "zh-hant": { serif: "Noto Serif TC", sans: ["Gothic A1", "Noto Serif TC"], note: "Noto Serif TC", faces: [{ family: "Noto Serif TC", file: "scripts/share-preview/fonts/zh-hant.ttf" }, ...KOREAN_FACES] },
  th: { serif: "Noto Sans Thai", sans: ["Noto Sans Thai"], faces: [{ family: "Noto Sans Thai", file: "public/og-fonts/noto-sans-thai-700.ttf" }, ...KOREAN_FACES] },
};

export const posterFaces = (locale: ZodiacLocale): readonly FontFace[] => FONTS[locale].faces ?? [];

/** 넷씩 끊는 줄마다 바탕이 다르다. */
const ROWS = [INK["kr-yeonjjok"], INK["kr-yeonssuk"], INK["kr-yeonchija"]] as const;

export function posterHtml(locale: ZodiacLocale, form: PosterForm): string {
  const { print, signs } = zodiacCopy(locale);
  const { serif, sans, note, link } = FONTS[locale];
  const faces = posterFaces(locale)
    .map(({ family, file }) => `@font-face { font-family: "${family}"; font-weight: 700; src: url("repo:${file}") }\n`)
    .join("");
  const [width, height, unit] = form === "png" ? [`${POSTER_SIZE.width}px`, `${POSTER_SIZE.height}px`, "1px"] : ["210mm", "297mm", `calc(210mm / ${POSTER_SIZE.width})`];
  // 한국어 이름과 소리까지 적는 판은 그림을 줄여 자리를 낸다.
  const picture = signs[0]?.native === undefined ? 196 : 138;
  const cells = signs
    .map(
      ({ name, sound, native, say }, branch) => `<li style="background:${ROWS[Math.floor(branch / 4)]}">
<span class="top"><b>${branch + 1}</b><span><i lang="zh-Hant">${BRANCH_GLYPHS.charAt(branch)}</i>${sound === BRANCH_GLYPHS.charAt(branch) ? "" : ` ${sound}`}</span></span>
<img src="${kitImageSrc(kitAssetOfBranch(branch), 384)}" alt="">
<strong>${name}</strong>${native === undefined ? "" : `<small><span lang="ko">${native}</span><br>${say}</small>`}
</li>`,
    )
    .join("\n");
  return `<!doctype html>
<html lang="${locale}"><head><meta charset="utf-8"><title>${print.posterTitle}</title>${link === undefined ? "" : `\n<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${link}&family=Noto+Serif+KR:wght@700&display=block">`}
<style>
${faces}@page { size: ${width} ${height}; margin: 0 }
* { box-sizing: border-box; margin: 0; padding: 0 }
main { --u: ${unit}; width: ${width}; height: ${height}; overflow: hidden; display: flex; flex-direction: column; padding: calc(48 * var(--u)); background: ${INK["kr-saemosi"]}; color: ${INK["kr-ottchil"]}; font-family: ${sans.map((name) => `"${name}"`).join(", ")}, "Gothic A1", sans-serif; font-weight: 500; word-break: keep-all }
h1 { font: 700 calc(84 * var(--u)) / 1.2 "${serif}", serif }
header p { margin-top: calc(6 * var(--u)); font-size: calc(30 * var(--u)); line-height: 1.4${note === undefined ? "" : `; font-family: "${note}", "Noto Serif KR"`} }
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
