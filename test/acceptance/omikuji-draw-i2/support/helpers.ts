/**
 * omikuji-draw-i2 인수 시험(node·jsdom 두 환경)이 함께 쓰는 순수 도우미다.
 * 시험 대상 심볼은 부르기만 하고 상수를 견주지 않는다. 기대값은 `constants.ts` 의 독립 상수에서 온다.
 * 불러올 때 시험 파일이 `server-only` 를 빈 모듈로 바꿔 두어야 한다(`modules.ts` 머리 설명).
 */

import { omikujiPageDeps, type OmikujiTestWorld } from "@/test-support/omikuji";
import { OMIKUJI_BURNS_ENDPOINT } from "@/server/omikuji/burn";
import type { DrawRecord } from "@/server/omikuji/draw-store";
import { OMIKUJI_DRAWS_ENDPOINT } from "@/server/omikuji/handle-draw";
import type { OmikujiPageDeps } from "@/server/omikuji/result-view";

import { PROD_ORIGIN, SHARE_PATH_RE, TOKEN_A, TOKEN_B, TOKEN_COOKIE } from "./constants";

export { rk } from "./constants";

export type AdMode = "pay" | "ad" | "unset";

/** 공백 문자 연속을 공백 하나로 접고 앞뒤 공백을 뗀다. 화면 글은 모두 이 값으로 견준다. */
export function norm(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

/** 퍼센트 인코딩을 풀고 끝 슬래시 하나를 뗀다. 뿌리 경로는 그대로 둔다. */
export function pathOf(href: string): string {
  const path = decodeURI(new URL(href, PROD_ORIGIN).pathname);
  return path.length > 1 && path.endsWith("/") ? path.slice(0, -1) : path;
}

/** 주소의 경로가 공유 주소 꼴이면 그 12자 공유 ID 다. 아니면 null 이다. */
export function shareIdOf(url: string): string | null {
  return SHARE_PATH_RE.exec(new URL(url, PROD_ORIGIN).pathname)?.[1] ?? null;
}

/** 화면·응답·이벤트에 나오면 안 되는 값이다: 토큰 둘, 뽑기 ID, 요청 키, 생년월일. */
export function leaks(record: Pick<DrawRecord, "drawId" | "requestKey">): string[] {
  return [TOKEN_A, TOKEN_B, record.drawId, record.requestKey, "1990-01-01"];
}

/** `s` 에서 첫 `.`·`?`·`!` 까지(포함)를 자른 값이다. 마침표가 없으면 `s` 전체다. */
export function firstSentence(s: string): string {
  const end = s.search(/[.?!]/);
  return end === -1 ? s : s.slice(0, end + 1);
}

const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

/** PNG 머리(IHDR)에서 너비와 높이를 읽는다. PNG 가 아니거나 머리가 모자라면 null 이다. */
export function pngSize(bytes: Uint8Array): { width: number; height: number } | null {
  if (bytes.length < 24) return null;
  if (!PNG_SIGNATURE.every((value, index) => bytes[index] === value)) return null;
  if (String.fromCharCode(bytes[12] ?? 0, bytes[13] ?? 0, bytes[14] ?? 0, bytes[15] ?? 0) !== "IHDR") return null;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  return { width: view.getUint32(16), height: view.getUint32(20) };
}

/** 페이지 deps 다. `token` 은 쿠키 토큰이고 공유 페이지에는 null 을 준다. `mode` 는 광고 모드(`'ad'` 켜짐)다. */
export function pd(world: OmikujiTestWorld, token: string | null, mode: AdMode = "pay"): Partial<OmikujiPageDeps> {
  return { ...omikujiPageDeps(world, { token, mode }), siteOrigin: PROD_ORIGIN };
}

/** 발급 요청(`POST /api/omikuji/draws`)이다. `cookie` 는 `Cookie` 머리 값 전체이고 없으면 머리를 달지 않는다. */
export function drawReq(input: { requestKey: string; cookie?: string }): Request {
  const headers: Record<string, string> = { "content-type": "application/json" };
  if (input.cookie !== undefined) headers.cookie = input.cookie;
  return new Request(PROD_ORIGIN + OMIKUJI_DRAWS_ENDPOINT, {
    method: "POST",
    headers,
    body: JSON.stringify({ requestKey: input.requestKey }),
  });
}

/** 불태우기 요청(`POST /api/omikuji/burns`)이다. `cookie` 는 `Cookie` 머리 값 전체이고 없으면 머리를 달지 않는다. */
export function burnReq(input: { kstDay: string; drawIndex: number; cookie?: string }): Request {
  const headers: Record<string, string> = { "content-type": "application/json" };
  if (input.cookie !== undefined) headers.cookie = input.cookie;
  return new Request(PROD_ORIGIN + OMIKUJI_BURNS_ENDPOINT, {
    method: "POST",
    headers,
    body: JSON.stringify({ kstDay: input.kstDay, drawIndex: input.drawIndex }),
  });
}

/** 토큰 하나를 `Cookie` 머리 값으로 만든다. */
export function cookieOf(token: string): string {
  return `${TOKEN_COOKIE}=${token}`;
}
