/**
 * 광고 열기 요청 API 를 받는 가짜 서버다 (테스트 계획 1절 「가짜 서버」).
 *
 * `globalThis.fetch` 를 바꿔 `/api/ad-unlock/` 아래 요청을 `PROD_ORIGIN` 기준 `Request` 로 만들고,
 * 쿠키 단지의 `ad_unlock_token` 을 `cookie` 머리로 붙여 `handleAdRequest`·`handleAdRequestStatus` 를 부른다.
 * deps 는 저장소(`createMemoryAdUnlockStore()`)·시계·광고 모드 설정·늘 참인 접근 판정·늘 있는 결과·빈 구매 저장소다.
 * 부른 요청마다 `{ method, path }` 를 `requests` 에 쌓는다. 그 밖의 주소는 원래 `fetch` 로 넘긴다(GA4 요청 세기 대역이 받는다).
 *
 * - `normal`: 처리기를 부르고 응답한다.
 * - `offline`: 처리기를 부르지 않고 `TypeError('Failed to fetch')` 로 reject 한다. 요청은 `requests` 에 남는다.
 *
 * 「서버가 확인한다」 는 시험이 `confirm(requestId, n)` 으로 저장소의 `grant` 를 부르는 것이다(서명 확인은 node 루트 TC 가 본다).
 * 되돌리는 것은 반환값의 `restore` 나 `resetFakeServers` 다.
 */

import { handleAdRequest, handleAdRequestStatus, jsonNoStore } from "@/server/ad-unlock/handlers";
import { monetizationConfig } from "@/server/ad-unlock/mode";
import type { AdUnlockStore, GrantResult } from "@/server/ad-unlock/store";
import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";
import type { Clock } from "@/server/time";
import { adModeEnv } from "@/test-support/ad-unlock";

import { AD_COOKIE_NAME, AD_REQUESTS_PATH, PROD_ORIGIN } from "./constants";

export type AdServerMode = "normal" | "offline";

export interface RecordedAdRequest {
  method: string;
  path: string;
}

export interface FakeAdServerOptions {
  store: AdUnlockStore;
  /** 안 주면 늘 지금 시각(`new Date()`)을 내는 시계다. 가짜 타이머의 `Date` 를 따라간다. */
  clock?: Clock;
  /** 이미 브라우저에 있는 광고 열기 토큰이다. 안 주면 단지가 빈 채로 시작한다. */
  token?: string;
}

export interface FakeAdServer {
  requests: RecordedAdRequest[];
  jar: Map<string, string>;
  mode: AdServerMode;
  token(): string | null;
  /** `POST /api/ad-unlock/requests` 수다. */
  posts(): number;
  /** `GET /api/ad-unlock/requests/<id>` 수다. */
  statusChecks(): number;
  /** 저장소의 `grant` 를 `transactionId: 'tx-' + n`, `grantId: 'g-' + n` 으로 부른다. */
  confirm(requestId: string, n: number): Promise<GrantResult>;
  restore(): void;
}

const activeServers: FakeAdServer[] = [];

/** 놓인 가짜 서버를 모두 걷는다. TC 가 `afterEach` 에서 부른다. */
export function resetFakeServers(): void {
  for (const server of activeServers.slice().reverse()) server.restore();
  activeServers.length = 0;
}

function firstPiece(setCookie: string): { name: string; value: string } | null {
  const first = setCookie.split(";")[0]?.trim() ?? "";
  const eq = first.indexOf("=");
  return eq <= 0 ? null : { name: first.slice(0, eq), value: first.slice(eq + 1) };
}

async function readBodyText(input: RequestInfo | URL, init: RequestInit | undefined): Promise<string> {
  const body = init?.body;
  if (typeof body === "string") return body;
  if (body !== undefined && body !== null) return String(body);
  if (input instanceof Request) return input.clone().text();
  return "";
}

export function fakeAdServer(options: FakeAdServerOptions): FakeAdServer {
  const host = globalThis as { fetch?: typeof fetch };
  const originalFetch = host.fetch;
  const jar = new Map<string, string>();
  if (options.token !== undefined) jar.set(AD_COOKIE_NAME, options.token);
  const clock: Clock = options.clock ?? { now: () => new Date() };
  const deps = {
    store: options.store,
    clock,
    config: monetizationConfig(adModeEnv("ad")),
    access: { canView: async () => true },
    subjectExists: async () => true,
    purchases: createMemoryPurchaseStore([]),
  };

  const server: FakeAdServer = {
    requests: [],
    jar,
    mode: "normal",
    token: () => jar.get(AD_COOKIE_NAME) ?? null,
    posts: () => server.requests.filter((r) => r.method === "POST" && r.path === AD_REQUESTS_PATH).length,
    statusChecks: () => server.requests.filter((r) => r.method === "GET" && r.path.startsWith(`${AD_REQUESTS_PATH}/`)).length,
    confirm: (requestId, n) => options.store.grant({ requestId, transactionId: `tx-${n}`, grantId: `g-${n}`, now: clock.now() }),
    restore: () => {
      if (originalFetch === undefined) delete host.fetch;
      else host.fetch = originalFetch;
      const at = activeServers.indexOf(server);
      if (at >= 0) activeServers.splice(at, 1);
    },
  };

  host.fetch = (async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const isRequest = input instanceof Request;
    const url = new URL(isRequest ? input.url : String(input), PROD_ORIGIN);
    if (!url.pathname.startsWith("/api/ad-unlock/")) {
      if (originalFetch === undefined) throw new TypeError("Failed to fetch");
      return originalFetch(input, init);
    }

    const method = (init?.method ?? (isRequest ? input.method : "GET")).toUpperCase();
    server.requests.push({ method, path: url.pathname });
    if (server.mode === "offline") throw new TypeError("Failed to fetch");

    const bodyText = await readBodyText(input, init);
    const headers = new Headers(isRequest ? input.headers : undefined);
    new Headers(init?.headers).forEach((value, name) => headers.set(name, value));
    const cookie = [...jar].map(([name, value]) => `${name}=${value}`).join("; ");
    if (cookie !== "") headers.set("cookie", cookie);
    const target = new URL(url.pathname + url.search, PROD_ORIGIN).toString();
    const request = new Request(target, { method, headers, body: method === "GET" || method === "HEAD" ? undefined : bodyText });

    if (method === "POST" && url.pathname === AD_REQUESTS_PATH) {
      const result = await handleAdRequest(request, deps);
      const piece = result.setCookie === null ? null : firstPiece(result.setCookie);
      if (piece !== null) jar.set(piece.name, piece.value);
      return jsonNoStore(result);
    }
    if (method === "GET" && url.pathname.startsWith(`${AD_REQUESTS_PATH}/`)) {
      const requestId = decodeURIComponent(url.pathname.slice(AD_REQUESTS_PATH.length + 1));
      return jsonNoStore(await handleAdRequestStatus(request, requestId, deps));
    }
    return new Response(null, { status: 404 });
  }) as typeof fetch;

  activeServers.push(server);
  return server;
}
