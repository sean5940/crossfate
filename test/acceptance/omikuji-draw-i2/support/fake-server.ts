/**
 * widget TC 의 가짜 서버다 (테스트 계획 1절 「가짜 서버」).
 *
 * `globalThis.fetch` 를 바꿔 받은 요청을 `PROD_ORIGIN` 기준 `Request` 로 만들고 쿠키 단지(`jar`)의 `omikuji_token` 을 `cookie` 머리로 붙여
 * 경로에 따라 처리기를 부른 뒤 응답으로 돌려준다.
 *
 * - `POST /api/omikuji/draws`: `handleDrawRequest(request, { store, clock, random })` 와 `drawResponse`. 응답의 `setCookie` 로 단지를 고친다.
 * - `POST /api/omikuji/burns`: `handleBurnRequest`. `GET /api/omikuji/burns/<requestId>`: `handleBurnStatus`.
 *   deps 는 `{ draws: world.store, burns: world.burns, clock: world.clock, config: monetizationConfig(adModeEnv(mode)) }` 다.
 * - 그 밖의 경로는 404 응답이다.
 *
 * 부른 요청마다 `{ method, path, bodyText }` 를 `requests` 에 쌓는다. `path` 는 쿼리를 뺀 경로다.
 *
 * 인자의 `mode` 는 광고 모드(`'pay'`·`'ad'`·`'unset'`, 기본 `'pay'`)다. 네트워크 상태는 `server.net` 으로 바꾼다.
 * - `normal`: 처리기를 부르고 바로 응답한다.
 * - `hold`: 처리기를 부르되 응답은 시험이 `release()` 를 부를 때까지 보류한다. 단지도 응답을 풀 때 고친다.
 * - `offline`: 처리기를 부르지 않고 `TypeError('Failed to fetch')` 로 reject 한다. 요청은 `requests` 에 남는다.
 *
 * 「서버가 확인한다」 는 시험이 `confirmBurn(world, requestId, n)`(`world.ts`)을 부르는 것이다.
 * 되돌리는 것은 반환값의 `restore` 나 `resetFakeServers` 다. 시험은 `afterEach` 에서 `resetFakeServers()` 를 부른다.
 */

import { adModeEnv } from "@/test-support/ad-unlock";
import type { OmikujiTestWorld } from "@/test-support/omikuji";
import { monetizationConfig } from "@/server/ad-unlock/mode";
import { handleBurnRequest, handleBurnStatus, OMIKUJI_BURNS_ENDPOINT } from "@/server/omikuji/burn";
import { drawResponse, handleDrawRequest, OMIKUJI_DRAWS_ENDPOINT } from "@/server/omikuji/handle-draw";
import type { RandomSource } from "@/server/omikuji/random";

import { PROD_ORIGIN, TOKEN_COOKIE } from "./constants";
import type { AdMode } from "./helpers";

export type NetState = "normal" | "hold" | "offline";

export interface RecordedRequest {
  method: string;
  path: string;
  bodyText: string;
}

export interface FakeServer {
  /** 받은 순서대로 쌓은 요청이다. `offline` 으로 끊긴 요청도 들어 있다. */
  requests: RecordedRequest[];
  /** 쿠키 단지다. 이름 → 값. 발급 응답의 `Set-Cookie` 첫 조각으로 고친다. */
  jar: Map<string, string>;
  net: NetState;
  /** 단지의 뽑기 토큰이다. 없으면 null 이다. */
  token(): string | null;
  /** `hold` 로 보류한 응답 수다. */
  pending(): number;
  /** 보류한 응답을 모두 푼다. 푼 수를 돌려준다. */
  release(): number;
  restore(): void;
}

export interface FakeServerInput {
  world: OmikujiTestWorld;
  /** 안 주면 처리기의 기본 난수다. */
  random?: RandomSource;
  mode?: AdMode;
  /** 이미 브라우저에 있는 뽑기 토큰이다. 안 주면 단지가 빈 채로 시작한다. */
  token?: string;
}

const activeServers: FakeServer[] = [];

/** 놓인 가짜 서버를 모두 걷는다. */
export function resetFakeServers(): void {
  for (const server of activeServers.slice().reverse()) server.restore();
  activeServers.length = 0;
}

/** `Set-Cookie` 글의 첫 조각 `name=value` 를 나눈다. */
function firstPiece(setCookie: string): { name: string; value: string } | null {
  const first = setCookie.split(";")[0]?.trim() ?? "";
  const eq = first.indexOf("=");
  return eq <= 0 ? null : { name: first.slice(0, eq), value: first.slice(eq + 1) };
}

async function readBodyText(input: RequestInfo | URL, init: RequestInit | undefined): Promise<string> {
  const body = init?.body;
  if (typeof body === "string") return body;
  if (body !== undefined && body !== null) return String(body);
  if (typeof Request !== "undefined" && input instanceof Request) return input.clone().text();
  return "";
}

function jsonResponse(body: unknown, status: number): Response {
  return new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });
}

export function fakeServer(input: FakeServerInput): FakeServer {
  const { world, random, mode = "pay" } = input;
  const host = globalThis as { fetch?: typeof fetch };
  const originalFetch = host.fetch;
  const held: Array<() => void> = [];
  const jar = new Map<string, string>();
  if (input.token !== undefined) jar.set(TOKEN_COOKIE, input.token);

  const server: FakeServer = {
    requests: [],
    jar,
    net: "normal",
    token: () => jar.get(TOKEN_COOKIE) ?? null,
    pending: () => held.length,
    release: () => {
      const waiting = held.splice(0);
      for (const resolve of waiting) resolve();
      return waiting.length;
    },
    restore: () => {
      if (originalFetch === undefined) delete host.fetch;
      else host.fetch = originalFetch;
      held.length = 0;
      const at = activeServers.indexOf(server);
      if (at >= 0) activeServers.splice(at, 1);
    },
  };

  host.fetch = (async (target: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const isRequest = typeof Request !== "undefined" && target instanceof Request;
    const url = new URL(isRequest ? target.url : String(target), PROD_ORIGIN);
    const method = (init?.method ?? (isRequest ? target.method : "GET")).toUpperCase();
    const bodyText = await readBodyText(target, init);
    server.requests.push({ method, path: url.pathname, bodyText });

    if (server.net === "offline") throw new TypeError("Failed to fetch");
    const net = server.net;

    const headers = new Headers(isRequest ? target.headers : undefined);
    new Headers(init?.headers).forEach((value, name) => headers.set(name, value));
    const cookie = [...jar].map(([name, value]) => `${name}=${value}`).join("; ");
    if (cookie !== "") headers.set("cookie", cookie);
    const request = new Request(url.toString(), { method, headers, body: method === "GET" || method === "HEAD" ? undefined : bodyText });
    const burnDeps = { draws: world.store, burns: world.burns, clock: world.clock, config: monetizationConfig(adModeEnv(mode)) };

    let response: Response;
    let setCookie: string | null = null;
    if (method === "POST" && url.pathname === OMIKUJI_DRAWS_ENDPOINT) {
      const result = await handleDrawRequest(request, random === undefined ? { store: world.store, clock: world.clock } : { store: world.store, clock: world.clock, random });
      response = drawResponse(result);
      setCookie = result.setCookie;
    } else if (method === "POST" && url.pathname === OMIKUJI_BURNS_ENDPOINT) {
      const handled = await handleBurnRequest(request, burnDeps);
      response = jsonResponse(handled.body, handled.status);
    } else if (method === "GET" && url.pathname.startsWith(`${OMIKUJI_BURNS_ENDPOINT}/`)) {
      const handled = await handleBurnStatus(request, decodeURIComponent(url.pathname.slice(OMIKUJI_BURNS_ENDPOINT.length + 1)), burnDeps);
      response = jsonResponse(handled.body, handled.status);
    } else {
      response = jsonResponse({ status: "error", code: "not_found" }, 404);
    }

    if (net === "hold") await new Promise<void>((resolve) => held.push(resolve));
    const piece = setCookie === null ? null : firstPiece(setCookie);
    if (piece !== null) jar.set(piece.name, piece.value);
    return response;
  }) as typeof fetch;

  activeServers.push(server);
  return server;
}
