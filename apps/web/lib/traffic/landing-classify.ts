/* eslint-disable @typescript-eslint/no-unused-vars -- 몸체는 TASK-2 가 채우는 스텁 */
/**
 * 착지 요청을 일곱 칸으로 나누고 유입 분류를 정하는 순수 모듈이다 (ADR-0034 6절).
 * Worker 타입에 기대지 않고 `@/` 별칭도 쓰지 않는다(Worker 번들이 풀지 못한다).
 *
 * 지금은 스텁이라 함수가 칸마다 기본값을 낸다. 상수는 설계 원문 값이다.
 */

export const LANDING_BLOB_FIELDS: readonly [
  "src_class",
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "path_group",
  "locale",
  "ref_host",
] = ["src_class", "utm_source", "utm_medium", "utm_campaign", "path_group", "locale", "ref_host"];
export type LandingField = (typeof LANDING_BLOB_FIELDS)[number];

export const SRC_CLASSES: readonly [
  "share",
  "post",
  "search_google",
  "search_naver",
  "search_other",
  "ai",
  "referral",
  "unknown",
] = ["share", "post", "search_google", "search_naver", "search_other", "ai", "referral", "unknown"];
export type SrcClass = (typeof SRC_CLASSES)[number];

export const PATH_GROUPS: readonly [
  "home",
  "birth",
  "result",
  "match",
  "invite",
  "group",
  "type",
  "system",
  "guides",
  "legal",
  "other",
] = ["home", "birth", "result", "match", "invite", "group", "type", "system", "guides", "legal", "other"];
export type PathGroup = (typeof PATH_GROUPS)[number];

export type LandingPoint = Readonly<Record<LandingField, string>>;

export const UTM_MAX_LENGTH = 64;
export const GOOGLE_SEARCH_HOST_PATTERN: RegExp = /^(www\.)?google\.[a-z]{2,3}(\.[a-z]{2})?$/;
export const NAVER_SEARCH_HOSTS: readonly string[] = ["search.naver.com", "m.search.naver.com"];
export const SEARCH_OTHER_HOSTS: readonly string[] = [
  "bing.com",
  "www.bing.com",
  "search.daum.net",
  "m.search.daum.net",
  "duckduckgo.com",
  "search.yahoo.com",
  "search.yahoo.co.jp",
  "yandex.com",
  "yandex.ru",
  "www.baidu.com",
  "m.baidu.com",
  "www.ecosia.org",
  "search.brave.com",
  "search.zum.com",
  "m.search.zum.com",
];
export const AI_HOSTS: readonly string[] = [
  "chatgpt.com",
  "chat.openai.com",
  "gemini.google.com",
  "bard.google.com",
  "perplexity.ai",
  "www.perplexity.ai",
  "copilot.microsoft.com",
  "claude.ai",
  "chat.deepseek.com",
  "grok.com",
  "wrtn.ai",
];

/** 소문자로 바꾸고 `[a-z0-9._-]` 밖 글자를 지운 뒤 앞 64자만 남긴다. null 이면 빈 문자열이다. */
export function sanitizeUtm(value: string | null): string {
  return "";
}

/** referer 의 호스트 이름만 소문자로 낸다. 없거나 못 읽으면 빈 문자열이다. */
export function refHostOf(referer: string | null): string {
  return "";
}

/** `crossfate.app` 이거나 `.crossfate.app` 으로 끝나면 참이다. */
export function isInternalHost(host: string): boolean {
  return false;
}

/** 다듬은 utm·referer 호스트로 유입 분류를 정한다. */
export function classifySource(input: { utmSource: string; utmMedium: string; refHost: string }): SrcClass {
  return "unknown";
}

export function pathGroupOf(pathname: string): { pathGroup: PathGroup; locale: string } {
  return { pathGroup: "other", locale: "" };
}

export function landingPointFor(url: URL, referer: string | null): LandingPoint {
  return {
    src_class: "",
    utm_source: "",
    utm_medium: "",
    utm_campaign: "",
    path_group: "",
    locale: "",
    ref_host: "",
  };
}

/** blobs 는 `LANDING_BLOB_FIELDS` 순서, indexes 는 `[src_class]`, doubles 는 빈 배열이다. */
export function toDataPoint(point: LandingPoint): { blobs: string[]; indexes: string[]; doubles: number[] } {
  return { blobs: [], indexes: [], doubles: [] };
}
