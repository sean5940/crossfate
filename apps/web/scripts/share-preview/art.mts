/**
 * 공유 그림 왼쪽 칸에 놓는 물건이다. 이미 있는 그림(유형·띠 동물·책·산통)은 그대로 쓰고, 달력과 네 체계의 표식만 여기서 그린다.
 * 색은 한국 판 토큰만 쓴다(DESIGN.md 「한국 판」).
 */
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { KOREAN_NAMES } from "@crossfate/engines/korean-name/names";
import { Resvg } from "@resvg/resvg-js";
import { createElement } from "react";
import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import sharp from "sharp";

import { WOOD } from "../../components/jesa/dish-parts.tsx";
import { MoonKite } from "../../components/daeboreum/MoonKite.tsx";
import { Door } from "../../components/ipchun/Door.tsx";
import { DOOR_GAP, pairWidth, STRIP, StripPair } from "../../components/ipchun/Strips.tsx";
import { Dish, DISH_HEIGHT, dishWidth } from "../../components/jesa/Dish.tsx";
import { Mat } from "../../components/yut/Mat.tsx";
import { PlacedSticks } from "../../components/yut/Sticks.tsx";
import { FIGURE_TOKENS, stemFigureShapes } from "../../components/date-tools/stem-figures.tsx";
import { BRANCH_ELEMENT, BRANCH_GLYPHS, BRANCHES, STEM_ELEMENT, STEM_GLYPHS, STEMS } from "../../content/date-tools/codes.ts";
import type { SajuElement } from "../../content/date-tools/codes.ts";

import { koreanNameCopy, koreanNameTexts } from "../../content/korean-name/index.ts";
import jibangGlyphs from "../../content/jesa/jibang-glyphs.json" with { type: "json" };
import glyphs from "../../content/korean-name/glyphs.json" with { type: "json" };
import { PHRASES } from "../../content/ipchun/phrases.ts";
import { IPCHUN_GLYPHS } from "../../lib/ipchun/sheets.ts";
import { KR_TOKENS } from "../../lib/design/kr-tokens.ts";
import { koreanNameHref } from "../../lib/korean-name/address.ts";
import { CARD, drawCard } from "../../lib/korean-name/card/index.ts";
import { cardNameOf } from "../../lib/korean-name/card-name.ts";
import type { KrColorToken } from "../../lib/design/kr-tokens.ts";
import { cardArtPath, type CardSlug } from "../../lib/sinsal/cards.ts";
import { layBoard } from "../../lib/name-match/board.ts";
import type { Placed } from "../../lib/yut/flight.ts";
import { SCENE_FLOOR, SCENE_HEIGHT, SCENE_WIDTH, sceneFigures, threadPaths } from "../../lib/zodiac-match/scene.ts";
import type { DdiSlug } from "../../server/newyear/constants.ts";
import { kitAssetOfBranch, kitImageSrc } from "../../server/newyear/kit-names.ts";
import type { ShareArt } from "../../server/seo/share-card.ts";

export const COLOR = KR_TOKENS.light;
export const SEAM = 2;
/** 왼쪽 칸의 폭과 물건 칸의 높이다. */
export const ART_WIDTH = 470;
export const ART_HEIGHT = 480;

const WEB_ROOT = fileURLToPath(new URL("../../", import.meta.url));

export interface Box {
  type: string;
  props: Record<string, unknown>;
}

export function box(style: Record<string, string | number>, children?: Box | string | readonly Box[]): Box {
  return { type: "div", props: { style: { display: "flex", ...style }, children } };
}

const CENTER = { alignItems: "center", justifyContent: "center" } as const;

function patch(tone: KrColorToken, width: number, height: number, children: Box | readonly Box[]): Box {
  return box({ ...CENTER, width, height, flexShrink: 0, background: COLOR[tone], overflow: "hidden" }, children);
}

const loaded = new Map<string, Promise<string>>();

/** 유형 그림(400×400)은 둘레에 흰 여백이 있다. 둥근 창 가장자리에 여백이 비치지 않게 가운데만 쓴다. */
const TYPE_ART_CROP = { left: 26, top: 26, width: 348, height: 348 };

/** satori 가 웹피를 읽지 못해 PNG 로 바꾼다. */
function dataUri(file: string): Promise<string> {
  const found = loaded.get(file);
  if (found) return found;
  const made = readFile(path.join(WEB_ROOT, file))
    .then((bytes) => (file.startsWith("public/types/") ? sharp(bytes).extract(TYPE_ART_CROP) : sharp(bytes)).png().toBuffer())
    .then((png) => `data:image/png;base64,${png.toString("base64")}`);
  loaded.set(file, made);
  return made;
}

async function image(file: string, width: number, height: number, style: Record<string, string | number> = {}): Promise<Box> {
  return { type: "img", props: { src: await dataUri(file), width, height, style: { width, height, flexShrink: 0, ...style } } };
}

const book = (size: number): Promise<Box> => image("public/newyear/kit/book-tojeong-384.webp", size, size);
const santong = (height: number): Promise<Box> => image("scripts/omikuji-grade-preview/santong.png", Math.round((height * 523) / 640), height);
/** 양띠만 그림 이름이 sheep 이다(`server/newyear/kit-names.ts`). */
const ddi = (slug: DdiSlug, size: number): Promise<Box> => image(`public/newyear/kit/zodiac-${slug === "goat" ? "sheep" : slug}-384.webp`, size, size);

/** 유형 그림은 둥근 창에 담는다. 둘레 띠는 결과 공유 이미지와 같은 생모시 색이다. */
async function typeArt(name: string, diameter: number): Promise<Box> {
  const band = Math.round(diameter * 0.036);
  const art = await image(`public/types/${name}.jpg`, diameter, diameter, { borderRadius: 9999, objectFit: "cover" });
  return box({ ...CENTER, width: diameter + band * 2, height: diameter + band * 2, borderRadius: 9999, background: COLOR["kr-saemosi"] }, art);
}

/** 크기가 다른 조각 넷이다. 첫 화면에서 볼 수 있는 것을 하나씩 놓는다. */
async function serviceQuilt(): Promise<Box> {
  const wide = 262;
  const narrow = ART_WIDTH - wide - SEAM;
  const tall = 266;
  const short = ART_HEIGHT - tall - SEAM;
  const row = (left: Box, right: Box): Box => box({ gap: SEAM }, [left, right]);
  return box({ flexDirection: "column", gap: SEAM }, [
    row(patch("kr-chija", wide, tall, await typeArt("cloud-marten", 208)), patch("kr-yeonjjok", narrow, tall, await santong(224))),
    row(patch("kr-yeonssuk", narrow, short, await ddi("goat", 190)), patch("kr-yeonchija", wide, short, await book(196))),
  ]);
}

function svg(size: number, viewBox: number, body: string): Box {
  const source = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${viewBox} ${viewBox}">${body}</svg>`;
  return { type: "img", props: { src: `data:image/svg+xml;base64,${Buffer.from(source).toString("base64")}`, width: size, height: size } };
}

function at(center: number, radius: number, turn: number): string {
  const angle = (turn - 0.25) * 2 * Math.PI;
  return `${(center + radius * Math.cos(angle)).toFixed(2)} ${(center + radius * Math.sin(angle)).toFixed(2)}`;
}

/** 여덟 글자를 네 기둥으로 세운 조각이다. 색은 오행 다섯을 천연 염료 색으로 옮겼다. */
function pillars(size: number): Box {
  const tones: readonly KrColorToken[] = ["kr-ssuk", "kr-hongwha", "kr-saemosi", "kr-jjok", "kr-yeonchija", "kr-ssuk", "kr-ottchil", "kr-hongwha"];
  const tiles = tones.map((tone, i) => {
    const x = 8 + (i % 4) * 97;
    const y = i < 4 ? 30 : 208;
    return `<rect x="${x}" y="${y}" width="89" height="168" fill="${COLOR[tone]}" stroke="${COLOR["kr-saemosi"]}" stroke-width="6"/>`;
  });
  return svg(size, 400, tiles.join(""));
}

/** 태국의 여덟 요일(수요일은 낮과 밤)을 둥글게 이은 조각이다. */
function weekRing(size: number): Box {
  const tones: readonly KrColorToken[] = ["kr-somok", "kr-chija-mid", "kr-jagae-pink", "kr-ssuk", "kr-ottchil", "kr-chija", "kr-jjok", "kr-jagae-violet"];
  const wedges = tones.map((tone, i) => {
    const [from, to] = [i / 8, (i + 1) / 8];
    return `<path d="M${at(200, 84, from)}L${at(200, 176, from)}A176 176 0 0 1 ${at(200, 176, to)}L${at(200, 84, to)}A84 84 0 0 0 ${at(200, 84, from)}Z" fill="${COLOR[tone]}" stroke="${COLOR["kr-saemosi"]}" stroke-width="6"/>`;
  });
  return svg(size, 400, `<circle cx="200" cy="200" r="190" fill="${COLOR["kr-saemosi"]}"/>${wedges.join("")}<circle cx="200" cy="200" r="52" fill="${COLOR["kr-hongwha"]}"/>`);
}

/** 열두 자리로 나눈 하늘과 해·달·동쪽 지평선이다. */
function skyWheel(size: number): Box {
  const line = COLOR["kr-seam-day"];
  const spokes = Array.from({ length: 12 }, (_, i) => `<path d="M${at(200, 128, i / 12)}L${at(200, 184, i / 12)}" stroke="${line}" stroke-width="4"/>`);
  const sky = [
    `<circle cx="200" cy="200" r="192" fill="${COLOR["kr-saemosi"]}"/>`,
    `<circle cx="200" cy="200" r="184" fill="${COLOR["kr-yeonjjok"]}" stroke="${COLOR["kr-jjok"]}" stroke-width="6"/>`,
    ...spokes,
    `<circle cx="200" cy="200" r="128" fill="${COLOR["kr-jjok"]}"/>`,
    `<path d="M72 200H328" stroke="${COLOR["kr-yeonchija"]}" stroke-width="5"/>`,
    `<circle cx="166" cy="150" r="34" fill="${COLOR["kr-chija-mid"]}"/>`,
    `<path d="M262 222a34 34 0 1 0 22 58a28 28 0 1 1 -22 -58Z" fill="${COLOR["kr-saemosi"]}"/>`,
    ...[[250, 128], [122, 246], [186, 288], [280, 170]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="${COLOR["kr-saemosi"]}"/>`),
  ];
  return svg(size, 400, sky.join(""));
}

/** 1부터 9까지의 숫자 조각이다. */
function digits(size: number): Box {
  const cell = Math.floor((size - SEAM * 2) / 3);
  const tones: readonly KrColorToken[] = ["kr-saemosi", "kr-yeonjjok", "kr-saemosi", "kr-yeonssuk", "kr-hongwha", "kr-yeonchija", "kr-saemosi", "kr-yeonjjok", "kr-saemosi"];
  return box(
    { flexWrap: "wrap", width: cell * 3 + SEAM * 2, gap: SEAM, background: COLOR["kr-seam-day"] },
    tones.map((tone, i) =>
      box({ ...CENTER, width: cell, height: cell, background: COLOR[tone], color: COLOR[tone === "kr-hongwha" ? "kr-saemosi" : "kr-ottchil"], fontSize: Math.round(cell * 0.6), lineHeight: 1 }, String(i + 1)),
    ),
  );
}

const SYSTEM_ART: Readonly<Record<string, (size: number) => Box>> = { saju: pillars, thai: weekRing, western: skyWheel, numerology: digits };

function systemArt(slug: string, size: number): Box {
  const draw = SYSTEM_ART[slug];
  if (!draw) throw new Error(`${slug} 체계의 그림이 없다`);
  return draw(size);
}

/** 달력 종이다. 머리는 쪽빛 띠, 표시한 날은 홍화 조각이다. */
function sheet(label: string, children: Box): Box {
  return box({ flexDirection: "column", width: 390, height: 408, background: COLOR["kr-saemosi"] }, [
    box({ ...CENTER, height: 78, background: COLOR["kr-jjok"], color: COLOR["kr-saemosi"], fontSize: 46, lineHeight: 1 }, label),
    box({ ...CENTER, flex: 1 }, children),
  ]);
}

function monthSheet({ label, firstWeekday, length, marked }: Extract<ShareArt, { kind: "month" }>): Box {
  const cell = 51;
  const blanks = Array.from({ length: firstWeekday }, () => box({ width: cell, height: cell }));
  const days = Array.from({ length }, (_, i) => {
    const on = marked.includes(i + 1);
    return box(
      { ...CENTER, width: cell, height: cell, fontSize: 26, lineHeight: 1, ...(on ? { background: COLOR["kr-hongwha"], color: COLOR["kr-saemosi"] } : {}) },
      String(i + 1),
    );
  });
  return sheet(label, box({ flexWrap: "wrap", width: cell * 7 }, [...blanks, ...days]));
}

function yearSheet(year: number): Box {
  const months = Array.from({ length: 12 }, (_, i) =>
    box({ ...CENTER, width: 84, height: 92, background: COLOR[i % 5 === 0 ? "kr-yeonjjok" : i % 5 === 3 ? "kr-yeonssuk" : "kr-yeonchija"], fontSize: 38, lineHeight: 1 }, String(i + 1)),
  );
  return sheet(String(year), box({ flexWrap: "wrap", width: 84 * 4 + 24, gap: 8 }, months));
}

/** 해와 달을 그린 일력 한 장이다. 글이 없어 모든 언어가 함께 쓴다. */
function daySheet(): Box {
  const rays = Array.from({ length: 12 }, (_, i) => `<path d="M${at(200, 134, i / 12)}L${at(200, 172, i / 12)}" stroke="${COLOR["kr-chija-mid"]}" stroke-width="14" stroke-linecap="round"/>`);
  const sun = `<circle cx="200" cy="200" r="108" fill="${COLOR["kr-chija-mid"]}"/>`;
  const moon = `<path d="M232 132a76 76 0 1 0 50 130a62 62 0 1 1 -50 -130Z" fill="${COLOR["kr-jjok"]}"/>`;
  return box({ flexDirection: "column", width: 340, height: 408, background: COLOR["kr-saemosi"] }, [
    box({ ...CENTER, height: 74, gap: 150, background: COLOR["kr-hongwha"] }, [0, 1].map(() => box({ width: 24, height: 24, borderRadius: 9999, background: COLOR["kr-chija"] }))),
    box({ ...CENTER, flex: 1 }, svg(260, 400, `${rays.join("")}${sun}${moon}`)),
    box({ height: 10, margin: "0 40px 36px", background: COLOR["kr-seam"] }),
  ]);
}

/** 옻칠 상 위의 자개 패다. 여럿이면 가운데를 앞에 두고 양옆을 뒤로 기울인다. */
async function sinsalCards(slugs: readonly CardSlug[]): Promise<Box> {
  const card = (slug: CardSlug, height: number, style: Record<string, string | number> = {}) =>
    image(`public${cardArtPath(slug, 480)}`, Math.round((height * 3) / 4), height, style);
  const [front, ...others] = slugs;
  if (front === undefined) throw new Error("신살 패가 비었다");
  if (others.length === 0) return patch("kr-ottchil-raised", ART_WIDTH, ART_HEIGHT, await card(front, 430));
  // 겹친 순서는 그린 순서를 따른다. 앞 패도 자리를 못 박아야 양옆 패 위에 그려진다.
  const at = (x: number, y: number, degree: number) => ({ position: "absolute", left: x, top: y, transform: `rotate(${degree}deg)` });
  const sides = others.map((slug, i) => card(slug, 280, i === 0 ? at(14, 100, -8) : at(246, 100, 8)));
  return box({ position: "relative", width: ART_WIDTH, height: ART_HEIGHT, flexShrink: 0, background: COLOR["kr-ottchil-raised"], overflow: "hidden" }, [
    ...(await Promise.all(sides)),
    await card(front, 340, at(107, 70, 0)),
  ]);
}

/** 간지 스물두 글자만 담은 글꼴이다. 만세력 화면과 같은 파일을 쓴다. */
export const GANJI_FAMILY = "Ganji";

/** 활자 발에 두르는 오행 색이다. 화면의 `ELEMENT_BAND` 와 같은 색을 쓴다. */
const BAND: Readonly<Record<SajuElement, KrColorToken>> = { 목: "kr-ssuk", 화: "kr-somok", 토: "kr-chija", 금: "kr-saemosi", 수: "kr-jjok-night" };

/** 나무 활자 하나다. 나를 뜻하는 활자만 먹을 묻힌 듯 뒤집는다. */
function woodType(glyph: string, element: SajuElement, width: number, height: number, me: boolean): Box {
  const band = Math.round(height * 0.16);
  const edge = 5;
  return box({ flexDirection: "column", width, height, background: COLOR[me ? "kr-ink-muted" : "kr-chija-mid"], paddingRight: edge, paddingBottom: edge }, [
    box(
      { ...CENTER, flex: 1, background: COLOR[me ? "kr-ottchil" : "kr-yeonchija"], color: COLOR[me ? "kr-saemosi" : "kr-ottchil"], fontFamily: GANJI_FAMILY, fontSize: Math.round(width * 0.72), lineHeight: 1 },
      glyph,
    ),
    box({ height: band, background: COLOR[BAND[element]] }),
  ]);
}

/** 여덟 글자를 두 줄로 놓는다. 둘째 칸이 태어난 날이라 그 윗글자가 나다. */
function typesArt(pillars: Extract<ShareArt, { kind: "types" }>["pillars"]): Box {
  const [width, height] = [100, 184];
  const line = (cells: readonly Box[]): Box => box({ gap: 10 }, cells);
  return box({ flexDirection: "column", gap: 12 }, [
    line(pillars.map(({ stem }, i) => woodType(STEM_GLYPHS.charAt(STEMS.indexOf(stem)), STEM_ELEMENT[stem], width, height, i === 1))),
    line(pillars.map(({ branch }) => woodType(BRANCH_GLYPHS.charAt(BRANCHES.indexOf(branch)), BRANCH_ELEMENT[branch], width, height, false))),
  ]);
}

/** 사주를 적어 보내던 종이다. 다섯 칸으로 접은 금이 있고 양 끝에 청실과 홍실이 지난다. */
function paperArt(days: Extract<ShareArt, { kind: "paper" }>["days"]): Box {
  const [width, height, thread] = [ART_WIDTH - 40, 400, 6];
  const fold = (width - thread * 2) / 5;
  // 금보다 나중에 그려야 활자가 금 위에 놓인다. 흐름 안에 두면 띄워 둔 금이 활자를 덮는다.
  const strip = (left: number, wide: number, tone: KrColorToken): Box => box({ position: "absolute", left, top: 0, width: wide, height, background: COLOR[tone] });
  const column = ({ stem, branch }: (typeof days)[number], left: number): Box =>
    box({ ...CENTER, position: "absolute", left, top: 0, flexDirection: "column", gap: 8, width: fold * 2, height }, [
      woodType(STEM_GLYPHS.charAt(STEMS.indexOf(stem)), STEM_ELEMENT[stem], 104, 168, false),
      woodType(BRANCH_GLYPHS.charAt(BRANCHES.indexOf(branch)), BRANCH_ELEMENT[branch], 104, 168, false),
    ]);
  return box({ position: "relative", width, height, background: COLOR["kr-saemosi"] }, [
    ...[1, 2, 3, 4].map((at) => strip(thread + fold * at, 2, "kr-seam")),
    strip(0, thread, "kr-jjok"),
    strip(width - thread, thread, "kr-hongwha"),
    column(days[0], thread),
    column(days[1], thread + fold * 3),
  ]);
}

/** 일간 그림 한쪽에 그 글자의 활자를 세운다. */
function stemArt({ stem, id, element }: Extract<ShareArt, { kind: "stem" }>): Box {
  const tokens = FIGURE_TOKENS[element];
  const paint = {
    ground: COLOR[tokens.ground[0]],
    ground2: COLOR[tokens.ground2[0]],
    main: COLOR[tokens.main[0]],
    deep: COLOR[tokens.deep[0]],
    light: COLOR[tokens.light[0]],
    seam: COLOR["kr-seam-day"],
  };
  const figure = 316;
  const strip = (ART_HEIGHT - figure) / 2 - SEAM;
  return box({ gap: SEAM }, [
    box({ flexDirection: "column", gap: SEAM }, [
      patch("kr-chija", figure, strip, []),
      svg(figure, 176, renderToStaticMarkup(stemFigureShapes(id, paint) as ReactNode)),
      patch("kr-yeonssuk", figure, strip, []),
    ]),
    patch("kr-saemosi", ART_WIDTH - figure - SEAM, ART_HEIGHT, woodType(STEM_GLYPHS.charAt(STEMS.indexOf(stem)), element, 128, 220, true)),
  ]);
}

const hero = (children: Box): Box => patch("kr-chija", ART_WIDTH, ART_HEIGHT, children);

/** 두 줄이나 세 칸처럼 여럿을 놓을 때는 칸마다 색이 다른 조각으로 나눈다. */
function rows(cells: readonly Box[], tones: readonly KrColorToken[], columns: number): Box {
  const lines = Math.ceil(cells.length / columns);
  const height = (ART_HEIGHT - SEAM * (lines - 1)) / lines;
  return box(
    { flexDirection: "column", gap: SEAM },
    Array.from({ length: lines }, (_, line) => {
      const row = cells.slice(line * columns, (line + 1) * columns);
      const width = (ART_WIDTH - SEAM * (row.length - 1)) / row.length;
      return box({ gap: SEAM }, row.map((cell, i) => patch(tones[(line * columns + i) % tones.length] ?? "kr-chija", width, height, cell)));
    }),
  );
}

const QUILT: readonly KrColorToken[] = ["kr-chija", "kr-yeonjjok", "kr-yeonssuk", "kr-chija-mid"];

/** resvg 는 성조 부호 뒤의 모음 U+0E33 을 풀어 그리면서 앞 글자에 겹친다(\u0e19\u0e49\u0e33). 동그라미, 성조 부호, 막대로 미리 풀어 적으면 모양이 같고 겹치지 않는다. */
export const plainSaraAm = (text: string): string => text.replace(/([\u0e48-\u0e4b]?)\u0e33/g, "\u0e4d$1\u0e32");

/**
 * 이름 카드 한 장을 통째로 놓는다. 글은 그 언어 공유 그림의 글꼴로 쓴다.
 * 도구 화면의 조각보 카드와 같은 그림이라 눌렀을 때 같은 물건이 보인다.
 */
async function nameCard({ id, locale }: Extract<ShareArt, { kind: "name" }>, fontFile: string, family: string): Promise<Box> {
  const name = KOREAN_NAMES.find((one) => one.id === id);
  if (name === undefined) throw new Error(`${id}번 이름이 없다`);
  const words = { invite: koreanNameCopy(locale).card.invite, address: `crossfate.app${koreanNameHref(locale)}` };
  const { art, texts } = drawCard("jogak", cardNameOf(name, locale, koreanNameTexts(locale), glyphs), words, "og");
  const lines = texts.map(
    ({ x, y, size, color, anchor, text }) =>
      `<text x="${x}" y="${y}" font-size="${size}" font-weight="700" font-family="${family}" fill="${COLOR[color]}" text-anchor="${anchor}">${plainSaraAm(text).replaceAll("&", "&amp;")}</text>`,
  );
  const picture = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${CARD.width} ${CARD.height}">${art}${lines.join("")}</svg>`;
  const height = ART_HEIGHT - 28;
  const width = Math.round((height * CARD.width) / CARD.height);
  // 태국어 글꼴 부분집합에는 로마자와 주소의 글자가 없다. 그 글자만 영어 글꼴에서 찾는다.
  const fontFiles = locale === "th" ? [fontFile, path.join(path.dirname(fontFile), "en.ttf")] : [fontFile];
  // 두 배로 그려 줄이면 모시 올이 뭉개지지 않고 고르게 옅어진다.
  const large = new Resvg(picture, { fitTo: { mode: "width", value: width * 2 }, font: { fontFiles, loadSystemFonts: false, defaultFontFamily: family } }).render().asPng();
  const png = await sharp(large).resize(width, height).png().toBuffer();
  return { type: "img", props: { src: `data:image/png;base64,${png.toString("base64")}`, width, height } };
}

/** 두 띠와 그 사이의 실이다. 화면의 장면과 같은 목록을 읽어 눌렀을 때 같은 그림이 보인다. */
async function pairArt({ a, b }: Extract<ShareArt, { kind: "pair" }>): Promise<Box> {
  const height = Math.round((ART_WIDTH * SCENE_HEIGHT) / SCENE_WIDTH);
  const strip = (ART_HEIGHT - height) / 2 - SEAM;
  const dolls = await Promise.all(
    sceneFigures(a, b).map(async ({ branch, x, y, size, turn }) => {
      const href = await dataUri(`public${kitImageSrc(kitAssetOfBranch(branch), 384).replace(/\?.*$/, "")}`);
      return `<image href="${href}" width="${size}" height="${size}" transform="translate(${turn ? x + size : x} ${y})${turn ? " scale(-1 1)" : ""}"/>`;
    }),
  );
  const paint = (token: KrColorToken | undefined) => (token === undefined ? "none" : COLOR[token]);
  const threads = threadPaths(a, b).map(
    ({ d, fill, stroke, width, dash }) => `<path d="${d}" fill="${paint(fill)}" stroke="${paint(stroke)}" stroke-width="${width ?? 0}" stroke-dasharray="${dash?.join(" ") ?? "none"}"/>`,
  );
  const source = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}" stroke-linecap="round" stroke-linejoin="round">`,
    `<path d="M0 0H${SCENE_WIDTH}V${SCENE_HEIGHT}H0Z" fill="${COLOR["kr-yeonchija"]}"/>`,
    `<path d="M0 ${SCENE_FLOOR}H${SCENE_WIDTH}V${SCENE_HEIGHT}H0Z" fill="${COLOR["kr-chija"]}"/>`,
    `<path d="M0 ${SCENE_FLOOR}H${SCENE_WIDTH}" stroke="${COLOR["kr-seam-day"]}" stroke-width="2"/>`,
    ...dolls,
    ...threads,
    "</svg>",
  ].join("");
  const large = new Resvg(source, { fitTo: { mode: "width", value: ART_WIDTH * 2 } }).render().asPng();
  const png = await sharp(large).resize(ART_WIDTH, height).png().toBuffer();
  const scene: Box = { type: "img", props: { src: `data:image/png;base64,${png.toString("base64")}`, width: ART_WIDTH, height } };
  return box({ flexDirection: "column", gap: SEAM }, [patch("kr-yeonjjok", ART_WIDTH, strip, []), scene, patch("kr-yeonssuk", ART_WIDTH, strip, [])]);
}

/** 이름 궁합의 판이다. 아는 획수와 빈 조각을 화면과 같은 자리에 번갈아 놓고 아랫줄은 비워 둔다. */
function strokesArt({ known }: Extract<ShareArt, { kind: "strokes" }>, fontFile: string, family: string): Box {
  const cells = known.flatMap((strokes) => [{ side: 0, strokes, letter: null }, { side: 1, strokes: null, letter: null }] as const);
  const size = { width: ART_WIDTH, seam: 3, head: 118, last: 118, middle: () => 78, hero: 94 };
  const board = layBoard(cells, null, size);
  const cloth = ({ x, y, width, height }: { x: number; y: number; width: number; height: number }, tone: KrColorToken) =>
    `<rect x="${x}" y="${y}" width="${width}" height="${height}" fill="${COLOR[tone]}" stroke="${COLOR["kr-seam-day"]}" stroke-width="3"/>` +
    `<rect x="${x + 4}" y="${y + 4}" width="${width - 8}" height="${height - 8}" fill="none" stroke="${COLOR["kr-seam-day"]}" stroke-width="4" stroke-opacity="0.24"/>`;
  const patches = board.patches.map((one) => cloth(one, one.tone === "ssuk" ? "kr-yeonssuk" : "kr-changho"));
  const pieces = board.rows.flatMap((row, line) =>
    row.map((piece, spot) => {
      const middle = piece.x + piece.width / 2;
      if (line > 0) return cloth(piece, line === board.rows.length - 1 ? "kr-chija" : "kr-saemosi");
      if (piece.value !== null) {
        const digit = `<text x="${middle}" y="${piece.y + 80}" font-size="58" font-weight="700" font-family="${family}" fill="${COLOR["kr-ottchil"]}" text-anchor="middle">${piece.value}</text>`;
        return cloth(piece, spot % 2 === 0 ? "kr-yeonjjok" : "kr-yeonchija") + digit;
      }
      return `${cloth(piece, "kr-saemosi")}<rect x="${middle - 19}" y="${piece.y + 40}" width="38" height="38" fill="none" stroke="${COLOR["kr-ink-muted"]}" stroke-width="3" stroke-dasharray="6 6"/>`;
    }),
  );
  const source = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${board.width} ${board.height}">${patches.join("")}${pieces.join("")}</svg>`;
  const png = new Resvg(source, { fitTo: { mode: "width", value: ART_WIDTH }, font: { fontFiles: [fontFile], loadSystemFonts: false, defaultFontFamily: family } }).render().asPng();
  return { type: "img", props: { src: `data:image/png;base64,${Buffer.from(png).toString("base64")}`, width: ART_WIDTH, height: board.height } };
}

/** 과자를 높이 괸 잔칫상이다. 켜 셋에 띠를 둘러 이름과 나이를 적고 위에 대추 고임을 얹는다. */
function feastArt({ tiers, basis }: Extract<ShareArt, { kind: "feast" }>, fontFile: string, family: string): Box {
  const [width, height, tier, column] = [470, 480, 104, 300];
  const left = (width - column) / 2;
  const floor = 408;
  const ink = COLOR["kr-ottchil"];
  const line = `stroke="${COLOR["kr-seam-day"]}" stroke-width="3"`;
  const label = (text: string, x: number, y: number, size: number, anchor: string, fill = ink): string =>
    `<text x="${x}" y="${y}" font-size="${size}" font-weight="700" font-family="${family}" fill="${fill}" text-anchor="${anchor}">${text}</text>`;
  const sweets: readonly KrColorToken[] = ["kr-chija-mid", "kr-yeonjjok", "kr-hongwha", "kr-saemosi", "kr-yeonssuk"];
  /** 띠 위아래로 보이는 과자 한 줄이다. 줄마다 색을 하나씩 밀어 놓는다. */
  const sweetRow = (y: number, shift: number): string =>
    Array.from({ length: 10 }, (_, i) => `<rect x="${left + i * 30}" y="${y}" width="30" height="20" rx="4" fill="${COLOR[sweets[(i + shift) % sweets.length] ?? "kr-saemosi"]}" ${line}/>`).join("");
  const stack = tiers.map(({ name, age }, i) => {
    const top = floor - tier * (i + 1);
    const band = `<rect x="${left - 4}" y="${top + 20}" width="${column + 8}" height="${tier - 40}" fill="${COLOR["kr-saemosi"]}" ${line}/>`;
    return sweetRow(top, i) + sweetRow(top + tier - 20, i + 2) + band + label(name, left + 24, top + 67, 40, "start") + label(age, left + column - 24, top + 69, 48, "end");
  });
  const top = floor - tier * tiers.length;
  const dates = [[-52, 14], [0, 14], [52, 14], [-26, 38], [26, 38], [0, 60]].map(([x = 0, up = 0]) => `<ellipse cx="${width / 2 + x}" cy="${top - up}" rx="25" ry="15" fill="${COLOR["kr-somok"]}" ${line}/>`);
  const table =
    `<rect x="40" y="${floor}" width="${width - 80}" height="22" fill="${ink}"/>` +
    [70, width - 98].map((x) => `<rect x="${x}" y="${floor + 22}" width="28" height="50" fill="${ink}"/>`).join("");
  const source = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}"><rect width="${width}" height="${height}" fill="${COLOR["kr-chija"]}"/>${stack.join("")}${dates.join("")}${table}${label(basis, width / 2, floor + 58, 28, "middle")}</svg>`;
  const png = new Resvg(source, { fitTo: { mode: "width", value: ART_WIDTH }, font: { fontFiles: [fontFile], loadSystemFonts: false, defaultFontFamily: family } }).render().asPng();
  return { type: "img", props: { src: `data:image/png;base64,${Buffer.from(png).toString("base64")}`, width: ART_WIDTH, height: ART_HEIGHT } };
}

/** 열 이름씩 적은 여섯 장이다. 위에서 아래로 읽는다. */
function sixtySheets({ names, marked }: Extract<ShareArt, { kind: "sixty" }>): Box {
  const [gap, width, height] = [6, 68, 43];
  const cell = (index: number): Box =>
    box(
      { ...CENTER, width, height, fontSize: 27, background: COLOR[index === marked ? "kr-ottchil" : "kr-saemosi"], color: COLOR[index === marked ? "kr-saemosi" : "kr-ottchil"], borderBottom: `1px solid ${COLOR["kr-seam-day"]}` },
      names[index] ?? "",
    );
  return box(
    { gap },
    Array.from({ length: 6 }, (_, sheet) => box({ flexDirection: "column" }, Array.from({ length: 10 }, (__, row) => cell(sheet * 10 + row)))),
  );
}

/** 화면의 그림이 쓰는 `var(--kr-…)` 와 `color-mix` 를 색 값으로 바꾼다. 그리는 도구가 둘을 읽지 못한다. */
function solid(markup: string): string {
  let text = markup.replace(/var\(--(kr-[a-z-]+)\)/g, (_, token: KrColorToken) => COLOR[token]);
  const inner = /color-mix\(in srgb, (#[0-9a-f]{6}) ([\d.]+)%, (#[0-9a-f]{6})\)/g;
  while (text.includes("color-mix(")) {
    const next = text.replace(inner, (_, a: string, share: string, b: string) => blend(a, Number(share) / 100, b));
    if (next === text) throw new Error("풀지 못한 color-mix 가 남았습니다");
    text = next;
  }
  return text;
}

function blend(a: string, share: number, b: string): string {
  const part = (hex: string, i: number) => Number.parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
  return `#${[0, 1, 2].map((i) => Math.round(part(a, i) * share + part(b, i) * (1 - share)).toString(16).padStart(2, "0")).join("")}`;
}

/** 나무 상에 그릇을 줄마다 고르게 놓는다. */
function tableArt({ rows }: Extract<ShareArt, { kind: "table" }>): Box {
  const height = ART_HEIGHT;
  const line = height / rows.length;
  const widest = Math.max(...rows.map((row) => row.reduce((sum, kind) => sum + dishWidth(kind), 0)));
  const scale = Math.min((ART_WIDTH - 44) / widest, (line - 16) / DISH_HEIGHT);
  const dishes = rows.flatMap((row, at) => {
    const free = ART_WIDTH - row.reduce((sum, kind) => sum + dishWidth(kind) * scale, 0);
    const gap = free / (row.length + 1);
    let x = gap;
    return row.map((kind) => {
      const width = dishWidth(kind) * scale;
      const one = `<svg x="${x.toFixed(1)}" y="${(at * line + (line - DISH_HEIGHT * scale) / 2).toFixed(1)}" width="${width.toFixed(1)}" height="${(DISH_HEIGHT * scale).toFixed(1)}" ${renderToStaticMarkup(createElement(Dish, { kind })).slice("<svg ".length)}`;
      x += width + gap;
      return one;
    });
  });
  const planks = rows.slice(1).map((_, at) => `<path d="M0 ${(at + 1) * line}H${ART_WIDTH}" stroke="${COLOR["kr-ottchil"]}" stroke-width="2" opacity="0.4"/>`);
  const source = solid(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${ART_WIDTH} ${height}"><rect width="${ART_WIDTH}" height="${height}" fill="${WOOD}"/>${planks.join("")}${dishes.join("")}</svg>`,
  );
  const png = new Resvg(source, { fitTo: { mode: "width", value: ART_WIDTH } }).render().asPng();
  return { type: "img", props: { src: `data:image/png;base64,${Buffer.from(png).toString("base64")}`, width: ART_WIDTH, height } };
}

/** 밤하늘에 뜬 방패연이다. 화면의 연과 같은 그림이고 구멍에 보름달이 찬다. */
function kiteArt(): Box {
  const [width, height] = [330, 400];
  const tones = { paper: "var(--kr-jjok)", brow: "var(--kr-mosi-muted)", skirt: "var(--kr-jjok-night)", bamboo: "var(--kr-mosi-muted)", sky: "var(--kr-jjok-night)" };
  const kite = renderToStaticMarkup(createElement(MoonKite, { tones })).replace("<svg ", `<svg x="${(ART_WIDTH - width) / 2}" y="${(ART_HEIGHT - height) / 2}" width="${width}" height="${height}" `);
  const source = solid(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${ART_WIDTH} ${ART_HEIGHT}"><rect width="${ART_WIDTH}" height="${ART_HEIGHT}" fill="${COLOR["kr-jjok-night"]}"/>${kite}</svg>`);
  const png = new Resvg(source, { fitTo: { mode: "width", value: ART_WIDTH } }).render().asPng();
  return { type: "img", props: { src: `data:image/png;base64,${Buffer.from(png).toString("base64")}`, width: ART_WIDTH, height: ART_HEIGHT } };
}

/** 멍석 위에 떨어진 「걸」 이다. 화면과 같은 멍석과 가락을 쓴다. */
function yutArt(): Box {
  const [width, height] = [286, 292];
  const place = (x: number, y: number, angle: number, belly = true): Placed => ({ x, y, angle, belly, lift: 0, girth: 1 });
  const places = [place(90, 84, -58), place(196, 90, 34), place(92, 206, 16), place(206, 196, -40, false)];
  const art = renderToStaticMarkup(createElement("g", { transform: `scale(${ART_WIDTH / width} ${ART_HEIGHT / height})` }, createElement(Mat, { width, height, id: "yut-mat" }), createElement(PlacedSticks, { places, marked: false })));
  const source = solid(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${ART_WIDTH} ${ART_HEIGHT}">${art}</svg>`);
  const png = new Resvg(source, { fitTo: { mode: "width", value: ART_WIDTH } }).render().asPng();
  return { type: "img", props: { src: `data:image/png;base64,${Buffer.from(png).toString("base64")}`, width: ART_WIDTH, height: ART_HEIGHT } };
}

/** 위에서 본 고무신 한 짝이다. 코를 둥글게 해 남자 신과 여자 신 어느 쪽으로도 보이지 않는다. */
const SHOE = {
  body: "M22 3C31 3 37 17 37 33C37 44 34 52 34 64C34 80 29 90 20 90C11 90 6 80 6 64C6 52 3 45 4 34C5 17 13 3 22 3Z",
  inside: "M20 31C28 31 31 38 30.5 47C30 55 30 58 30 65C30 78 26 85 20 85C14 85 10 78 10 65C10 58 10 55 9.5 47C9 38 12 31 20 31Z",
  toe: "M22 8C21.6 15 21 22 20.5 27",
} as const;

/** 댓돌에 나란히 벗어 둔 고무신 두 켤레다. 두 켤레는 모양과 크기와 높이가 같고 안창 색만 다르다. */
function shoesArt(): Box {
  const line = `stroke="${COLOR["kr-ottchil"]}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"`;
  const shoe = (inside: KrColorToken): string =>
    `<path d="${SHOE.body}" fill="${COLOR["kr-saemosi"]}" ${line}/><path d="${SHOE.inside}" fill="${COLOR[inside]}" ${line}/><path d="${SHOE.toe}" fill="none" ${line}/>`;
  const pair = (inside: KrColorToken, x: number, turn: number): string =>
    `<g transform="translate(${x} 122) scale(2.15) rotate(${turn} 41 46)">${shoe(inside)}<g transform="translate(83 0) scale(-1 1)">${shoe(inside)}</g></g>`;
  // 위에서 내려다본 돌이라 신이 다 올라가게 세로로 늘린다.
  const stone =
    `<g transform="translate(19 96) scale(1.205 3.9)"><path d="M5 67L354 66L352 80C260 83 90 82 7 80Z" fill="${COLOR["kr-seam-day"]}"/>` +
    `<path d="M8 9C60 5 120 8 180 6C240 4 300 8 350 7L354 66L5 67Z" fill="${COLOR["kr-mosi-muted"]}"/></g>`;
  const source = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${ART_WIDTH} ${ART_HEIGHT}">${stone}${pair("kr-chija", 44, 0)}${pair("kr-jjok", 248, 2.5)}</svg>`;
  const png = new Resvg(source, { fitTo: { mode: "width", value: ART_WIDTH } }).render().asPng();
  return patch("kr-yeonssuk", ART_WIDTH, ART_HEIGHT, { type: "img", props: { src: `data:image/png;base64,${Buffer.from(png).toString("base64")}`, width: ART_WIDTH, height: ART_HEIGHT } });
}

/** 닫힌 대문에 붙인 입춘첩이다. 화면과 같은 그림을 쓴다. */
function ipchunArt({ phrase }: Extract<ShareArt, { kind: "ipchun" }>): Box {
  const height = 436;
  const scale = height / STRIP.height;
  const tones = { wood: COLOR["kr-chija"], seam: COLOR["kr-seam-day"], batten: COLOR["kr-chija-mid"], ring: COLOR["kr-ink-muted"] };
  const door = renderToStaticMarkup(createElement(Door, { tones })).replace("<svg ", `<svg width="${ART_WIDTH}" height="${ART_HEIGHT}" `);
  const strips = renderToStaticMarkup(createElement(StripPair, { phrase: PHRASES[phrase], gap: DOOR_GAP, glyphs: IPCHUN_GLYPHS, ink: COLOR["kr-ottchil"], paper: COLOR["kr-saemosi"] }));
  const source = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${ART_WIDTH} ${ART_HEIGHT}">${door}<g transform="translate(${(ART_WIDTH - pairWidth(DOOR_GAP) * scale) / 2} ${(ART_HEIGHT - height) / 2}) scale(${scale})">${strips}</g></svg>`;
  const png = new Resvg(source, { fitTo: { mode: "width", value: ART_WIDTH } }).render().asPng();
  return { type: "img", props: { src: `data:image/png;base64,${Buffer.from(png).toString("base64")}`, width: ART_WIDTH, height: ART_HEIGHT } };
}

/** 나란히 놓은 지방 두 장이다. 가운데 회색 띠는 화면에서 본관과 성이 비었을 때와 같은 띠다. */
function jibangArt(): Box {
  const paper = (x: number, chars: string) => {
    const glyph = [...chars].map((char, at) => `<path transform="translate(${x + 35} ${268 + at * 62}) scale(0.05)" d="${(jibangGlyphs as Readonly<Record<string, string>>)[char] ?? ""}"/>`);
    return `<g fill="${COLOR["kr-ottchil"]}"><rect x="${x}" y="34" width="120" height="412" fill="#fff" stroke="${COLOR["kr-seam-day"]}" stroke-width="2"/><rect x="${x + 36}" y="72" width="48" height="176" fill="${COLOR["kr-seam"]}"/>${glyph.join("")}</g>`;
  };
  const source = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${ART_WIDTH} ${ART_HEIGHT}"><rect width="${ART_WIDTH}" height="${ART_HEIGHT}" fill="${COLOR["kr-yeonssuk"]}"/>${paper(97, "신위")}${paper(253, "\u795e\u4f4d")}</svg>`;
  const png = new Resvg(source, { fitTo: { mode: "width", value: ART_WIDTH } }).render().asPng();
  return { type: "img", props: { src: `data:image/png;base64,${Buffer.from(png).toString("base64")}`, width: ART_WIDTH, height: ART_HEIGHT } };
}

/**
 * 같은 순간을 가리키는 두 시계로 그림 전체를 채운다. 제목, 두 시계, 두 날짜가 모두 가운데 정사각형(630×630) 안에 든다.
 * 메신저가 양옆을 잘라도 두 시계가 남는다. 위아래 띠와 양 끝 조각에는 글이 없다.
 */
export function clocksSheet({ clocks }: Extract<ShareArt, { kind: "clocks" }>, title: string): Box {
  const [width, square, strip, head] = [1200, 630, 28, 196];
  const side = (width - square) / 2 - SEAM;
  const night = 630 - (strip + SEAM) * 2 - head - SEAM;
  const [radius, middle, reach] = [106, 126, 176];
  const ink = COLOR["kr-ottchil"];
  const point = (length: number, turn: number): string => at(0, length, turn);
  const face = ({ hour, minute }: (typeof clocks)[number], x: number): string => {
    const ticks = Array.from({ length: 12 }, (_, i) => `<path d="M${point(i % 3 === 0 ? 78 : 86, i / 12)}L${point(94, i / 12)}" stroke-width="${i % 3 === 0 ? 7 : 4}"/>`);
    return [
      `<g transform="translate(${x} ${middle})" stroke="${ink}" stroke-linecap="round" fill="none">`,
      `<circle r="${radius - 4}" fill="${COLOR["kr-saemosi"]}" stroke="${COLOR["kr-chija"]}" stroke-width="8"/>`,
      ...ticks,
      `<path d="M0 0L${point(50, ((hour % 12) + minute / 60) / 12)}" stroke-width="11"/>`,
      `<path d="M0 0L${point(76, minute / 60)}" stroke-width="7"/>`,
      `<circle r="9" fill="${COLOR["kr-hongwha"]}" stroke="none"/>`,
      "</g>",
    ].join("");
  };
  const [left, right] = clocks;
  const center = width / 2;
  const source = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${night}" viewBox="0 0 ${width} ${night}">`,
    `<rect width="${center}" height="${night}" fill="${COLOR["kr-jjok-night"]}"/><rect x="${center}" width="${center}" height="${night}" fill="${COLOR["kr-jjok"]}"/>`,
    `<path d="M${center} 0V${night}" stroke="${COLOR["kr-seam-day"]}" stroke-width="${SEAM}"/>`,
    face(left, center - reach),
    face(right, center + reach),
    // 합삭의 달은 빛을 받는 면이 보이지 않아 테만 있다.
    `<circle cx="${center}" cy="${middle}" r="46" fill="${ink}" stroke="${COLOR["kr-mosi-muted"]}" stroke-width="3"/>`,
    // 달의 무늬를 옅게 비쳐 검은 단추로 보이지 않게 한다.
    ...[[-14, -12, 13], [15, -4, 9], [-4, 18, 10], [8, -24, 5]].map(([x = 0, y = 0, r]) => `<circle cx="${center + x}" cy="${middle + y}" r="${r}" fill="${COLOR["kr-ink-muted"]}"/>`),
    "</svg>",
  ].join("");
  const label = ({ city, date }: (typeof clocks)[number], x: number): Box =>
    box({ position: "absolute", left: x - 150, top: middle + radius + 10, width: 300, flexDirection: "column", alignItems: "center", color: COLOR["kr-saemosi"], lineHeight: 1.2 }, [
      box({ fontSize: 34 }, city),
      box({ fontSize: 44 }, date),
    ]);
  const band = (tones: readonly [KrColorToken, KrColorToken, KrColorToken]): Box =>
    box({ height: strip, gap: SEAM }, tones.map((tone, i) => box({ background: COLOR[tone], ...(i === 1 ? { width: 420 } : { flex: 1 }) })));
  return box({ flexDirection: "column", width, height: 630, gap: SEAM, background: COLOR["kr-seam-day"] }, [
    band(["kr-yeonjjok", "kr-chija-mid", "kr-yeonssuk"]),
    box({ height: head, gap: SEAM }, [
      box({ width: side, background: COLOR["kr-chija"] }),
      box({ ...CENTER, flex: 1, flexDirection: "column", background: COLOR["kr-saemosi"], color: ink, fontSize: 76, lineHeight: 1.12 }, title.split("\n").map((line) => box({ whiteSpace: "nowrap" }, line))),
      box({ width: side, background: COLOR["kr-yeonchija"] }),
    ]),
    box({ position: "relative", width, height: night }, [
      { type: "img", props: { src: `data:image/svg+xml;base64,${Buffer.from(source).toString("base64")}`, width, height: night } },
      label(left, center - reach),
      label(right, center + reach),
    ]),
    band(["kr-yeonssuk", "kr-yeonchija", "kr-yeonjjok"]),
  ]);
}

export async function drawArt(art: Exclude<ShareArt, { kind: "clocks" }>, fontFile: string, family: string): Promise<Box> {
  switch (art.kind) {
    case "service":
      return serviceQuilt();
    case "santong":
      return hero(await santong(440));
    case "book":
      return hero(await book(400));
    case "ddi": {
      const [only, ...others] = art.slugs;
      if (only !== undefined && others.length === 0) return hero(await ddi(only, 420));
      const small = await Promise.all(others.map((slug) => ddi(slug, 200)));
      const height = 252;
      return box({ flexDirection: "column", gap: SEAM }, [
        patch("kr-chija", ART_WIDTH, height, only === undefined ? [] : await ddi(only, 250)),
        box({ gap: SEAM }, small.map((cell, i) => patch(i === 0 ? "kr-yeonjjok" : "kr-yeonssuk", (ART_WIDTH - SEAM * (small.length - 1)) / small.length, ART_HEIGHT - height - SEAM, cell))),
      ]);
    }
    case "type": {
      const [only, ...others] = art.names;
      if (only !== undefined && others.length === 0) return hero(await typeArt(only, 400));
      return rows(await Promise.all(art.names.map((name) => typeArt(name, 186))), QUILT, 2);
    }
    case "friends": {
      const width = (ART_WIDTH - SEAM) / 2;
      const height = (ART_HEIGHT - SEAM) / 2;
      const faces = await Promise.all(art.names.map((name) => image(`public/types/${name}.jpg`, width, height, { objectFit: "cover" })));
      // 점수를 감춘 궁합 카드의 「??점」 과 같은 글꼴과 색이다.
      const blank = box({ fontSize: 176, lineHeight: 1, color: COLOR["kr-ink-muted"] }, "?");
      return rows([...faces, blank], ["kr-saemosi"], 2);
    }
    case "system": {
      const [only, other] = art.slugs;
      if (only !== undefined && other === undefined) return hero(systemArt(only, 390));
      return rows(art.slugs.map((slug) => systemArt(slug, 216)), ["kr-chija", "kr-yeonssuk"], 1);
    }
    case "year":
      return hero(yearSheet(art.year));
    case "month":
      return hero(monthSheet(art));
    case "day":
      return hero(daySheet());
    case "pair":
      return pairArt(art);
    case "strokes":
      return strokesArt(art, fontFile, family);
    case "feast":
      return feastArt(art, fontFile, family);
    case "sixty":
      return patch("kr-yeonjjok", ART_WIDTH, ART_HEIGHT, sixtySheets(art));
    case "table":
      return tableArt(art);
    case "kite":
      return kiteArt();
    case "yut":
      return yutArt();
    case "shoes":
      return shoesArt();
    case "ipchun":
      return ipchunArt(art);
    case "jibang":
      return jibangArt();
    case "name":
      return hero(await nameCard(art, fontFile, family));
    case "sinsal":
      return sinsalCards(art.slugs);
    case "types":
      // 치자색 바탕에서는 흙 활자의 띠가 묻힌다.
      return patch("kr-yeonjjok", ART_WIDTH, ART_HEIGHT, typesArt(art.pillars));
    case "paper":
      return hero(paperArt(art.days));
    case "stem":
      return stemArt(art);
  }
}
