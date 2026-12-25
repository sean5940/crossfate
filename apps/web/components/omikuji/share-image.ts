/**
 * 결과 공유 이미지 만들기와 저장이다 (ADR-0042 2.7·6절). 클라이언트 컴포넌트에서만 쓴다.
 *
 * 이미지 명세에는 토큰·뽑기 ID·공유 ID·날짜·회차·남은 횟수 칸이 없다.
 * 캔버스(1080x1350)에 단계 이름·시조 세 줄·수묵화·풀이 첫 문장·오늘 해 볼 일·표기만 그린다.
 */

import { omikujiPath, type OmikujiLocale } from "../../server/omikuji/paths";
import type { OmikujiResultView, OmikujiSlipContent } from "../../server/omikuji/result-view";

import { OMIKUJI_RESULT_COPY_KO, type OmikujiResultCopy } from "./copy";
import { omikujiForeignCopy } from "./copy-by-locale";
import { gradeFigureSrc } from "./grade-figure";
import { drawSlipShareImage, loadSlipFonts, type SlipShareImage } from "./slip-share-image";

export const SHARE_IMAGE_SIZE = { width: 1080, height: 1350 } as const;

/**
 * 붓글씨 꼴을 못 찾았을 때 쓰는 family 다. 실제 family 는 `brushFont`(`brush-font.ts`)를 입힌 화면 밖 저장 틀
 * (`share-image-context.tsx`)의 계산된 글꼴에서 읽는다. 화면의 시조 줄은 명조라 거기서 읽지 않는다.
 * next/font 가 family 이름을 빌드마다 만들어 상수로 적을 수 없고
 * 이 모듈이 `brush-font.ts` 를 불러오면 서버 시험이 next/font 없이 이 모듈을 못 읽는다.
 */
export const OMIKUJI_BRUSH_FONT_FAMILY: string = "serif";

const BRUSH_SELECTOR = "[data-share-brush]";

function brushFamily(doc: Document): string {
  const holder = doc.querySelector(BRUSH_SELECTOR);
  const family = holder === null ? "" : (doc.defaultView?.getComputedStyle(holder).fontFamily ?? "");
  return family === "" ? OMIKUJI_BRUSH_FONT_FAMILY : family;
}

export const SHARE_IMAGE_FILE_NAME = "crossfate-omikuji.png";
/** 받는 사람의 사진첩과 대화방에 보이는 이름이라 한국어 밖 화면은 산통 이름을 쓴다. */
export const SHARE_IMAGE_FILE_NAME_FOREIGN = "crossfate-santong.png";

export interface ShareImageSpec {
  gradeName: string;
  sijo: readonly [string, string, string];
  readingSummary: string;
  todoLine: string;
  artSrc: string;
  footer: string;
  /** 열 등급 판이면 조각보 짜임으로 그린다. 없으면 옛 화선지 짜임이다. */
  slip?: SlipShareImage;
}


/** 풀이의 첫 문장이다. 마침표·물음표·느낌표가 없으면 전체다. */
function firstSentence(reading: string): string {
  const end = reading.search(/[.?!]/);
  return end === -1 ? reading : reading.slice(0, end + 1);
}

export function buildShareImageSpec(
  view: Pick<OmikujiResultView, "gradeName" | "verse" | "inkSrc">,
  copy: OmikujiResultCopy = OMIKUJI_RESULT_COPY_KO,
): ShareImageSpec {
  const { verse } = view;
  return {
    gradeName: view.gradeName,
    sijo: [verse.chojang, verse.jungjang, verse.jongjang],
    readingSummary: firstSentence(verse.reading),
    todoLine: `${copy.todoPrefix}${verse.todo}`,
    artSrc: view.inkSrc,
    footer: copy.imageFooter,
  };
}

const SLIP_IMAGE_COPY_KO = { heading: "산통을 흔들어 뽑은 운세", address: "crossfate.app/santong", brand: "교차운세" } as const;

function slipImageCopy(locale: OmikujiLocale): Pick<SlipShareImage, "heading" | "address" | "brand"> {
  if (locale === "ko") return SLIP_IMAGE_COPY_KO;
  const { heading, brand } = omikujiForeignCopy(locale).image;
  return { heading, address: `crossfate.app${omikujiPath(locale)}`, brand };
}

/**
 * 쪽지 판 이미지 명세다. 등급 이름에 한자 라벨을 붙이고 풀이 자리에는 첫 항목 줄을 쓴다.
 * 다른 언어 보기에는 한자가 없어 이름만 쓴다. 할 일 줄이 없어 그 자리는 비워 둔다. 막대 번호·토큰·뽑기 ID 는 담지 않는다.
 */
export function buildSlipShareImageSpec(
  view: Pick<OmikujiSlipContent, "grade" | "gradeName" | "gradeHanja" | "poem" | "items">,
  copy: OmikujiResultCopy = OMIKUJI_RESULT_COPY_KO,
  locale: OmikujiLocale = "ko",
): ShareImageSpec {
  const first = view.items[0];
  const { heading, address, brand } = slipImageCopy(locale);
  return {
    gradeName: `${view.gradeName} ${view.gradeHanja}`.trimEnd(),
    sijo: [view.poem[0], view.poem[1], view.poem[2]],
    readingSummary: first === undefined ? "" : `${first.label}: ${first.line}`,
    todoLine: "",
    artSrc: gradeFigureSrc(view.grade),
    footer: copy.imageFooter,
    slip: {
      gradeName: view.gradeName,
      gradeHanja: view.gradeHanja,
      heading,
      poem: view.poem,
      itemLabel: first?.label ?? "",
      itemLine: first?.line ?? "",
      address,
      brand,
      locale,
    },
  };
}

// 이미지는 화면 테마(다크 모드)와 상관없이 늘 화선지 바탕이라 CSS 변수를 읽지 않고 이름 색을 쓴다.
const PAPER = "oldlace";
const INK = "black";
const MUTED = "dimgray";
const GOLD = "darkgoldenrod";
const SANS = '"Gowun Dodum", "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';

/** 줄이 `max` 개를 넘으면 앞의 `max` 줄만 남기고 마지막 줄 끝에 말줄임표를 붙인다. */
function clampLines(lines: string[], max: number): string[] {
  if (lines.length <= max) return lines;
  const kept = lines.slice(0, max);
  kept[max - 1] = `${kept[max - 1] ?? ""}…`;
  return kept;
}

/** 글자 단위로 줄을 나눈다. 한글은 띄어쓰기 사이가 아니어도 줄을 바꾼다. */
function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const lines: string[] = [];
  let line = "";
  for (const ch of text) {
    const next = line + ch;
    if (line !== "" && ctx.measureText(next).width > maxWidth) {
      lines.push(line.trimEnd());
      line = ch === " " ? "" : ch;
    } else {
      line = next;
    }
  }
  if (line.trim() !== "") lines.push(line.trimEnd());
  return lines;
}

/** 수묵화를 읽는다. 없거나 디코딩에 실패하면 null 이라 그림 자리만 비고 글은 그대로 찍힌다. */
async function loadArt(src: string, doc: Document): Promise<HTMLImageElement | null> {
  if (src === "") return null;
  try {
    const img = doc.createElement("img");
    img.src = src;
    await img.decode();
    return img;
  } catch {
    return null;
  }
}

async function renderSlipImage(spec: ShareImageSpec, slip: SlipShareImage, doc: Document): Promise<Blob> {
  const [fonts, figure] = await Promise.all([loadSlipFonts(slip, doc), loadArt(spec.artSrc, doc)]);
  const canvas = doc.createElement("canvas");
  // 화면 밖 캔버스도 화면 언어의 글자꼴로 그리게 한다. 같은 한자도 언어마다 꼴이 다르다.
  canvas.lang = doc.documentElement.lang;
  canvas.width = SHARE_IMAGE_SIZE.width;
  canvas.height = SHARE_IMAGE_SIZE.height;
  const ctx = canvas.getContext("2d");
  if (ctx === null) throw new Error("canvas 2d context unavailable");
  drawSlipShareImage(ctx, slip, figure, fonts, SHARE_IMAGE_SIZE);
  return toPng(canvas);
}

function toPng(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob === null ? reject(new Error("toBlob returned null")) : resolve(blob)), "image/png");
  });
}

/** PNG. 글꼴·그림을 기다린 뒤 그린다. 실패하면 던진다. */
export async function renderShareImage(spec: ShareImageSpec, doc: Document = document): Promise<Blob> {
  const { width, height } = SHARE_IMAGE_SIZE;
  if (spec.slip !== undefined) return renderSlipImage(spec, spec.slip, doc);
  const family = brushFamily(doc);
  const brush = `${family}, ${SANS}`;
  // 화면에는 붓글씨로 쓴 글이 없어 브라우저가 글꼴 파일을 스스로 받지 않는다. 그리기 전에 여기서 받는다.
  try {
    await doc.fonts.load(`64px ${family}`, spec.sijo.join(""));
  } catch {
    // 글꼴을 못 받으면 대체 글꼴로 찍는다.
  }
  const art = await loadArt(spec.artSrc, doc);

  const canvas = doc.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (ctx === null) throw new Error("canvas 2d context unavailable");

  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, width, height);
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";

  const centerX = width / 2;
  const maxWidth = width - 200;

  ctx.fillStyle = INK;
  ctx.font = `bold 96px ${SANS}`;
  ctx.fillText(spec.gradeName, centerX, 190);

  ctx.font = `64px ${brush}`;
  spec.sijo.forEach((text, index) => {
    ctx.fillText(text, centerX, 330 + index * 96, maxWidth);
  });

  if (art !== null) {
    // 수묵화는 가로세로 2:1 이다. 칸 높이 360 안에 들도록 너비 기준으로 높이를 잡는다.
    const boxH = 360;
    const w = Math.min(width - 240, boxH * 2);
    const h = w / 2;
    ctx.drawImage(art, (width - w) / 2, 580 + (boxH - h) / 2, w, h);
  }

  // 위에서부터 쌓는다. 풀이 3줄(1000·1052·1104)과 할 일 2줄(1170·1220)이 가장 길 때도 아래 표기(1310)와 겹치지 않는다.
  ctx.fillStyle = INK;
  ctx.font = `38px ${SANS}`;
  let y = 1000;
  for (const line of clampLines(wrapLines(ctx, spec.readingSummary, maxWidth), 3)) {
    ctx.fillText(line, centerX, y);
    y += 52;
  }

  ctx.fillStyle = GOLD;
  ctx.font = `bold 34px ${SANS}`;
  for (const line of clampLines(wrapLines(ctx, spec.todoLine, maxWidth), 2)) {
    ctx.fillText(line, centerX, y + 14);
    y += 50;
  }

  ctx.fillStyle = MUTED;
  ctx.font = `30px ${SANS}`;
  ctx.fillText(spec.footer, centerX, height - 40);

  return toPng(canvas);
}

export type SaveOutcome = "saved" | "cancelled";

export function isIosLike(nav: Navigator): boolean {
  const ua = nav.userAgent ?? "";
  if (/iPhone|iPad|iPod/.test(ua)) return true;
  return /Macintosh/.test(ua) && (nav.maxTouchPoints ?? 0) > 1;
}

/**
 * 2.7 규칙이다. iOS 계열은 내려받기 속성이 막혀 있어 공유 시트로 파일을 보내고(닫으면 취소), 그 밖은 a 요소로 내려받는다.
 * 공유 시트가 파일을 못 받으면 내려받기로 돌아간다. 취소 밖의 실패는 던진다.
 */
export async function saveShareImage(blob: Blob, env: { nav?: Navigator; doc?: Document; fileName?: string } = {}): Promise<SaveOutcome> {
  const nav = env.nav ?? navigator;
  const doc = env.doc ?? document;
  const fileName = env.fileName ?? SHARE_IMAGE_FILE_NAME;
  const file = new File([blob], fileName, { type: "image/png" });

  if (isIosLike(nav) && typeof nav.share === "function" && nav.canShare?.({ files: [file] }) === true) {
    try {
      await nav.share({ files: [file] });
      return "saved";
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return "cancelled";
      throw error;
    }
  }

  const url = URL.createObjectURL(blob);
  try {
    const anchor = doc.createElement("a");
    anchor.href = url;
    anchor.download = fileName;
    doc.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
  } finally {
    // 내려받기가 시작된 뒤에 풀어야 하므로 한 박자 늦춘다.
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return "saved";
}
