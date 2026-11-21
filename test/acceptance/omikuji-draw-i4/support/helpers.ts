/**
 * omikuji-draw-i4 인수 시험(node·jsdom 두 환경)이 함께 쓰는 순수 도우미다.
 * 앞 증분 계획 1절에서 그대로 가져오는 도우미(`pd`·`drawReq`·`norm`·`pathOf`·`leaks`·`firstSentence`·`settle`·`expectOk`·`outcomeOf` 등)는
 * 앞 증분 도우미 파일에서 다시 내보낸다. 이 파일이 더하는 것은 이 에픽 계획 1절의 「이미지 머리 해석」·「흉 풀이 끝맺음 판정」·
 * 「단계 파일 이름」 기대 경로와 지시 값 해석(`tokensOf`)이다.
 * 시험 대상 심볼은 부르기만 하고 상수를 견주지 않는다. 불러올 때 시험 파일이 `server-only` 를 빈 모듈로 바꿔 두어야 한다.
 */

import { inkArtSrc } from "@/server/omikuji/result-view";

import { INK_FILE, type Grade } from "./constants";

export {
  allByKey,
  cookieOf,
  describeError,
  drawReq,
  expectOk,
  firstSentence,
  leaks,
  norm,
  outcomeOf,
  pathOf,
  pd,
  settle,
  shareIdOf,
  squash,
  textOf,
  type Outcome,
  type Settled,
} from "../../omikuji-draw-i3/support/helpers";

/** `inkArtSrc('daeun')` 의 확장자다(`.webp` 또는 `.png`). 일곱 단계가 모두 이 확장자를 써야 한다. */
export function inkExt(): string {
  return /\.[A-Za-z0-9]+$/.exec(inkArtSrc("daeun"))?.[0] ?? "";
}

/** 단계 `g` 의 수묵화 기대 경로다. */
export function inkPathOf(g: Grade): string {
  return `/omikuji/ink/${INK_FILE[g]}${inkExt()}`;
}

/** 흉 단계 문구 번호의 공유 미리보기 그림 기대 경로다. */
export function previewPathOf(g: string, no: number): string {
  return `/omikuji/og/v1/${g}-${no}.png`;
}

/** 지시 값(`noindex, nofollow` 꼴)을 `,` 로 나눠 앞뒤 공백을 떼고 소문자로 만든 집합이다. */
export function tokensOf(content: string | null | undefined): Set<string> {
  return new Set((content ?? "").split(",").map((part) => part.trim().toLowerCase()).filter((part) => part !== ""));
}

/**
 * 흉 풀이 끝맺음 판정이다. 구현의 `lastWordOf` 와 따로 짰다.
 * 풀이를 다듬고 `.`·`!`·`?`·`…` 뒤 공백으로 문장을 나눠 비지 않은 마지막 문장을 잡은 뒤
 * 끝의 문장부호·따옴표·닫는 괄호·공백을 떼고 공백으로 나눈 마지막 토큰을 낸다.
 */
export function endWordOf(reading: string): string {
  const sentences = reading
    .trim()
    .split(/(?<=[.!?…])\s+/)
    .filter((sentence) => sentence.trim() !== "");
  const last = (sentences.at(-1) ?? "").replace(/[.!?…"'“”‘’」』)\s]+$/u, "");
  return last.split(/\s+/).at(-1) ?? "";
}

export interface ImageSize {
  format: "webp" | "png";
  width: number;
  height: number;
  /** webp 는 `VP8X` 알파 비트나 `VP8L` 알파 힌트, png 는 색 형식(4·6)이나 `tRNS` 덩어리가 있으면 참이다. */
  alpha: boolean;
}

function ascii(bytes: Uint8Array, start: number, length: number): string {
  return String.fromCharCode(...bytes.subarray(start, start + length));
}

function readUint24LE(bytes: Uint8Array, at: number): number {
  return (bytes[at] ?? 0) | ((bytes[at + 1] ?? 0) << 8) | ((bytes[at + 2] ?? 0) << 16);
}

function readUint32BE(bytes: Uint8Array, at: number): number {
  return (((bytes[at] ?? 0) << 24) >>> 0) + ((bytes[at + 1] ?? 0) << 16) + ((bytes[at + 2] ?? 0) << 8) + (bytes[at + 3] ?? 0);
}

function webpSize(bytes: Uint8Array): ImageSize | null {
  const chunk = ascii(bytes, 12, 4);
  if (chunk === "VP8X") {
    return { format: "webp", width: readUint24LE(bytes, 24) + 1, height: readUint24LE(bytes, 27) + 1, alpha: ((bytes[20] ?? 0) & 0x10) !== 0 };
  }
  if (chunk === "VP8L") {
    if (bytes[20] !== 0x2f) return null;
    const bits = ((bytes[21] ?? 0) | ((bytes[22] ?? 0) << 8) | ((bytes[23] ?? 0) << 16) | ((bytes[24] ?? 0) << 24)) >>> 0;
    return { format: "webp", width: (bits & 0x3fff) + 1, height: ((bits >>> 14) & 0x3fff) + 1, alpha: ((bits >>> 28) & 1) === 1 };
  }
  if (chunk === "VP8 ") {
    if (bytes[23] !== 0x9d || bytes[24] !== 0x01 || bytes[25] !== 0x2a) return null;
    const width = ((bytes[26] ?? 0) | ((bytes[27] ?? 0) << 8)) & 0x3fff;
    const height = ((bytes[28] ?? 0) | ((bytes[29] ?? 0) << 8)) & 0x3fff;
    return { format: "webp", width, height, alpha: false };
  }
  return null;
}

const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

/** 앞 8바이트가 PNG 서명인가. */
export function isPng(bytes: Uint8Array): boolean {
  return PNG_SIGNATURE.every((value, index) => bytes[index] === value);
}

function pngSize(bytes: Uint8Array): ImageSize | null {
  if (ascii(bytes, 12, 4) !== "IHDR") return null;
  const colorType = bytes[25] ?? 0;
  let alpha = colorType === 4 || colorType === 6;
  for (let at = 8; at + 8 <= bytes.length; ) {
    const length = readUint32BE(bytes, at);
    const type = ascii(bytes, at + 4, 4);
    if (type === "tRNS") alpha = true;
    if (type === "IDAT" || type === "IEND") break;
    at += 12 + length;
  }
  return { format: "png", width: readUint32BE(bytes, 16), height: readUint32BE(bytes, 20), alpha };
}

/** webp(`RIFF`…`WEBP`)와 png(`IHDR`)의 가로세로와 알파 여부를 읽는다. 두 형식 밖이면 null 이다. */
export function imageSize(bytes: Uint8Array): ImageSize | null {
  if (bytes.length >= 30 && ascii(bytes, 0, 4) === "RIFF" && ascii(bytes, 8, 4) === "WEBP") return webpSize(bytes);
  if (bytes.length >= 26 && isPng(bytes)) return pngSize(bytes);
  return null;
}
