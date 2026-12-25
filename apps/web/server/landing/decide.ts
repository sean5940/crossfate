/**
 * 응답한 요청을 착지로 기록할지 정하는 판정 모듈이다 (ADR-0034 6절).
 * Worker 가 번들로 읽으므로 `@/` 별칭을 쓰지 않는다.
 */
import { isInternalHost, refHostOf } from "../../lib/traffic/landing-classify.ts";

export const LANDING_SKIP_HEADERS: readonly ["x-crossfate-smoke", "x-crossfate-smoke-run"] = [
  "x-crossfate-smoke",
  "x-crossfate-smoke-run",
];

export const LANDING_CRAWLER_UA_PATTERN: RegExp =
  /Googlebot|Yeti|bingbot|Daumoa|DuckDuckBot|Applebot|Baiduspider|YandexBot|facebookexternalhit|Twitterbot|Slackbot|Discordbot|kakaotalk-scrap|GPTBot|OAI-SearchBot|ClaudeBot|PerplexityBot|HeadlessChrome|bot|crawl|spider/i;

export type LandingSkipReason =
  | "method"
  | "status"
  | "not_html"
  | "rsc"
  | "internal_referer"
  | "host"
  | "bot"
  | "smoke";

/**
 * 주소에 적힌 화면을 그대로 읽어야 하는 검색·미리보기·AI 로봇이다. 착지 기록용 목록보다 좁다.
 * 사람 흐름을 시험하는 `HeadlessChrome` 과 이름에 `bot` 이 든 휴대폰(CUBOT)이 걸리지 않게 한다.
 */
const CONTENT_CRAWLER_UA_PATTERN =
  /bot\/|Googlebot|Google-InspectionTool|Yeti|Daumoa|Baiduspider|facebookexternalhit|kakaotalk-scrap|crawler|spider/i;

export function verifiedByCloudflare(request: Request): boolean {
  const cf = (request as { cf?: { botManagement?: { verifiedBot?: boolean }; verifiedBotCategory?: string } }).cf;
  if (cf?.botManagement?.verifiedBot === true) return true;
  if (typeof cf?.verifiedBotCategory === "string" && cf.verifiedBotCategory !== "") return true;
  return false;
}

/** 요청의 `cf` 두 칸과 User-Agent 로 확인된 봇인지 본다. */
export function isVerifiedBot(request: Request): boolean {
  return verifiedByCloudflare(request) || LANDING_CRAWLER_UA_PATTERN.test(request.headers.get("user-agent") ?? "");
}

/** 브라우저 언어를 보고 다른 언어 주소로 옮기면 안 되는 로봇인지 본다(ADR-0086). */
export function isContentCrawler(request: Request): boolean {
  return verifiedByCloudflare(request) || CONTENT_CRAWLER_UA_PATTERN.test(request.headers.get("user-agent") ?? "");
}

/** 까닭 우선순위는 ADR-0034 2.2 번호 순서다: 방법, 상태, RSC 표시와 경로, 문서 아님, 내부 Referer, 호스트, 봇, 표지. */
export function landingDecision(
  request: Request,
  response: Response,
  opts: { checkHost: boolean; isLandingHost(host: string): boolean },
): { record: true } | { record: false; reason: LandingSkipReason } {
  if (request.method !== "GET") return { record: false, reason: "method" };
  if (response.status < 200 || response.status > 299) return { record: false, reason: "status" };

  const url = new URL(request.url);
  const isRscOrInternalPath =
    request.headers.has("rsc") ||
    request.headers.has("next-router-prefetch") ||
    url.searchParams.has("_rsc") ||
    url.pathname.startsWith("/_next/") ||
    url.pathname.startsWith("/api/");
  if (isRscOrInternalPath) return { record: false, reason: "rsc" };
  if (!(response.headers.get("content-type") ?? "").toLowerCase().startsWith("text/html")) {
    return { record: false, reason: "not_html" };
  }

  if (isInternalHost(refHostOf(request.headers.get("referer")))) return { record: false, reason: "internal_referer" };
  if (opts.checkHost && !opts.isLandingHost(url.hostname)) return { record: false, reason: "host" };
  if (isVerifiedBot(request)) return { record: false, reason: "bot" };
  if (LANDING_SKIP_HEADERS.some((name) => request.headers.has(name))) return { record: false, reason: "smoke" };
  return { record: true };
}
