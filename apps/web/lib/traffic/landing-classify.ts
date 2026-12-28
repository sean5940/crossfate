/**
 * 착지 요청을 일곱 칸으로 나누고 유입 분류를 정하는 순수 모듈이다 (ADR-0034 6절).
 * Worker 타입에 기대지 않고 `@/` 별칭도 쓰지 않는다(Worker 번들이 풀지 못한다).
 * Node 가 직접 읽는 import 그래프에도 들어서 상대 경로에 `.ts` 확장자를 붙인다.
 */
import { SUPPORTED_LOCALES } from "../../i18n/config.ts";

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
/** `ad.` 이 든 둘은 검색 결과에서 「광고 더보기」 를 누르면 나오는 화면이다. */
export const NAVER_SEARCH_HOSTS: readonly string[] = ["search.naver.com", "m.search.naver.com", "ad.search.naver.com", "m.ad.search.naver.com"];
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
  if (value === null) return "";
  return value
    .toLowerCase()
    .replace(/[^a-z0-9._-]/g, "")
    .slice(0, UTM_MAX_LENGTH);
}

/** referer 의 호스트 이름만 소문자로 낸다. 없거나 못 읽으면 빈 문자열이다. */
export function refHostOf(referer: string | null): string {
  if (referer === null) return "";
  try {
    return new URL(referer).hostname.toLowerCase();
  } catch {
    return "";
  }
}

/** `crossfate.app` 이거나 `.crossfate.app` 으로 끝나면 참이다. */
export function isInternalHost(host: string): boolean {
  return host === "crossfate.app" || host.endsWith(".crossfate.app");
}

/** 다듬은 utm·referer 호스트로 유입 분류를 정한다. */
export function classifySource(input: { utmSource: string; utmMedium: string; refHost: string }): SrcClass {
  const { utmSource, utmMedium, refHost } = input;
  if (utmMedium === "share") return "share";
  if (utmMedium === "post") return "post";
  if (GOOGLE_SEARCH_HOST_PATTERN.test(refHost)) return "search_google";
  if (NAVER_SEARCH_HOSTS.includes(refHost)) return "search_naver";
  if (SEARCH_OTHER_HOSTS.includes(refHost)) return "search_other";
  if (AI_HOSTS.includes(refHost) || AI_HOSTS.includes(utmSource)) return "ai";
  if (refHost !== "") return "referral";
  return "unknown";
}

const DIRECT_PATH_GROUPS: readonly string[] = ["birth", "result", "match", "invite", "group", "type", "guides", "legal"];

export function pathGroupOf(pathname: string): { pathGroup: PathGroup; locale: string } {
  const segments = pathname.split("/").slice(1);
  const first = segments[0] ?? "";
  const hasLocale = (SUPPORTED_LOCALES as readonly string[]).includes(first);
  const locale = hasLocale ? first : "ko";
  const head = (hasLocale ? segments[1] : first) ?? "";

  if (head === "") return { pathGroup: "home", locale };
  if (head === "system" || head === "compare") return { pathGroup: "system", locale };
  if (DIRECT_PATH_GROUPS.includes(head)) return { pathGroup: head as PathGroup, locale };
  return { pathGroup: "other", locale };
}

export function landingPointFor(url: URL, referer: string | null): LandingPoint {
  const utmSource = sanitizeUtm(url.searchParams.get("utm_source"));
  const utmMedium = sanitizeUtm(url.searchParams.get("utm_medium"));
  const utmCampaign = sanitizeUtm(url.searchParams.get("utm_campaign"));
  const refHost = refHostOf(referer);
  const { pathGroup, locale } = pathGroupOf(url.pathname);
  return {
    src_class: classifySource({ utmSource, utmMedium, refHost }),
    utm_source: utmSource,
    utm_medium: utmMedium,
    utm_campaign: utmCampaign,
    path_group: pathGroup,
    locale,
    ref_host: refHost,
  };
}

/** blobs 는 `LANDING_BLOB_FIELDS` 순서, indexes 는 `[src_class]`, doubles 는 빈 배열이다. */
export function toDataPoint(point: LandingPoint): { blobs: string[]; indexes: string[]; doubles: number[] } {
  return { blobs: LANDING_BLOB_FIELDS.map((field) => point[field]), indexes: [point.src_class], doubles: [] };
}
