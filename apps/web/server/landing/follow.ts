/**
 * 화면을 받은 브라우저가 그 화면에서 요청을 더 보냈는지 적어 두고 찾는 모듈이다.
 * 진짜 브라우저는 화면을 그린 뒤 메뉴의 화면들을 `rsc` 로 미리 받는다. 화면만 긁어 가는 봇은 받지 않는다.
 * 그 전에 링크를 누른 사람은 다음 화면을 통째로 연다. 이것도 뒤따른 요청으로 본다.
 * 표시는 60초 뒤 사라진다. 화면 경로, 나라, 망 번호, User-Agent 를 한데 뭉갠 해시만 남고 원래 값은 남지 않는다.
 * 표시는 그것을 둔 접속 지점 안에서만 보인다. 휴대폰은 1분 사이에도 오사카와 도쿄를 오가므로 화면을 내준 표시를 따로 두어 지점이 갈렸는지 안다.
 * Worker 가 번들로 읽으므로 `@/` 별칭을 쓰지 않는다.
 */
import { hiddenBotReasonOf } from "./hidden-bot.ts";

/** 표시를 두는 곳이다. 시험은 Map 으로 된 대역을 끼운다. */
export interface FollowStore {
  /** `seconds` 초 뒤에 사라지게 둔다. */
  put(url: string, seconds: number): Promise<void>;
  has(url: string): Promise<boolean>;
}

const MARK_PATH = "/__visit/";
const OPENED_PATH = "/__visit/opened/";
const MARK_SECONDS = 60;

/** 화면을 내준 뒤 표시를 찾는 때(밀리초)다. `waitUntil` 이 응답 뒤 30초까지만 살아 있어 25초를 넘기지 않는다. */
const CHECK_AT_MS = [3_000, 8_000, 15_000, 25_000] as const;
/** 지켜보는 동안만 둔다. 그 뒤에 처음 이어 온 요청은 화면을 내준 쪽이 못 보므로 다른 지점으로 온 것과 같이 다룬다. */
const OPENED_SECONDS = 25;

/** Workers 의 기본 캐시다. Node 처럼 없는 곳에서는 null 이다. */
export function cacheFollowStore(): FollowStore | null {
  const cache = (globalThis as unknown as { caches?: { default?: Cache } }).caches?.default;
  if (cache === undefined) return null;
  return {
    put: (url, seconds) => cache.put(url, new Response(null, { headers: { "cache-control": `max-age=${seconds}` } })),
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

/** 화면을 내준 지점에 두는 표시의 주소다. */
function openedMarkOf(mark: string): string {
  return mark.replace(MARK_PATH, OPENED_PATH);
}

/** 이 지점이 화면을 내줬고 지금 지켜보고 있다고 적어 둔다. */
export async function markOpened(store: FollowStore, mark: Promise<string>): Promise<void> {
  await store.put(openedMarkOf(await mark), OPENED_SECONDS);
}

/** 이 화면에서 요청이 뒤따르면 표시가 생길 주소다. */
export function pageMarkOf(request: Request): Promise<string> {
  const url = new URL(request.url);
  return addressOf(request, url, pagePathOf(url.pathname));
}

/** 앞 주소가 우리 호스트일 때만 낸다. */
function sameHostUrl(value: string | null, url: URL): URL | null {
  if (value === null) return null;
  try {
    const from = new URL(value, url);
    return from.host === url.host ? from : null;
  } catch {
    return null;
  }
}

/**
 * 우리 화면에 있던 사람이 화면을 통째로 연 요청인지 본다. 스크립트가 붙기 전에 링크를 누르면 `rsc` 대신 이렇게 온다.
 * 새로 고치거나 뒤로 가서 다시 연 것도 이렇게 온다. 이때는 앞 주소가 우리 화면이 아니라 처음 들어온 곳이다.
 * 머리글로 봇임이 드러나면 아니다.
 */
export function opensNextPage(request: Request): boolean {
  const { headers } = request;
  if (headers.get("sec-fetch-site") !== "same-origin" || headers.get("sec-fetch-mode") !== "navigate") return false;
  return hiddenBotReasonOf(request) === null;
}

export interface SourcePage {
  /** 떠나온 화면의 주소다. `referer` 에서 왔으면 광고 표지까지 있다. */
  url: string;
  mark: Promise<string>;
}

/**
 * 뒤따른 요청이 나온 화면과 그 표시 주소다. 두 머리글이 다른 화면을 가리키면 둘 다 낸다.
 * 소원지는 `referrer: origin` 이라 `referer` 에 경로가 없어 `next-url` 까지 본다.
 */
export function sourcePagesOf(request: Request): SourcePage[] {
  const url = new URL(request.url);
  const pages = new Map<string, string>();
  for (const name of ["referer", "next-url"]) {
    const from = sameHostUrl(request.headers.get(name), url);
    if (from !== null && !pages.has(pagePathOf(from.pathname))) pages.set(pagePathOf(from.pathname), from.href);
  }
  return [...pages].map(([path, href]) => ({ url: href, mark: addressOf(request, url, path) }));
}

/** 떠나온 화면에 표시를 둔다. 이 지점에서 그 화면을 지켜보고 있지 않으면 참을 낸다. 같은 화면에서 이어 온 요청은 처음 한 번만 본다. */
export async function markFollowed(store: FollowStore, mark: Promise<string>): Promise<boolean> {
  const address = await mark;
  const known = await store.has(address);
  await store.put(address, MARK_SECONDS);
  return !known && !(await store.has(openedMarkOf(address)));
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
