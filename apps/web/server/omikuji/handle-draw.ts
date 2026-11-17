/**
 * 뽑기 요청 처리다 (ADR-0035 2.4·6절).
 *
 * 함수 셋은 TASK-1 이 채운다. 지금은 타입이 허용하는 중립값을 돌려주고 던지지 않는다.
 */

import type { DateKey } from "@/server/fortune-calendar/kst-period";
import type { Clock } from "@/server/time";

import type { DrawStore } from "./draw-store";
import type { OmikujiDrawIndex, OmikujiVisit } from "./grades";
import type { RandomSource } from "./random";

export const OMIKUJI_DRAWS_ENDPOINT = "/api/omikuji/draws";

export const REQUEST_KEY_PATTERN = /^[A-Za-z0-9-]{16,64}$/;

export type DrawErrorCode = "invalid_input" | "unsupported_media_type" | "store_failed";

export type DrawResponse =
  | {
      status: "issued";
      kstDay: DateKey;
      drawIndex: OmikujiDrawIndex;
      remaining: number;
      resultPath: string;
      replay: boolean;
      visit: OmikujiVisit;
    }
  | { status: "exhausted"; kstDay: DateKey; remaining: 0; lastResultPath: string }
  | { status: "error"; code: DrawErrorCode };

/** newId 기본은 crypto.randomUUID, newToken 기본은 newDrawToken 이다. */
export interface DrawDeps {
  store: DrawStore;
  clock: Clock;
  random: RandomSource;
  newId(): string;
  newToken(): string;
}

/** requestKey 밖의 칸은 버린다. */
export function parseDrawRequest(body: unknown): { requestKey: string } | null {
  void body;
  return null;
}

/** 415 응답은 setCookie 가 null 이다. */
export async function handleDrawRequest(
  request: Request,
  deps?: Partial<DrawDeps>,
): Promise<{ body: DrawResponse; status: 200 | 400 | 409 | 415 | 500; setCookie: string | null }> {
  void request;
  void deps;
  return { body: { status: "error", code: "store_failed" }, status: 500, setCookie: null };
}

/** JSON 본문에 Cache-Control no-store 와 Set-Cookie 를 단다. */
export function drawResponse(result: Awaited<ReturnType<typeof handleDrawRequest>>): Response {
  return new Response(null, { status: result.status });
}
