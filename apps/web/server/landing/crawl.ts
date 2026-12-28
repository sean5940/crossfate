/**
 * 검색·미리보기·AI 로봇이 어느 공개 쪽을 읽어 갔는지 Analytics Engine 에 적는 모듈이다.
 * 사람의 요청은 적지 않는다. 아이디나 결과 값이 드는 주소는 앞부분만 남긴다.
 * Worker 가 번들로 읽으므로 `@/` 별칭을 쓰지 않는다.
 */
import { isProductionHost } from "../../lib/hostPolicy.ts";
import { pathGroupOf } from "../../lib/traffic/landing-classify.ts";
import { verifiedByCloudflare } from "./decide.ts";
import type { LandingSink } from "./landing-fetch.ts";

export const CRAWL_DATASET_BINDING = "CRAWL";
export const CRAWL_DATASET_NAME = "crossfate_crawl";
export const CRAWL_BLOB_FIELDS = ["crawler", "verified", "status", "path_group", "locale", "path"] as const;

/** 위에서부터 먼저 맞는 이름을 쓴다. 이름은 보고 줄에 그대로 나간다. */
const CRAWLERS: readonly (readonly [name: string, pattern: RegExp])[] = [
  ["naver", /Yeti|NaverBot/i],
  ["daum", /Daumoa/i],
  ["google", /Googlebot|Google-InspectionTool|GoogleOther/i],
  ["google-ads", /Mediapartners-Google|AdsBot-Google/i],
  ["bing", /bingbot/i],
  ["yandex", /YandexBot/i],
  ["duckduckgo", /DuckDuckBot|DuckAssistBot/i],
  ["apple", /Applebot/i],
  ["baidu", /Baiduspider/i],
  ["kakao", /kakaotalk-scrap/i],
  ["facebook", /facebookexternalhit|meta-externalagent/i],
  ["x", /Twitterbot/i],
  ["openai", /GPTBot|OAI-SearchBot|ChatGPT-User/i],
  ["anthropic", /ClaudeBot|Claude-SearchBot|Claude-User/i],
  ["perplexity", /PerplexityBot|Perplexity-User/i],
];

const PATH_MAX_LENGTH = 120;
/** 무작위 아이디, 결과 토큰, 뽑은 날, 소원지의 열쇠가 드는 주소다. 언어 접두어를 뗀 경로로 견준다. */
const PRIVATE_PATH_PATTERN = /^(\/(?:result|match|invite|group|newyear\/r|(?:santong|omikuji)\/(?:result|s)|bell|wish|api)\/).+/;

export interface CrawlPoint {
  crawler: string;
  verified: "1" | "0";
  status: string;
  path_group: string;
  locale: string;
  path: string;
}

export function crawlerNameOf(userAgent: string | null): string | null {
  if (userAgent === null) return null;
  return CRAWLERS.find(([, pattern]) => pattern.test(userAgent))?.[0] ?? null;
}

/** 쿼리는 버리고, 아이디가 드는 주소는 `/result/*` 꼴로 줄인다. */
export function crawlPathOf(pathname: string, locale: string): string {
  const prefix = pathname === `/${locale}` || pathname.startsWith(`/${locale}/`) ? `/${locale}` : "";
  const rest = pathname.slice(prefix.length) || "/";
  const masked = rest.replace(PRIVATE_PATH_PATTERN, "$1*");
  return (masked === "/" && prefix !== "" ? prefix : `${prefix}${masked}`).slice(0, PATH_MAX_LENGTH);
}

/** 이름을 아는 로봇의 요청만 여섯 칸으로 만든다. 사람이나 모르는 로봇이면 null 이다. */
export function crawlPointFor(request: Request, status: number): CrawlPoint | null {
  const crawler = crawlerNameOf(request.headers.get("user-agent"));
  if (crawler === null) return null;
  const { pathname } = new URL(request.url);
  const { pathGroup, locale } = pathGroupOf(pathname);
  return {
    crawler,
    verified: verifiedByCloudflare(request) ? "1" : "0",
    status: String(status),
    path_group: pathGroup,
    locale,
    path: crawlPathOf(pathname, locale),
  };
}

/** 운영 도메인의 요청만 적는다. 기록이 실패해도 응답을 막지 않는다. */
export function recordCrawl(
  request: Request,
  response: Response,
  dataset: LandingSink | null,
  isCrawlHost: (host: string) => boolean = isProductionHost,
): void {
  if (dataset === null) return;
  try {
    if (!isCrawlHost(new URL(request.url).hostname)) return;
    const point = crawlPointFor(request, response.status);
    if (point === null) return;
    dataset.writeDataPoint({ blobs: CRAWL_BLOB_FIELDS.map((field) => point[field]), indexes: [point.crawler], doubles: [] });
  } catch {
    // 로봇 기록은 없어도 되는 값이라 조용히 버린다.
  }
}
