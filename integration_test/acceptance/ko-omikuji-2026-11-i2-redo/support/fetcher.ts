/**
 * 운영 확인 CLI 에 넘기는 가짜 fetcher 다(테스트 계획 TC-004 전제). 네트워크를 쓰지 않는다.
 *
 * 요청마다 받은 인자 전부를 기록하고 정해 둔 응답을 돌려준다. 정해 두지 않은 주소는 404 다.
 * 주소는 끝 슬래시 하나와 쿼리·`#` 뒤를 떼고 찾는다. 그래서 `https://crossfate.app` 와 `https://crossfate.app/` 는 같은 응답이다.
 */

import { CHECK_USER_AGENTS, ORIGIN, SITEMAP_URL } from "./constants";
import { documentHtml, view, type View } from "./response-view";

export interface FetchRecord {
  url: string;
  userAgent: string | undefined;
  /** url·userAgent 뒤에 더 넘긴 인자다. 쿠키 헤더를 넘기면 여기에 남는다. */
  extra: unknown[];
}

export type Fetcher = (url: string, userAgent?: string) => Promise<View>;

/** 찾기 열쇠다. 쿼리·`#` 뒤와 끝 슬래시 하나를 뗀다. */
export function keyOf(url: string): string {
  const parsed = new URL(url);
  const path = parsed.pathname.endsWith("/") ? parsed.pathname.slice(0, -1) : parsed.pathname;
  return `${parsed.origin}${path}`;
}

/** 주소의 경로다. 루트는 `/` 다. */
export function pathOfUrl(url: string): string {
  return new URL(url).pathname;
}

export interface FakeFetcher {
  fetcher: Fetcher;
  records: FetchRecord[];
}

/**
 * `responses` 는 주소 → 응답 표다. `override` 가 응답을 내면 그것이 먼저다(user-agent 에 따라 다른 응답을 줄 때).
 */
export function fakeFetcher(responses: ReadonlyMap<string, View>, override?: (url: string, userAgent: string | undefined) => View | null): FakeFetcher {
  const table = new Map<string, View>();
  for (const [url, response] of responses) table.set(keyOf(url), response);
  const records: FetchRecord[] = [];
  const fetcher = (async (...args: unknown[]) => {
    const [url, userAgent, ...extra] = args as [string, string | undefined, ...unknown[]];
    records.push({ url, userAgent, extra });
    return override?.(url, userAgent) ?? table.get(keyOf(url)) ?? view(404, documentHtml(""));
  }) as Fetcher;
  return { fetcher, records };
}

const ROBOTS_TXT = [
  "User-agent: *",
  "Allow: /",
  "Disallow: /result/",
  "Disallow: /match/",
  "Disallow: /invite/",
  "Disallow: /en/result/",
  "Disallow: /en/match/",
  "Disallow: /en/invite/",
  "",
  `Sitemap: ${SITEMAP_URL}`,
  "",
].join("\n");

const HOME_URL = `${ORIGIN}/`;
const OMIKUJI_URL = `${ORIGIN}/omikuji`;

const SITEMAP_XML =
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  `<url>\n<loc>${HOME_URL}</loc>\n</url>\n<url>\n<loc>${OMIKUJI_URL}</loc>\n</url>\n</urlset>\n`;

const HOME_HTML = documentHtml(
  `<link rel="canonical" href="${HOME_URL}"/>` +
    '<meta name="google-site-verification" content="test-google-token"/>' +
    '<meta name="naver-site-verification" content="test-naver-token"/>',
  '<a href="/omikuji">오늘의 운세</a><a href="/">홈</a>',
);

const OMIKUJI_HTML = documentHtml(`<link rel="canonical" href="${OMIKUJI_URL}"/>`, '<a href="/">홈</a>');

/**
 * 정상 응답 묶음이다. robots.txt·사이트맵이 200 이고 사이트맵이 `<urlset` 을 담는다.
 * 사이트맵 두 주소(첫 화면·뽑기)는 200·noindex 없음·자기 주소 canonical 이고 첫 화면은 두 소유 확인 `<meta>` 와 사이트맵 안 링크만 낸다.
 */
export function healthyResponses(): Map<string, View> {
  return new Map<string, View>([
    [`${ORIGIN}/robots.txt`, view(200, ROBOTS_TXT, { "content-type": "text/plain; charset=utf-8" })],
    [SITEMAP_URL, view(200, SITEMAP_XML, { "content-type": "application/xml" })],
    [HOME_URL, view(200, HOME_HTML)],
    [OMIKUJI_URL, view(200, OMIKUJI_HTML)],
  ]);
}

export const REJECTED_USER_AGENT = CHECK_USER_AGENTS[0];

/** 거절 응답 묶음의 덮개다. 사이트맵이 user-agent `curl/8.7.1` 에만 403 이다. */
export function rejectSitemapForCurl(url: string, userAgent: string | undefined): View | null {
  if (keyOf(url) === keyOf(SITEMAP_URL) && userAgent === REJECTED_USER_AGENT) {
    return view(403, "Forbidden", { "content-type": "text/plain" });
  }
  return null;
}
