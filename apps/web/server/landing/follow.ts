/**
 * 화면을 받은 브라우저가 그 화면에서 요청을 더 보냈는지 적어 두고 찾는 모듈이다.
 * 진짜 브라우저는 화면을 그린 뒤 메뉴의 화면들을 `rsc` 로 미리 받는다. 화면만 긁어 가는 봇은 받지 않는다.
 * 그 전에 링크를 누른 사람은 다음 화면을 통째로 연다. 이것도 뒤따른 요청으로 본다.
 * 표시는 60초 뒤 사라진다. 화면 경로, 나라, 망 번호, User-Agent 를 한데 뭉갠 해시만 남고 원래 값은 남지 않는다.
 * Worker 가 번들로 읽으므로 `@/` 별칭을 쓰지 않는다.
 */
import { hiddenBotReasonOf } from "./hidden-bot.ts";

/** 표시를 두는 곳이다. 시험은 Map 으로 된 대역을 끼운다. */
export interface FollowStore {
  put(url: string): Promise<void>;
  has(url: string): Promise<boolean>;
}

const MARK_PATH = "/__visit/";
const MARK_CACHE_CONTROL = "max-age=60";

/** 화면을 내준 뒤 표시를 찾는 때(밀리초)다. `waitUntil` 이 응답 뒤 30초까지만 살아 있어 25초를 넘기지 않는다. */
const CHECK_AT_MS = [3_000, 8_000, 15_000, 25_000] as const;

/** Workers 의 기본 캐시다. Node 처럼 없는 곳에서는 null 이다. */
export function cacheFollowStore(): FollowStore | null {
  const cache = (globalThis as unknown as { caches?: { default?: Cache } }).caches?.default;
  if (cache === undefined) return null;
  return {
    put: (url) => cache.put(url, new Response(null, { headers: { "cache-control": MARK_CACHE_CONTROL } })),
    has: async (url) => (await cache.match(url)) !== undefined,
  };
}

/** `next-url` 은 접두어 없는 한국어 화면에도 `/ko` 를 붙여 온다. 둘을 같은 화면으로 본다. */
function pagePathOf(pathname: string): string {
  return pathname.replace(/^\/ko(?=\/|$)/, "") || "/";
}

/** 요청은 부르는 그 자리에서만 읽는다. 뒤에는 해시만 계산한다. */
async function addressOf(request: Request, url: URL, path: string): Promise<string> {
  const cf = (request as { cf?: { country?: unknown; asn?: unknown } }).cf;
  const parts = [path, String(cf?.country ?? ""), String(cf?.asn ?? ""), request.headers.get("user-agent") ?? ""];
  // 네 칸 모두 줄바꿈이 들 수 없는 값이라 줄바꿈으로 나누면 칸이 섞이지 않는다.
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(parts.join("\n")));
  const hex = [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
  return `${url.origin}${MARK_PATH}${hex}`;
}

/** 이 화면에서 요청이 뒤따르면 표시가 생길 주소다. */
export function pageMarkOf(request: Request): Promise<string> {
  const url = new URL(request.url);
  return addressOf(request, url, pagePathOf(url.pathname));
}

/** 앞 주소가 우리 호스트일 때만 경로를 낸다. */
function sameHostPath(value: string | null, url: URL): string | null {
  if (value === null) return null;
  try {
    const from = new URL(value, url);
    return from.host === url.host ? pagePathOf(from.pathname) : null;
  } catch {
    return null;
  }
}

/**
 * 우리 화면의 링크를 눌러 다음 화면을 통째로 연 요청인지 본다. 스크립트가 붙기 전에 누르면 `rsc` 대신 이렇게 온다.
 * 머리글로 봇임이 드러나면 아니다.
 */
export function opensNextPage(request: Request): boolean {
  const { headers } = request;
  if (headers.get("sec-fetch-site") !== "same-origin" || headers.get("sec-fetch-mode") !== "navigate") return false;
  return hiddenBotReasonOf(request) === null;
}

/**
 * 뒤따른 요청이 나온 화면의 표시 주소다. 두 머리글이 다른 화면을 가리키면 둘 다 낸다.
 * 소원지는 `referrer: origin` 이라 `referer` 에 경로가 없어 `next-url` 까지 본다.
 */
export function sourceMarksOf(request: Request): Promise<string>[] {
  const url = new URL(request.url);
  const paths = new Set([sameHostPath(request.headers.get("referer"), url), sameHostPath(request.headers.get("next-url"), url)]);
  return [...paths].filter((path) => path !== null).map((path) => addressOf(request, url, path));
}

/** 25초 안에 표시가 생기면 바로 참이다. 찾기가 던지면 그대로 던진다. */
export async function wasFollowed(store: FollowStore, mark: Promise<string>, wait: (ms: number) => Promise<void>): Promise<boolean> {
  const address = await mark;
  let waited = 0;
  for (const at of CHECK_AT_MS) {
    await wait(at - waited);
    waited = at;
    if (await store.has(address)) return true;
  }
  return false;
}
