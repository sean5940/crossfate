/**
 * omikuji-draw-i3 인수 시험(node·jsdom 두 환경)이 함께 쓰는 순수 도우미다.
 * 시험 대상 심볼은 부르기만 하고 상수를 견주지 않는다. 기대값은 `constants.ts` 의 독립 상수에서 온다.
 * 불러올 때 시험 파일이 `server-only` 를 빈 모듈로 바꿔 두어야 한다(`modules.ts` 머리 설명).
 *
 * 스텁이 던지거나 null 을 내는 호출은 `settle`·`expectOk`·`outcomeOf` 로 감싸 값으로 받는다.
 * 그래야 시험이 `TypeError` 가 아니라 단언 실패로 멈춘다.
 */

import { expect } from "vitest";

import { omikujiPageDeps, type OmikujiTestWorld } from "@/test-support/omikuji";
import type { DrawRecord } from "@/server/omikuji/draw-store";
import { OMIKUJI_DRAWS_ENDPOINT } from "@/server/omikuji/handle-draw";
import { drawOutcome } from "@/server/omikuji/random";
import { createSeededRandom } from "@/test-support/seeded-random";
import type { OmikujiPageDeps } from "@/server/omikuji/result-view";

import { BIRTH_TEXT, PROD_ORIGIN, SHARE_PATH_RE, TOKEN_A, TOKEN_B, TOKEN_COOKIE, WISH_TEXT } from "./constants";

export { rk } from "./constants";

/** 공백 문자 연속을 공백 하나로 접고 앞뒤 공백을 뗀다. 화면 글은 모두 이 값으로 견준다. */
export function norm(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

/** 공백 문자를 모두 지운다. 줄바꿈 위치가 다른 글을 견줄 때 쓴다. */
export function squash(text: string): string {
  return text.replace(/\s+/g, "");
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

/** 화면·응답·이벤트에 나오면 안 되는 값이다: 토큰 둘, 뽑기 ID, 요청 키, 생년월일 둘, 소원 글. */
export function leaks(record: Pick<DrawRecord, "drawId" | "requestKey">): string[] {
  return [TOKEN_A, TOKEN_B, record.drawId, record.requestKey, "1990-01-01", BIRTH_TEXT, WISH_TEXT];
}

/** `s` 에서 첫 `.`·`?`·`!` 까지(포함)를 자른 값이다. 마침표가 없으면 `s` 전체다. */
export function firstSentence(s: string): string {
  const end = s.search(/[.?!]/);
  return end === -1 ? s : s.slice(0, end + 1);
}

/** 페이지 deps 다. `token` 은 쿠키 토큰이고 공유 페이지에는 null 을 준다. */
export function pd(world: OmikujiTestWorld, token: string | null): Partial<OmikujiPageDeps> {
  return omikujiPageDeps(world, { token, siteOrigin: PROD_ORIGIN });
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

/** 토큰 하나를 `Cookie` 머리 값으로 만든다. */
export function cookieOf(token: string): string {
  return `${TOKEN_COOKIE}=${token}`;
}

export type Settled<T> = { ok: true; value: T } | { ok: false; error: unknown };

/** 던질 수 있는 호출을 값으로 받는다. 던지면 `ok: false` 와 던진 값을 낸다. */
export async function settle<T>(run: () => Promise<T> | T): Promise<Settled<T>> {
  try {
    return { ok: true, value: await run() };
  } catch (error) {
    return { ok: false, error };
  }
}

export function describeError(error: unknown): string {
  return error instanceof Error ? `${error.name}: ${error.message}` : String(error);
}

/** 호출이 던지지 않는다고 단언하고 값을 낸다. 던졌으면 단언 실패로 멈춘다(오류 종류가 TypeError 로 새지 않게 하려는 것이다). */
export async function expectOk<T>(run: () => Promise<T> | T, label: string): Promise<T> {
  const settled = await settle(run);
  expect(settled.ok, `${label} 이 던지지 않는다: ${settled.ok ? "" : describeError(settled.error)}`).toBe(true);
  return (settled.ok ? settled.value : undefined) as T;
}

export type Outcome<T> =
  | { kind: "value"; value: T }
  | { kind: "not_found"; error: unknown }
  | { kind: "redirect"; to: string; error: unknown }
  | { kind: "error"; error: unknown };

function digestOf(error: unknown): string {
  if (typeof error !== "object" || error === null) return "";
  const digest = (error as { digest?: unknown }).digest;
  return typeof digest === "string" ? digest : "";
}

/**
 * 진입점 호출 결과를 종류별로 나눈다. 값이 나오면 `value`, Next 의 찾을 수 없음 오류(`digest` 가 `NEXT_HTTP_ERROR_FALLBACK;404`)면
 * `not_found`, 이동 오류(`digest` 가 `NEXT_REDIRECT` 로 시작)면 `redirect` 와 목적지, 그 밖에 던지면 `error` 다.
 */
export async function outcomeOf<T>(run: () => Promise<T> | T): Promise<Outcome<T>> {
  try {
    return { kind: "value", value: await run() };
  } catch (error) {
    const digest = digestOf(error);
    if (digest === "NEXT_HTTP_ERROR_FALLBACK;404") return { kind: "not_found", error };
    if (digest.startsWith("NEXT_REDIRECT")) return { kind: "redirect", to: digest.split(";")[2] ?? "", error };
    return { kind: "error", error };
  }
}

/** `DAY0` 같은 날짜 글에서 k 일 뒤의 `YYYY-MM-DD` 를 낸다. */
export function dayPlus(day: string, k: number): string {
  const [y, m, d] = day.split("-").map(Number) as [number, number, number];
  return new Date(Date.UTC(y, m - 1, d + k)).toISOString().slice(0, 10);
}

/** KST 날짜 `day` 의 hour 시를 UTC `Z` ISO 로 바꾼다. */
export function kstTime(day: string, hour: number): string {
  const [y, m, d] = day.split("-").map(Number) as [number, number, number];
  return new Date(Date.UTC(y, m - 1, d, hour - 9)).toISOString();
}

/** 같은 난수로 `drawOutcome` 을 두 번 불렀을 때 두 결과가 다른 첫 시드다. 1000 안에 없으면 `found` 가 거짓이고 시드는 1 이다. */
export function findSeed(): { seed: number; found: boolean } {
  for (let seed = 1; seed <= 1000; seed += 1) {
    const random = createSeededRandom(seed);
    const first = drawOutcome(random);
    const second = drawOutcome(random);
    if (first.grade !== second.grade || first.verseNo !== second.verseNo) return { seed, found: true };
  }
  return { seed: 1, found: false };
}

/** `data-ux-key` 가 `key` 인 요소 전부다. 없으면 빈 배열이다. */
export function allByKey(root: ParentNode, key: string): Element[] {
  return [...root.querySelectorAll(`[data-ux-key="${key}"]`)];
}

/** 요소 글을 `norm` 으로 접은 값이다. 요소가 없으면 빈 글이다. */
export function textOf(el: Element | null | undefined): string {
  return norm(el?.textContent ?? "");
}

/** 키보드로 닿을 수 있는 요소인가: 탭 순서에 들고 막히지 않았다. */
export function tabbable(el: Element): boolean {
  const control = el as HTMLElement & { disabled?: boolean };
  return control.tabIndex >= 0 && control.disabled !== true;
}
