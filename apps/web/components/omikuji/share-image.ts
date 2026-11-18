/**
 * 결과 공유 이미지 만들기와 저장이다 (ADR-0042 2.7·6절). 클라이언트 컴포넌트에서만 쓴다.
 *
 * 이미지 명세에는 토큰·뽑기 ID·공유 ID·날짜·회차·남은 횟수 칸이 없다.
 * 캔버스(1080x1350)에 단계 이름·시조 세 줄·수묵화·풀이 첫 문장·오늘 해 볼 일·표기만 그린다.
 */

import type { OmikujiResultView } from "../../server/omikuji/result-view";

import { OMIKUJI_RESULT_COPY_KO, type OmikujiResultCopy } from "./copy";

export const SHARE_IMAGE_SIZE = { width: 1080, height: 1350 } as const;

/**
 * 붓글씨 꼴을 못 찾았을 때 쓰는 family 다. 실제 family 는 화면의 시조 줄이 쓰는 `brushFont`(`brush-font.ts`)의 것을
 * 그 줄의 계산된 글꼴에서 읽는다. next/font 가 family 이름을 빌드마다 만들어 상수로 적을 수 없고
 * 이 모듈이 `brush-font.ts` 를 불러오면 서버 시험이 next/font 없이 이 모듈을 못 읽는다.
 */
export const OMIKUJI_BRUSH_FONT_FAMILY: string = "serif";

const SIJO_SELECTOR = '[data-ux-key="ux.omikuji_draw_i3.02.sijo_chojang"]';

function brushFamily(doc: Document): string {
  const line = doc.querySelector(SIJO_SELECTOR);
  const family = line === null ? "" : (doc.defaultView?.getComputedStyle(line).fontFamily ?? "");
  return family === "" ? OMIKUJI_BRUSH_FONT_FAMILY : family;
}

export const SHARE_IMAGE_FILE_NAME = "crossfate-omikuji.png";

export interface ShareImageSpec {
  gradeName: string;
  sijo: readonly [string, string, string];
  readingSummary: string;
  todoLine: string;
  artSrc: string;
  footer: string;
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

// 이미지는 화면 테마(다크 모드)와 상관없이 늘 화선지 바탕이라 CSS 변수를 읽지 않고 이름 색을 쓴다.
const PAPER = "oldlace";
const INK = "black";
const MUTED = "dimgray";
const GOLD = "darkgoldenrod";
const SANS = '"Gowun Dodum", "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';

/** 글자 수 단위로 줄을 나눈다. 단어 경계를 우선하고 한 단어가 너무 길면 글자 사이에서 자른다. */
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

/** PNG. 글꼴·그림을 기다린 뒤 그린다. 실패하면 던진다. */
export async function renderShareImage(spec: ShareImageSpec, doc: Document = document): Promise<Blob> {
  const { width, height } = SHARE_IMAGE_SIZE;
  const family = brushFamily(doc);
  const brush = `${family}, ${SANS}`;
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
    const boxW = width - 240;
    const boxH = 380;
    const ratio = Math.min(boxW / (art.naturalWidth || boxW), boxH / (art.naturalHeight || boxH));
    const w = (art.naturalWidth || boxW) * ratio;
    const h = (art.naturalHeight || boxH) * ratio;
    ctx.drawImage(art, (width - w) / 2, 640 + (boxH - h) / 2, w, h);
  }

  ctx.fillStyle = INK;
  ctx.font = `38px ${SANS}`;
  let y = 1090;
  for (const line of wrapLines(ctx, spec.readingSummary, maxWidth).slice(0, 3)) {
    ctx.fillText(line, centerX, y);
    y += 56;
  }

  ctx.fillStyle = GOLD;
  ctx.font = `bold 34px ${SANS}`;
  for (const line of wrapLines(ctx, spec.todoLine, maxWidth).slice(0, 2)) {
    ctx.fillText(line, centerX, y + 14);
    y += 50;
  }

  ctx.fillStyle = MUTED;
  ctx.font = `30px ${SANS}`;
  ctx.fillText(spec.footer, centerX, height - 60);

  return await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => (blob === null ? reject(new Error("toBlob returned null")) : resolve(blob)), "image/png");
  });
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
export async function saveShareImage(blob: Blob, env: { nav?: Navigator; doc?: Document } = {}): Promise<SaveOutcome> {
  const nav = env.nav ?? navigator;
  const doc = env.doc ?? document;
  const file = new File([blob], SHARE_IMAGE_FILE_NAME, { type: "image/png" });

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
    anchor.download = SHARE_IMAGE_FILE_NAME;
    doc.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
  } finally {
    // 내려받기가 시작된 뒤에 풀어야 하므로 한 박자 늦춘다.
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return "saved";
}
