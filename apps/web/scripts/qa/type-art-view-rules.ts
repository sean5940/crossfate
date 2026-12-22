/**
 * 유형 그림 화면 실측의 판정 규칙이다(TASK-2 V5). 부수 효과가 없다.
 * 브라우저를 다루는 `type-art-view-check.ts` 가 잰 값을 이 함수들에 넣어 통과 여부를 정한다.
 *
 * 운영자가 Node 로 직접 읽는 파일이라 상대 경로 import 에 `.ts` 를 붙인다. 불러오는 `kr-tokens.ts` 는 import 가 없다.
 */

import { KR_TOKENS } from "../../lib/design/kr-tokens.ts";
import type { Box } from "./first-view-check.ts";

/** 띠 폭(px)이다. `TYPE_ART_BAND_PX`(`lib/design/type-art.ts`)와 같아야 하고 시험이 둘을 견준다. 그 파일은 워크스페이스 패키지를 불러와 Node 가 직접 읽지 못한다. */
export const EXPECTED_BAND_PX = 4;

/** 그림이 오기 전과 뒤의 상자를 같다고 볼 오차(px)다. 글자 폭 같은 소수 좌표가 반올림으로 흔들리는 것을 받아 준다. */
export const BOX_TOLERANCE_PX = 0.5;

type Rgb = readonly [number, number, number];

function hexToRgb(hex: string): Rgb {
  const value = Number.parseInt(hex.slice(1), 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

/** 기대하는 띠·바탕 색이다. 실측 브라우저는 밝은 판으로 열리므로 `--color-lilac` 의 밝은 판 물감을 쓴다. 시험이 전역 CSS 와 견준다. */
export const LILAC_RGB: Rgb = hexToRgb(KR_TOKENS.light["kr-yeonjjok"]);

/** 두 상자의 x·y·너비·높이가 모두 오차 안이면 같다. 한쪽이라도 상자가 없으면(그려지지 않음) 같지 않다. */
export function boxesMatch(before: Box | null, after: Box | null): boolean {
  if (before === null || after === null) return false;
  return (["x", "y", "width", "height"] as const).every((key) => Math.abs(before[key] - after[key]) <= BOX_TOLERANCE_PX);
}

/** 그림 상자가 `width`·`height` 속성 값과 같은가. 상자나 속성이 없으면 같지 않다. */
export function sizeMatchesAttributes(box: Box | null, width: number | null, height: number | null): boolean {
  if (box === null || width === null || height === null) return false;
  return Math.abs(box.width - width) <= BOX_TOLERANCE_PX && Math.abs(box.height - height) <= BOX_TOLERANCE_PX;
}

/** 가로로 넘치지 않으면 통과다. `scrollWidth` 가 `innerWidth` 와 같으면 안이고 1 크면 넘친 것이다. */
export function overflowPassed(scrollWidth: number, innerWidth: number): boolean {
  return scrollWidth <= innerWidth;
}

/** 그림 주소 응답이 200 이고 `Content-Type` 이 `image/webp` 일 때만 통과다. 헤더가 없으면 통과가 아니다. */
export function imageResponsePassed(response: { status: number; contentType: string | null }): boolean {
  return response.status === 200 && response.contentType === "image/webp";
}

/** 계산된 색 글자(`rgb(…)`·`rgba(…)`)를 읽는다. 알파가 1 이 아니거나 읽을 수 없으면 null 이다. */
function parseOpaqueRgb(text: string): Rgb | null {
  const match = /^rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)(?:[,\s/]+1(?:\.0+)?)?\s*\)$/.exec(text.trim());
  if (match === null) return null;
  return [Number(match[1]), Number(match[2]), Number(match[3])];
}

/** 괄호 밖에서만 구분자로 자른다. `rgb(1, 2, 3)` 안의 쉼표와 공백은 자르지 않는다. 빈 조각은 버린다. */
function splitOutsideParens(text: string, separator: RegExp): string[] {
  const parts: string[] = [];
  let depth = 0;
  let current = "";
  for (const char of text) {
    if (char === "(") depth += 1;
    if (char === ")") depth -= 1;
    if (depth === 0 && separator.test(char)) {
      if (current.trim() !== "") parts.push(current.trim());
      current = "";
      continue;
    }
    current += char;
  }
  if (current.trim() !== "") parts.push(current.trim());
  return parts;
}

/** 그림자 한 겹이 lilac 색에 번짐 0 이고 퍼짐이 띠 폭인 바깥 고리인가. */
function isBandLayer(layer: string, bandPx: number): boolean {
  const tokens = splitOutsideParens(layer, /\s/);
  if (tokens.includes("inset")) return false;
  const lengths: number[] = [];
  let color: string | undefined;
  for (const token of tokens) {
    if (/^-?\d+(\.\d+)?(px)?$/.test(token)) lengths.push(Number.parseFloat(token));
    else color = token;
  }
  const rgb = color === undefined ? null : parseOpaqueRgb(color);
  if (rgb === null || rgb.some((channel, index) => channel !== LILAC_RGB[index])) return false;
  return lengths.join(",") === `0,0,0,${bandPx}`;
}

export interface BandStyle {
  /** `getComputedStyle(img).backgroundColor` 다. */
  backgroundColor: string;
  /** `getComputedStyle(img).boxShadow` 다. 고리가 아닌 그림자 겹이 앞뒤에 섞여 나온다. */
  boxShadow: string;
}

/**
 * 그림의 바탕과 띠가 기대와 어긋난 항목 이름이다. 빈 배열이면 통과다.
 * 바탕은 lilac 이어야 하고 그림자 겹 가운데 하나가 lilac 4px 바깥 고리여야 한다.
 * 고리 유틸리티가 색이 아니라 폭으로 풀리면 고리가 글자색으로 그려져 `box-shadow` 항목이 어긋난다.
 */
export function bandStyleMismatches(style: BandStyle, bandPx: number = EXPECTED_BAND_PX): string[] {
  const mismatches: string[] = [];
  const background = parseOpaqueRgb(style.backgroundColor);
  if (background === null || background.some((channel, index) => channel !== LILAC_RGB[index])) mismatches.push("background-color");
  if (!splitOutsideParens(style.boxShadow, /,/).some((layer) => isBandLayer(layer, bandPx))) mismatches.push("box-shadow");
  return mismatches;
}
