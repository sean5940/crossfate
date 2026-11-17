/**
 * 결과 공유 이미지 만들기와 저장이다 (ADR-0035 2.7·6절).
 * `buildShareImageSpec` 은 서버 컴포넌트 `OmikujiResult` 도 부르므로 이 파일에 "use client" 를 붙이지 않는다.
 * 그리기·저장 함수는 브라우저에서만 부른다.
 *
 * 이미지 명세에는 토큰·뽑기 ID·날짜·회차·남은 횟수 칸이 없다.
 * `next/font` 는 여기서 부르지 않는다. 서버 시험이 이 파일을 글꼴 대체 없이 불러오기 때문이다.
 * 붓글씨 글꼴의 실제 family 이름은 `brush-font.ts` 가 내서 `renderShareImage` 의 세 번째 인자로 넘긴다.
 */

import { readingSummary } from "../../server/omikuji/verses";
import type { OmikujiResultView } from "../../server/omikuji/result-view";

import { OMIKUJI_RESULT_COPY_KO } from "./copy";
import type { OmikujiResultCopy } from "./copy";

export const SHARE_IMAGE_SIZE = { width: 1080, height: 1350 } as const;

/** 글꼴을 받기 전이나 받지 못했을 때 쓰는 대체 이름이다. */
export const OMIKUJI_BRUSH_FONT_FAMILY: string = '"Nanum Brush Script", cursive';

const SHARE_IMAGE_FILE_NAME = "crossfate-omikuji.png";

export interface ShareImageSpec {
  gradeName: string;
  sijo: readonly [string, string, string];
  readingSummary: string;
  todoLine: string;
  artSrc: string;
  footer: string;
}

export function buildShareImageSpec(
  view: Pick<OmikujiResultView, "gradeName" | "verse" | "inkSrc">,
  copy: OmikujiResultCopy = OMIKUJI_RESULT_COPY_KO,
): ShareImageSpec {
  const { verse } = view;
  return {
    gradeName: view.gradeName,
    sijo: [verse.chojang, verse.jungjang, verse.jongjang],
    readingSummary: readingSummary(verse.reading),
    todoLine: copy.todoPrefix + verse.todo,
    artSrc: view.inkSrc,
    footer: copy.imageFooter,
  };
}

// 캔버스는 CSS 변수를 못 읽고 저장 이미지는 다크 모드와 상관없이 밝은 판이라, globals.css 밝은 판 색을 hsl 로 옮겼다.
const COLOR_TEXT = "hsl(289 13% 17%)";
const COLOR_MUTED = "hsl(323 6% 41%)";
const COLOR_STAMP = "hsl(342 46% 38%)";
const COLOR_LINE = "hsl(27 32% 89%)";
const SANS_FAMILY = "system-ui, sans-serif";

const ART_SIZE = 1080;
const SIDE_MARGIN = 90;
const TEXT_WIDTH = SHARE_IMAGE_SIZE.width - SIDE_MARGIN * 2;

/** 글자 단위로 줄을 나눈다. 글자를 자르거나 말줄임표를 쓰지 않는다. */
function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const lines: string[] = [];
  let line = "";
  for (const ch of text) {
    if (line === "" && ch === " ") continue;
    if (line !== "" && ctx.measureText(line + ch).width > maxWidth) {
      lines.push(line);
      line = ch === " " ? "" : ch;
    } else {
      line += ch;
    }
  }
  if (line !== "") lines.push(line);
  return lines;
}

/** 줄 수가 `maxLines` 안에 들 때까지 글꼴 크기를 낮춘다. 최소 크기에서도 넘치면 글을 자르지 않고 그대로 낸다. */
function fitLines(
  ctx: CanvasRenderingContext2D,
  texts: readonly string[],
  family: string,
  sizes: { max: number; min: number },
  maxLines: number,
): { size: number; lines: string[] } {
  let size = sizes.max;
  for (;;) {
    ctx.font = `${size}px ${family}`;
    const lines = texts.flatMap((text) => wrapLines(ctx, text, TEXT_WIDTH));
    if (lines.length <= maxLines || size <= sizes.min) return { size, lines };
    size -= 2;
  }
}

/** 수묵화를 위에 깔고 시조·낙관을 위쪽 여백에, 단계 이름·풀이 요약·오늘 해 볼 일·표기를 아래 270px 에 그린다. PNG. 실패하면 던진다. */
export async function renderShareImage(
  spec: ShareImageSpec,
  doc: Document = document,
  fontFamily: string = OMIKUJI_BRUSH_FONT_FAMILY,
): Promise<Blob> {
  const canvas = doc.createElement("canvas");
  canvas.width = SHARE_IMAGE_SIZE.width;
  canvas.height = SHARE_IMAGE_SIZE.height;
  const ctx = canvas.getContext("2d");
  if (ctx === null) throw new Error("캔버스 문맥을 얻지 못했습니다");

  // 글자를 주지 않으면 공백이 쓰는 라틴 조각만 받으므로 그릴 글을 같이 준다.
  await doc.fonts.load(`64px ${fontFamily}`, [...spec.sijo, spec.gradeName].join(""));
  const art = doc.createElement("img");
  art.src = spec.artSrc;
  await art.decode();

  ctx.fillStyle = "white";
  ctx.fillRect(0, 0, SHARE_IMAGE_SIZE.width, SHARE_IMAGE_SIZE.height);
  ctx.drawImage(art, 0, 0, ART_SIZE, ART_SIZE);

  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "left";
  ctx.fillStyle = COLOR_TEXT;
  const sijo = fitLines(ctx, spec.sijo, fontFamily, { max: 64, min: 30 }, 3);
  sijo.lines.forEach((line, index) => ctx.fillText(line, SIDE_MARGIN, 170 + index * 100));

  // 낙관: 단계 이름을 단계 색 사각 안에 오른쪽으로 찍는다.
  const stampSize = 84;
  const stampX = SHARE_IMAGE_SIZE.width - SIDE_MARGIN - stampSize;
  const stampY = 170 + sijo.lines.length * 100;
  ctx.fillStyle = COLOR_STAMP;
  ctx.fillRect(stampX, stampY, stampSize, stampSize);
  ctx.fillStyle = "white";
  ctx.textAlign = "center";
  ctx.font = `40px ${fontFamily}`;
  ctx.fillText(spec.gradeName, stampX + stampSize / 2, stampY + stampSize / 2 + 14);

  ctx.fillStyle = COLOR_LINE;
  ctx.fillRect(0, ART_SIZE, SHARE_IMAGE_SIZE.width, 2);

  ctx.textAlign = "left";
  ctx.fillStyle = COLOR_STAMP;
  ctx.font = `bold 40px ${SANS_FAMILY}`;
  ctx.fillText(spec.gradeName, SIDE_MARGIN, 1130);

  ctx.fillStyle = COLOR_TEXT;
  const summary = fitLines(ctx, [spec.readingSummary], SANS_FAMILY, { max: 30, min: 22 }, 2);
  summary.lines.forEach((line, index) => ctx.fillText(line, SIDE_MARGIN, 1176 + index * 36));

  ctx.fillStyle = COLOR_MUTED;
  const todo = fitLines(ctx, [spec.todoLine], SANS_FAMILY, { max: 26, min: 20 }, 2);
  todo.lines.forEach((line, index) => ctx.fillText(line, SIDE_MARGIN, 1252 + index * 32));

  ctx.textAlign = "right";
  ctx.font = `22px ${SANS_FAMILY}`;
  ctx.fillText(spec.footer, SHARE_IMAGE_SIZE.width - SIDE_MARGIN, 1326);

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob === null) reject(new Error("이미지를 만들지 못했습니다"));
      else resolve(blob);
    }, "image/png");
  });
}

export type SaveOutcome = "saved" | "cancelled";

export function isIosLike(nav: Navigator): boolean {
  return /iPad|iPhone|iPod/.test(nav.userAgent) || (nav.platform === "MacIntel" && nav.maxTouchPoints > 1);
}

/** 2.7 규칙. 취소 밖의 실패는 던진다. 안드로이드·데스크톱은 `navigator.share` 가 있어도 쓰지 않고 내려받는다. */
export async function saveShareImage(blob: Blob, env?: { nav?: Navigator; doc?: Document }): Promise<SaveOutcome> {
  const nav = env?.nav ?? navigator;
  const file = new File([blob], SHARE_IMAGE_FILE_NAME, { type: "image/png" });
  if (isIosLike(nav) && nav.canShare?.({ files: [file] })) {
    try {
      await nav.share({ files: [file] });
      return "saved";
    } catch (error) {
      if ((error as { name?: string } | null)?.name === "AbortError") return "cancelled";
      throw error;
    }
  }
  const doc = env?.doc ?? document;
  const url = URL.createObjectURL(blob);
  const anchor = doc.createElement("a");
  anchor.href = url;
  anchor.download = SHARE_IMAGE_FILE_NAME;
  doc.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return "saved";
}

/** 저장 버튼과 링크 상자가 나눠 쓰는 이미지 한 장의 약속 칸이다. */
export interface ShareImageSlot {
  /** 진행 중이거나 끝난 약속을 돌려준다. 없으면 `render` 를 한 번 부른다. */
  ensure(): Promise<Blob>;
  /** 이미 있는 약속만 돌려준다. 없으면 null 이다. */
  peek(): Promise<Blob> | null;
}

/** 약속이 거부되면 칸을 비워 다음 `ensure` 가 다시 그리게 한다. 거부는 `ensure` 를 부른 쪽이 받는다. */
export function createShareImageSlot(render: () => Promise<Blob>): ShareImageSlot {
  let pending: Promise<Blob> | null = null;
  return {
    ensure() {
      if (pending !== null) return pending;
      const promise = render();
      pending = promise;
      // 비운 약속의 거부가 처리되지 않은 거부로 남지 않게 붙이는 catch 다.
      promise.catch(() => {
        if (pending === promise) pending = null;
      });
      return promise;
    },
    peek: () => pending,
  };
}
