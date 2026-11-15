/* eslint-disable @typescript-eslint/no-unused-vars -- 몸체는 TASK-2 가 채우는 스텁 */
/**
 * 응답한 요청을 착지로 기록할지 정하는 판정 모듈이다 (ADR-0034 6절).
 * Worker 가 번들로 읽으므로 `@/` 별칭을 쓰지 않는다.
 *
 * 지금은 스텁이라 늘 기록한다고 답하고 확인된 봇은 없다고 답한다.
 */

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

/** 요청의 `cf` 두 칸과 User-Agent 로 확인된 봇인지 본다. */
export function isVerifiedBot(request: Request): boolean {
  return false;
}

export function landingDecision(
  request: Request,
  response: Response,
  opts: { checkHost: boolean; isLandingHost(host: string): boolean },
): { record: true } | { record: false; reason: LandingSkipReason } {
  return { record: true };
}
