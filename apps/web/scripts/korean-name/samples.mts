/**
 * 첫 화면에 보이는 보기 카드 세 장을 언어마다 굽는 개발 스크립트다. 카드 그림이나 문구를 고쳤을 때만 돌린다.
 *
 * `corepack pnpm --filter @crossfate/web names:samples [언어 …]` 언어를 적지 않으면 모든 언어를 그린다.
 *
 * 영어와 일본어의 글꼴은 그릴 때만 Google Fonts 에서 받아 임시 폴더에 두고 저장소에는 싣지 않는다(OFL 1.1).
 * 태국어와 번체는 공유 그림의 글꼴(`scripts/share-preview/fonts`)로 그리고 아무것도 받지 않는다. 번체의 이름 한자만 화면과 같은 저장소의 조각으로 쓴다.
 */
import { mkdir, mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { KOREAN_NAMES } from "@crossfate/engines/korean-name/names";
import { Resvg } from "@resvg/resvg-js";
import sharp from "sharp";

import { koreanNameCopy, koreanNameTexts } from "@/content/korean-name";
import glyphs from "@/content/korean-name/glyphs.json";
import { KOREAN_NAME_INDEXED_LOCALES, type KoreanNameIndexedLocale } from "@/i18n/korean-name-locales";
import { KR_TOKENS } from "@/lib/design/kr-tokens";
import { koreanNameHref } from "@/lib/korean-name/address";
import { CARD, drawCard, type CardText } from "@/lib/korean-name/card";
import { cardNameOf } from "@/lib/korean-name/card-name";
import { SAMPLE_CARDS, sampleCardSrc } from "@/lib/korean-name/samples";

import { plainSaraAm } from "../share-preview/art.mts";

const PUBLIC_DIR = fileURLToPath(new URL("../../public", import.meta.url));
const FONT_DIR = await mkdtemp(path.join(tmpdir(), "korean-name-"));

type LocalFont = { family: string; files: readonly string[] };
const at = (file: string): string => fileURLToPath(new URL(`../../${file}`, import.meta.url));
/** 태국어 조각에는 로마자와 주소의 글자가 없어 영어 조각을 함께 준다. */
const THAI: LocalFont = { family: "Noto Serif Thai", files: [at("scripts/share-preview/fonts/th.ttf"), at("scripts/share-preview/fonts/en.ttf")] };
const TAIWAN: LocalFont = { family: "Noto Serif TC", files: [at("scripts/share-preview/fonts/zh-hant.ttf")] };
const HANJA: LocalFont = { family: "Noto Serif KR", files: [at("assets/fonts/noto-serif-kr-700-names.ttf")] };
/** 내려받지 않고 그리는 언어의 글꼴이다. */
const LOCAL: Partial<Record<KoreanNameIndexedLocale, Record<CardText["family"], LocalFont>>> = {
  th: { serif: THAI, sans: THAI, hanja: HANJA },
  "zh-hant": { serif: TAIWAN, sans: TAIWAN, hanja: HANJA },
};

/** 화면의 글꼴과 같은 가족이다. 일본어 화면은 기기 글꼴을 쓰므로 가장 가까운 Noto 를 쓴다. */
const familyOf = (locale: KoreanNameIndexedLocale, family: CardText["family"]): string =>
  locale === "ja" ? (family === "serif" ? "Noto Serif JP" : "Noto Sans JP") : family === "serif" ? "Hahmlet" : "Gothic A1";

async function fontFile(family: string, weight: number, text: string): Promise<string> {
  const css = await (await fetch(`https://fonts.googleapis.com/css2?family=${encodeURIComponent(family)}:wght@${weight}&text=${encodeURIComponent(text)}`)).text();
  const source = /src: url\((https:\/\/fonts\.gstatic\.com\/[^)]+)\) format\('truetype'\)/.exec(css)?.[1];
  if (source === undefined) throw new Error(`${family} ${weight} 글꼴 주소를 찾지 못했다`);
  const file = path.join(FONT_DIR, `${family}-${weight}-${Buffer.from(text).toString("hex").slice(0, 40)}.ttf`);
  await writeFile(file, Buffer.from(await (await fetch(source)).arrayBuffer()));
  return file;
}

const escaped = (text: string): string => text.replaceAll("&", "&amp;").replaceAll("<", "&lt;");

const wanted = process.argv.slice(2);
for (const locale of KOREAN_NAME_INDEXED_LOCALES.filter((one) => wanted.length === 0 || wanted.includes(one))) {
  const texts = koreanNameTexts(locale);
  const words = { invite: koreanNameCopy(locale).card.invite, address: `crossfate.app${koreanNameHref(locale)}` };
  for (const { shape, id } of SAMPLE_CARDS) {
    const name = KOREAN_NAMES.find((one) => one.id === id);
    if (name === undefined) throw new Error(`${id}번 이름이 없다`);
    const drawing = drawCard(shape, cardNameOf(name, locale, texts, glyphs), words, "sample");
    // 같은 가족의 두 굵기를 한 이름으로 넣으면 resvg 가 굵기를 고르지 못해 글마다 따로 그린다.
    let svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${CARD.width} ${CARD.height}">${drawing.art}</svg>`;
    let picture = new Resvg(svg).render().asPng();
    for (const text of drawing.texts) {
      const local = LOCAL[locale]?.[text.family];
      const family = local?.family ?? familyOf(locale, text.family);
      svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${CARD.width} ${CARD.height}"><text x="${text.x}" y="${text.y}" font-size="${text.size}" font-weight="${local ? 700 : text.weight}" font-family="${family}" fill="${KR_TOKENS.light[text.color]}" text-anchor="${text.anchor}">${escaped(plainSaraAm(text.text))}</text></svg>`;
      const layer = new Resvg(svg, { font: { fontFiles: [...(local?.files ?? [await fontFile(family, text.weight, text.text)])], loadSystemFonts: false, defaultFontFamily: family } }).render().asPng();
      picture = await sharp(picture).composite([{ input: layer }]).png().toBuffer();
    }
    const file = path.join(PUBLIC_DIR, sampleCardSrc(locale, shape));
    await mkdir(path.dirname(file), { recursive: true });
    const { size } = await sharp(picture).resize(540).webp({ quality: 80 }).toFile(file);
    console.log(`${sampleCardSrc(locale, shape)} ${size}`);
  }
}
