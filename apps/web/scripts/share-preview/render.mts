/**
 * 공개 페이지의 공유 그림(1200×630 JPEG)을 미리 그리는 개발 스크립트다. 어떤 그림을 그릴지는 `server/seo/share-cards.ts` 가 정한다.
 *
 * `corepack pnpm --filter @crossfate/web share:previews` 는 새로 생겼거나 내용이 바뀐 그림만 그리고, 쓰지 않는 그림은 지운다.
 * `--all` 을 붙이면 모두 다시 그린다. 물건 그림 파일을 바꿨거나 틀을 고쳤으면 `share-card.ts` 의 `TEMPLATE_VERSION` 을 올린다.
 *
 * 글꼴은 그 언어 그림에 나오는 글자만 담은 부분집합을 `fonts/` 에 둔다. 새 글자가 나오면 Google Fonts 에서 다시 받는다(OFL 1.1).
 * 그릴 때만 읽는 파일이라 화면이나 Worker 에는 실리지 않는다.
 */
import { existsSync } from "node:fs";
import { mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { Resvg } from "@resvg/resvg-js";
import type { ReactNode } from "react";
import satori from "satori";
import type { SatoriOptions } from "satori";
import sharp from "sharp";

import { koreanNameTexts } from "../../content/korean-name/index.ts";
import { getMessages } from "../../i18n/messages.ts";
import { findGuide, SYSTEM_SLUGS } from "../../lib/systemGuide.ts";
import type { SiteLocale } from "../../server/seo/locales.ts";
import { SHARE_PREVIEW_SIZE, shareTagline } from "../../server/seo/share-card.ts";
import type { ShareCard } from "../../server/seo/share-card.ts";
import { runAsEntry } from "../ops/ops-cli.ts";
import type { OpsResult } from "../ops/ops-cli.ts";
import { ART_WIDTH, box, clocksSheet, COLOR, drawArt, GANJI_FAMILY, SEAM } from "./art.mts";
import type { Box } from "./art.mts";
import { listShareCards, maxBytesOf } from "./cards.ts";
import type { ShareCardFile, ShareManifest } from "./cards.ts";

const PUBLIC_DIR = fileURLToPath(new URL("../../public/", import.meta.url));
const FONT_DIR = fileURLToPath(new URL("./fonts/", import.meta.url));
const GANJI_FONT = fileURLToPath(new URL("../../assets/fonts/noto-serif-kr-700-ganji.ttf", import.meta.url));
const MANIFEST = fileURLToPath(new URL("./manifest.json", import.meta.url));

const FAMILY: Readonly<Record<SiteLocale, string>> = {
  ko: "Hahmlet",
  en: "Hahmlet",
  vi: "Hahmlet",
  ja: "Noto Serif JP",
  "zh-hant": "Noto Serif TC",
  th: "Noto Serif Thai",
} as Readonly<Record<SiteLocale, string>>;

/** 제목 칸의 글 폭과 높이다. 폭 300px 로 줄어도 읽히게 52px(줄이면 13px) 아래로는 줄이지 않는다. */
const TITLE = { width: 628, height: 336, sizes: [124, 112, 100, 92, 84, 76, 70, 64, 60, 56, 52] } as const;

type Fonts = SatoriOptions["fonts"];

/** 줄이 낱말 가운데서 끊기지 않게 나눈 조각이다. 띄어쓰기가 없는 언어는 사전으로 낱말을 찾는다. `kept` 는 사전에 없어도 떼지 않을 말이다. */
function wordsOf(text: string, locale: SiteLocale, kept: readonly string[] = []): string[] {
  if (locale === "ko" || locale === "en" || locale === "vi") return text.split(" ");
  const words: string[] = [];
  let open = "";
  for (const { segment, isWordLike } of segmentsOf(text, locale, kept)) {
    const last = words.length - 1;
    if (/^[\p{Ps}\p{Pi}]$/u.test(segment)) open = segment;
    // 여는 괄호 뒤의 조각은 앞말에 붙이지 않는다. 붙이면 괄호가 그 뒤로 밀린다.
    else if (last >= 0 && open === "" && (!isWordLike || sticksTo(words[last] ?? "", segment, locale))) words[last] += segment;
    else {
      words.push(open + segment);
      open = "";
    }
  }
  return words;
}

/** 태국어 사주, 수비학, 생명수, 서양, 개업, 토정비결이다. 점성술 두 이름은 길어서 「점성술」 뒤에서 나눌 수 있게 둔다. */
const THAI_NAMES = ["ปาจื้อ", "เลขศาสตร์", "เลขชีวิต", "ตะวันตก", "เปิดร้าน", "โทจองบีกยอล"];

/** 사전에 없어 갈리는 말(체계 이름, 삼재, 음력설, 일간, 번체의 토정비결, 일본어 새해 인사의 첫 낱말)은 통째로 한 조각이다. */
function segmentsOf(text: string, locale: SiteLocale, kept: readonly string[]): { segment: string; isWordLike: boolean }[] {
  const names = locale === "th" ? [...THAI_NAMES, ...kept] : [...SYSTEM_SLUGS.flatMap((slug) => findGuide(locale, slug)?.name ?? []), "\u4e09\u707d", "\u65e7\u6b63\u6708", "\u65e5\u5e72", "\u300a\u571f\u4ead\u79d8\u8a23\u300b", "あけまして"];
  const dictionary = new Intl.Segmenter(locale === "zh-hant" ? "zh-Hant" : locale, { granularity: "word" });
  const parts = text.split(new RegExp(`(${names.join("|")})`, "u"));
  return parts.flatMap((part) =>
    names.includes(part) ? [{ segment: part, isWordLike: true }] : [...dictionary.segment(part)].map(({ segment, isWordLike }) => ({ segment, isWordLike: isWordLike === true })),
  );
}

/** 앞말에 붙여야 읽히는 조각인가. 「2027년」 의 년, 일본어 조사와 활용 꼬리, 태국어 「새해(ปีใหม่)」 가 그렇다. */
function sticksTo(before: string, segment: string, locale: SiteLocale): boolean {
  if (/\d$/.test(before) && !/^\d/.test(segment)) return true;
  // 주어·목적어 조사(が·を·は) 뒤의 히라가나는 꼬리가 아니라 새 낱말이다.
  if (locale === "ja") return /^(?:\p{Script=Hiragana}{1,2}|\u5e74)$/u.test(segment) && !/[がをは]$/.test(before);
  return locale === "th" && before.endsWith("\u0e1b\u0e35");
}

/** 붙는 공백은 줄을 나눈 뒤에는 보통 공백이다. 글꼴 부분집합에 없어 그대로 그리면 글꼴을 다시 받는다. */
const plain = (word: string): string => word.replaceAll("\u00a0", " ");

/** 태국어와 베트남어는 글자 위아래에 부호가 붙어 줄 사이를 넓힌다. */
const lineHeightOf = (locale: SiteLocale): number => (locale === "th" || locale === "vi" ? 1.34 : 1.24);

/** 낱말 묶음을 폭 안에서 흐르게 놓는다. */
function flowBox(words: readonly string[], locale: SiteLocale, size: number, width: number): Box {
  const spaced = locale === "ko" || locale === "en" || locale === "vi";
  return box(
    { flexWrap: "wrap", width, columnGap: spaced ? Math.round(size * 0.26) : 0, fontSize: size, lineHeight: lineHeightOf(locale) },
    words.map((word) => box({ whiteSpace: "pre", flexShrink: 0 }, plain(word))),
  );
}

async function heightOf(node: Box, width: number, fonts: Fonts): Promise<number> {
  const svg = await satori(node as unknown as ReactNode, { width, fonts });
  return Number(/height="([\d.]+)"/.exec(svg)?.[1] ?? Number.POSITIVE_INFINITY);
}

/** 줄 수가 늘지 않는 데까지 폭을 좁혀 마지막 줄에 한 낱말만 남지 않게 한다. */
async function balance(words: readonly string[], locale: SiteLocale, size: number, widest: number, fonts: Fonts): Promise<Box> {
  const height = await heightOf(flowBox(words, locale, size, TITLE.width), TITLE.width, fonts);
  let [low, high] = [Math.ceil(widest), TITLE.width as number];
  while (high - low > 6) {
    const middle = Math.floor((low + high) / 2);
    if ((await heightOf(flowBox(words, locale, size, middle), middle, fonts)) <= height) high = middle;
    else low = middle;
  }
  return flowBox(words, locale, size, high);
}

/**
 * 두 줄에 들어가는 가장 큰 글자를 고른다. 두 줄로는 너무 작아지는 긴 제목만 세 줄까지 쓴다.
 * 한 낱말이 칸보다 넓으면 흐르게 놓아도 넘치므로 낱말 폭도 잰다.
 */
async function fitTitle(text: string, locale: SiteLocale, fonts: Fonts, kept: readonly string[] = []): Promise<Box> {
  const lines = text.split("\n").map((line) => wordsOf(line, locale, kept));
  const stack = (children: readonly Box[]): Box => box({ flexDirection: "column", width: TITLE.width }, children);
  for (const most of [2, 3]) {
    for (const size of TITLE.sizes) {
      const widest = Math.max(...(await Promise.all(lines.flat().map((word) => widthAt(plain(word), size, fonts)))));
      if (widest > TITLE.width) continue;
      const height = await heightOf(stack(lines.map((words) => flowBox(words, locale, size, TITLE.width))), TITLE.width, fonts);
      if (height > TITLE.height || height > size * lineHeightOf(locale) * (most + 0.5)) continue;
      if (most > 2) console.warn(`${locale} 세 줄: ${text.replaceAll("\n", " / ")}`);
      return stack(await Promise.all(lines.map((words) => balance(words, locale, size, widest, fonts))));
    }
  }
  throw new Error(`제목이 칸에 들어가지 않는다: ${text}`);
}

/**
 * 틀이다. 왼쪽 치자 조각에 물건, 오른쪽 생모시 조각에 제목을 둔다.
 * 카카오톡이 2:1 로 자를 때 글이 잘리지 않게 위아래 끝은 글 없는 조각으로 채운다.
 */
async function sheetOf({ card, locale }: ShareCardFile, fonts: Fonts): Promise<Box> {
  const patch = (tone: keyof typeof COLOR, style: Record<string, string | number>, children?: Box | string): Box => box({ background: COLOR[tone], ...style }, children);
  const { art } = card;
  const type = { fontFamily: FAMILY[locale], fontWeight: 700 };
  if (art.kind === "clocks") return box({ width: "100%", height: "100%", ...type }, clocksSheet(art, plain(card.title)));
  const line = card.line ?? shareTagline(locale);
  // 태국어 사전에는 한국 이름이 없다. 이름은 통째로 붙들고 뜻은 카드와 같은 자리에서 나눈다.
  const thaiName = locale === "th" && art.kind === "name" ? art.words.slice(0, 1) : [];
  const breaks = locale === "th" && art.kind === "name" && line === art.words[2] ? koreanNameTexts("th").breaks?.[art.id] : undefined;
  return box(
    { width: "100%", height: "100%", gap: SEAM, background: COLOR["kr-seam-day"], color: COLOR["kr-ottchil"], ...type },
    [
      box({ flexDirection: "column", width: ART_WIDTH, flexShrink: 0, gap: SEAM }, [
        await drawArt(art, path.join(FONT_DIR, `${locale}.ttf`), FAMILY[locale]),
        box({ flex: 1, gap: SEAM }, [patch("kr-yeonssuk", { width: 296 }), patch("kr-yeonjjok", { flex: 1 })]),
      ]),
      box({ flexDirection: "column", flex: 1, gap: SEAM }, [
        box({ height: 64, gap: SEAM }, [patch("kr-yeonjjok", { flex: 1 }), patch("kr-chija-mid", { width: 212 })]),
        patch("kr-saemosi", { flex: 1, alignItems: "center", padding: "0 48px" }, await fitTitle(card.title, locale, fonts, thaiName)),
        box({ height: 100, gap: SEAM }, [
          patch("kr-hongwha", { alignItems: "center", padding: "0 34px", flexShrink: 0, color: COLOR["kr-saemosi"], fontSize: 36, whiteSpace: "nowrap" }, getMessages(locale).ui.meta.brand),
          patch("kr-yeonchija", { flex: 1, alignItems: "center", padding: `0 ${LINE_PADDING}px` }, await sideLine(line, locale, fonts, breaks)),
        ]),
        box({ height: 48, gap: SEAM }, [patch("kr-yeonssuk", { width: 160 }), patch("kr-yeonchija", { width: 300 }), patch("kr-yeonjjok", { flex: 1 })]),
      ]),
    ],
  );
}

async function widthAt(text: string, size: number, fonts: Fonts): Promise<number> {
  const svg = await satori(box({ fontSize: size, whiteSpace: "nowrap" }, text) as unknown as ReactNode, { height: size * 2, fonts });
  return Number(/width="([\d.]+)"/.exec(svg)?.[1] ?? Number.POSITIVE_INFINITY);
}

const LINE_PADDING = 24;

/** 서비스 이름 조각을 뺀 나머지 폭에 놓는 옆 글이다. 한 줄로는 너무 작아지면 두 줄로 놓는다. */
async function sideLine(text: string, locale: SiteLocale, fonts: Fonts, breaks?: string): Promise<Box> {
  const line = plain(text);
  const room = Math.floor(SHARE_PREVIEW_SIZE.width - ART_WIDTH - SEAM * 2 - 68 - LINE_PADDING * 2 - (await widthAt(getMessages(locale).ui.meta.brand, 36, fonts)));
  const single = Math.min(32, Math.floor((32 * room) / (await widthAt(line, 32, fonts))));
  if (single >= 26) return box({ fontSize: single, whiteSpace: "nowrap" }, line);
  const words = breaks?.split("|") ?? wordsOf(line, locale);
  for (let size = 30; size > single; size -= 2) {
    if ((await heightOf(flowBox(words, locale, size, room), room, fonts)) < size * lineHeightOf(locale) * 2.5) return flowBox(words, locale, size, room);
  }
  return box({ fontSize: single, whiteSpace: "nowrap" }, line);
}

/** 그림에 나올 수 있는 글자다. 숫자는 달력과 수 조각이 쓴다. */
function glyphsOf(cards: readonly ShareCardFile[], locale: SiteLocale): string {
  const texts = cards.filter((file) => file.locale === locale).flatMap(({ card }) => [card.title, card.line ?? "", labelOf(card)]);
  const all = plain([...texts, getMessages(locale).ui.meta.brand, shareTagline(locale), " 0123456789"].join("")).normalize("NFC");
  return [...new Set(all)].filter((char) => char !== "\n").sort().join("");
}

function labelOf({ art }: ShareCard): string {
  // 태국어 이름 카드의 로마자와 주소는 다른 글꼴로 그린다(`art.mts`). 이 글자들 때문에 글꼴을 새로 받지 않는다.
  if (art.kind === "name") return art.words.join("").replace(art.locale === "th" ? /[!-~]/g : "", "");
  if (art.kind === "feast") return [...art.tiers.flatMap(({ name, age }) => [name, age]), art.basis].join("");
  if (art.kind === "sixty") return art.names.join("");
  // 「?」 는 그 언어 글꼴에 없으면 영어 글꼴로 그린다(`loadFont`). 이 한 글자 때문에 글꼴을 새로 받지 않는다.
  if (art.kind === "friends") return "";
  if (art.kind === "clocks") return art.clocks.map(({ city, date }) => city + date).join("");
  return art.kind === "month" ? art.label : "";
}

/** 글자가 모두 든 부분집합이 있으면 그대로 쓰고 없으면 새로 받는다. */
async function loadFont(locale: SiteLocale, glyphs: string, manifest: ShareManifest): Promise<Fonts> {
  const file = path.join(FONT_DIR, `${locale}.ttf`);
  const has = new Set(manifest.fonts[locale] ?? "");
  if (!existsSync(file) || [...glyphs].some((char) => !has.has(char))) {
    const url = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(FAMILY[locale])}:wght@700&text=${encodeURIComponent(glyphs)}`;
    // 브라우저 이름을 대지 않으면 satori 가 읽는 ttf 주소를 준다.
    const css = await (await fetch(url)).text();
    const source = /src: url\((https:\/\/fonts\.gstatic\.com\/[^)]+)\) format\('truetype'\)/.exec(css)?.[1];
    if (source === undefined) throw new Error(`${locale} 글꼴 주소를 찾지 못했다: ${css.slice(0, 200)}`);
    await mkdir(FONT_DIR, { recursive: true });
    await writeFile(file, Buffer.from(await (await fetch(source)).arrayBuffer()));
    manifest.fonts[locale] = glyphs;
  }
  return [
    { name: FAMILY[locale], data: await readFile(file), weight: 700, style: "normal" },
    { name: GANJI_FAMILY, data: await readFile(GANJI_FONT), weight: 700, style: "normal" },
    // 앞의 글꼴에 없는 글자만 여기서 찾는다.
    { name: FAMILY.en, data: await readFile(path.join(FONT_DIR, "en.ttf")), weight: 700, style: "normal" },
  ];
}

/** 저장소가 커지지 않게 한 장을 한도 안쪽으로 맞춘다. 무늬가 촘촘한 유형 그림과 조각보 이름 카드만 품질을 더 낮춘다. */
async function compressed(png: Buffer, maxBytes: number): Promise<Buffer> {
  for (const quality of [78, 72, 66, 60, 54, 48, 42]) {
    const bytes = await sharp(png).flatten().jpeg({ quality, mozjpeg: true }).toBuffer();
    if (bytes.length <= maxBytes) return bytes;
  }
  throw new Error(`품질 42 로도 ${maxBytes} 바이트를 넘는 그림이 있다`);
}

async function readManifest(): Promise<ShareManifest> {
  return existsSync(MANIFEST) ? (JSON.parse(await readFile(MANIFEST, "utf8")) as ShareManifest) : { fonts: {}, images: {} };
}

export async function main(args: readonly string[] = process.argv.slice(2)): Promise<OpsResult> {
  process.env.SEO_GEO_AEO_INDEXING = "on";
  const cards = listShareCards();
  const manifest = await readManifest();
  const stale = cards.filter(({ path: at, hash }) => args.includes("--all") || manifest.images[at] !== hash || !existsSync(path.join(PUBLIC_DIR, at)));

  for (const locale of new Set(stale.map((file) => file.locale))) {
    const fonts = await loadFont(locale, glyphsOf(cards, locale), manifest);
    await mkdir(path.join(PUBLIC_DIR, "og", locale), { recursive: true });
    for (const file of stale.filter((each) => each.locale === locale)) {
      const svg = await satori((await sheetOf(file, fonts)) as unknown as ReactNode, { ...SHARE_PREVIEW_SIZE, fonts });
      const png = new Resvg(svg).render().asPng();
      await writeFile(path.join(PUBLIC_DIR, file.path), await compressed(png, maxBytesOf(file.card)));
    }
  }

  const wanted = new Set(cards.map((file) => file.path));
  let removed = 0;
  for (const name of await readdir(path.join(PUBLIC_DIR, "og"), { recursive: true })) {
    if (!name.endsWith(".jpg") || wanted.has(`/og/${name}`)) continue;
    await rm(path.join(PUBLIC_DIR, "og", name));
    removed += 1;
  }
  const images = Object.fromEntries(cards.map(({ path: at, hash }) => [at, hash] as const).sort(([a], [b]) => (a < b ? -1 : 1)));
  await writeFile(MANIFEST, `${JSON.stringify({ fonts: manifest.fonts, images }, null, 1)}\n`);
  return { exitCode: 0, lines: [`공유 그림 ${cards.length}장 가운데 ${stale.length}장을 그리고 ${removed}장을 지웠다.`] };
}

runAsEntry(import.meta.url, main);
