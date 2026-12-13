/**
 * 색인 조건 판정 함수다 (ADR-0064 2.1·6절). 응답 HTML·헤더·사이트맵·robots.txt 를 글로 받아 판정한다.
 * 순수 모듈이라 `server-only` 를 붙이지 않는다. 운영 확인 CLI(`scripts/ops/seo-index-check.ts`)가 `node` 로 바로 가져오므로
 * 타입 말고는 아무것도 가져오지 않는다. 그래서 HTML·XML 은 파서 없이 정규식으로 읽는다.
 * 대상은 앱과 Next 가 내는 꼴(속성 따옴표가 있는 태그)이다. 아무 HTML 이나 받는 일반 파서가 아니다.
 */
import type { Metadata, MetadataRoute } from "next";

/** 등록표 밖 같은 사이트 경로가 다는 robots 지시. 색인만 막고 그 페이지의 링크는 로봇이 계속 따라가게 둔다. */
export const NOINDEX_ROBOTS: NonNullable<Metadata["robots"]> = { index: false, follow: true };

/** 응답 하나. 헤더 이름은 소문자다. */
export interface ResponseView {
  status: number;
  headers: Readonly<Record<string, string>>;
  html: string;
}

const ATTR_PATTERN = /([^\s=/>"']+)\s*(?:=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g;

/** `<tag ...>` 의 여는 태그 글들을 문서 순서로 낸다. */
function openTags(html: string, tag: string): string[] {
  const pattern = new RegExp(`<${tag}\\b([^>]*)>`, "gi");
  return [...html.matchAll(pattern)].map((m) => m[1] ?? "");
}

/** 태그 속성 글을 이름(소문자) → 값 표로 읽는다. 엔티티 `&amp;` 는 `&` 로 푼다. */
function attributes(source: string): Map<string, string> {
  const found = new Map<string, string>();
  for (const m of source.matchAll(ATTR_PATTERN)) {
    const name = m[1]?.toLowerCase();
    if (name === undefined || found.has(name)) continue;
    found.set(name, decodeEntities(m[2] ?? m[3] ?? m[4] ?? ""));
  }
  return found;
}

function decodeEntities(value: string): string {
  return value
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&");
}

function escapeXml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/** `<head>` 안 글. `<head>` 가 없으면 문서 전체다. */
function headOf(html: string): string {
  const match = /<head\b[^>]*>([\s\S]*?)<\/head>/i.exec(html);
  return match?.[1] ?? html;
}

/** `<head>` 안에서 name 이 `name` 인 `<meta>` 의 content 를 문서 순서로 낸다. */
function metaContents(html: string, name: string): string[] {
  return openTags(headOf(html), "meta")
    .map(attributes)
    .filter((attrs) => attrs.get("name")?.toLowerCase() === name)
    .map((attrs) => attrs.get("content") ?? "");
}

const NOINDEX_WORD = /(^|[\s,])noindex($|[\s,])/i;

/** x-robots-tag 헤더나 robots·googlebot `<meta>` 에 noindex 가 있으면 참이다. 대소문자를 가리지 않는다. */
export function hasNoindex(view: ResponseView): boolean {
  const header = Object.entries(view.headers).find(([name]) => name.toLowerCase() === "x-robots-tag")?.[1];
  if (header !== undefined && NOINDEX_WORD.test(header)) return true;
  return ["robots", "googlebot"].some((name) => metaContents(view.html, name).some((content) => NOINDEX_WORD.test(content)));
}

/** 첫 `<link rel="canonical">` 의 href. 없으면 null. */
export function canonicalOf(html: string): string | null {
  for (const source of openTags(html, "link")) {
    const attrs = attributes(source);
    const rel = attrs.get("rel")?.toLowerCase().split(/\s+/) ?? [];
    if (rel.includes("canonical")) return attrs.get("href") ?? null;
  }
  return null;
}

/** 사이트맵의 `<loc>` 값을 문서 순서로 낸다. `<urlset` 이 없으면 빈 배열이다. */
export function sitemapLocs(xml: string): readonly string[] {
  if (!/<urlset\b/i.test(xml)) return [];
  return [...xml.matchAll(/<loc>\s*([\s\S]*?)\s*<\/loc>/gi)].map((m) => decodeEntities(m[1] ?? ""));
}

/**
 * Next 가 내는 것과 같은 꼴의 사이트맵 XML 이다(`next/dist/build/webpack/loaders/metadata/resolve-route-data` 의 resolveSitemap).
 * 시험이 `buildSitemap()` 결과를 `sitemapLocs` 로 다시 읽으려고 둔다. 이미지·영상 갈래는 이 앱이 쓰지 않아 옮기지 않았다.
 */
export function sitemapXmlFromEntries(entries: MetadataRoute.Sitemap): string {
  const hasAlternates = entries.some((item) => Object.keys(item.alternates ?? {}).length > 0);
  let content = '<?xml version="1.0" encoding="UTF-8"?>\n';
  content += '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"';
  content += hasAlternates ? ' xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' : ">\n";
  for (const item of entries) {
    content += "<url>\n";
    content += `<loc>${escapeXml(item.url)}</loc>\n`;
    for (const [language, href] of Object.entries(item.alternates?.languages ?? {})) {
      content += `<xhtml:link rel="alternate" hreflang="${language}" href="${escapeXml(String(href))}" />\n`;
    }
    if (item.lastModified) {
      const date = item.lastModified instanceof Date ? item.lastModified.toISOString() : item.lastModified;
      content += `<lastmod>${date}</lastmod>\n`;
    }
    if (item.changeFrequency) content += `<changefreq>${item.changeFrequency}</changefreq>\n`;
    if (typeof item.priority === "number") content += `<priority>${item.priority}</priority>\n`;
    content += "</url>\n";
  }
  content += "</urlset>\n";
  return content;
}

function asArray<T>(value: T | readonly T[] | undefined): readonly T[] {
  if (value === undefined) return [];
  return Array.isArray(value) ? (value as readonly T[]) : [value as T];
}

/** Next 가 내는 robots.txt 와 같은 줄 꼴이다(resolve-route-data 의 resolveRobots). */
export function robotsTxtFromRules(rules: MetadataRoute.Robots): string {
  let content = "";
  for (const rule of asArray(rules.rules)) {
    const agents = asArray(rule.userAgent);
    for (const agent of agents.length > 0 ? agents : ["*"]) content += `User-Agent: ${agent}\n`;
    for (const item of asArray(rule.allow)) content += `Allow: ${item}\n`;
    for (const item of asArray(rule.disallow)) content += `Disallow: ${item}\n`;
    if (rule.crawlDelay) content += `Crawl-delay: ${rule.crawlDelay}\n`;
    content += "\n";
  }
  if (rules.host) content += `Host: ${rules.host}\n`;
  for (const item of asArray(rules.sitemap)) content += `Sitemap: ${item}\n`;
  return content;
}

export interface RobotsView {
  sitemapLines: readonly string[];
  disallowForStar: readonly string[];
}

/**
 * 'Sitemap:' 줄 값 전부와 'User-agent: *' 묶음의 Disallow 값 전부. 지시 이름은 대소문자를 가리지 않는다.
 * 묶음은 이어진 User-agent 줄로 시작하고 다음 User-agent 줄이 규칙 줄 뒤에 나오면 끝난다.
 */
export function parseRobotsTxt(text: string): RobotsView {
  const sitemapLines: string[] = [];
  const disallowForStar: string[] = [];
  let agents: string[] = [];
  let inRules = false;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.replace(/#.*$/, "").trim();
    const colon = line.indexOf(":");
    if (colon < 0) continue;
    const key = line.slice(0, colon).trim().toLowerCase();
    const value = line.slice(colon + 1).trim();
    if (key === "sitemap") {
      sitemapLines.push(value);
    } else if (key === "user-agent") {
      if (inRules) {
        agents = [];
        inRules = false;
      }
      agents.push(value);
    } else {
      inRules = true;
      if (key === "disallow" && agents.includes("*") && value !== "") disallowForStar.push(value);
    }
  }
  return { sitemapLines, disallowForStar };
}

/** `<a href>` 가운데 origin 과 같거나 '/' 로 시작하는 것. 쿼리·'#' 뒤를 떼고 중복을 뺀 경로('/' 로 시작)를 문서 순서로 낸다. */
export function extractSameSiteLinks(html: string, origin: string): readonly string[] {
  const base = new URL(origin);
  const paths: string[] = [];
  for (const source of openTags(html, "a")) {
    const href = attributes(source).get("href");
    if (href === undefined) continue;
    const trimmed = href.trim();
    if (!trimmed.startsWith("/") && !trimmed.toLowerCase().startsWith(base.origin.toLowerCase())) continue;
    if (trimmed.startsWith("//")) continue;
    let url: URL;
    try {
      url = new URL(trimmed, base);
    } catch {
      continue;
    }
    if (url.origin !== base.origin) continue;
    if (!paths.includes(url.pathname)) paths.push(url.pathname);
  }
  return paths;
}

export type LinkIndexState = "in_sitemap" | "noindex" | "both" | "neither";

/** sitemapUrls 는 절대 주소 집합이다. origin + path 가 들었는지와 noindex 로 정한다. 'in_sitemap'·'noindex' 만 통과다. */
export function classifyLink(
  path: string,
  sitemapUrls: ReadonlySet<string>,
  origin: string,
  noindex: boolean,
): LinkIndexState {
  const inSitemap = sitemapUrls.has(new URL(origin).origin + path);
  if (inSitemap && noindex) return "both";
  if (inSitemap) return "in_sitemap";
  return noindex ? "noindex" : "neither";
}

export interface UrlIndexProblem {
  url: string;
  reason:
    | "status"
    | "noindex"
    | "canonical"
    | "private_in_sitemap"
    | "link_both"
    | "link_neither"
    | "robots_sitemap_line"
    | "robots_disallow"
    | "verification";
}

/**
 * 두 주소를 `URL.href` 꼴로 맞춰 같은지 본다. 못 읽는 값은 글자 그대로 비교한다.
 * Next 는 루트 canonical 을 끝 `/` 없이(`https://crossfate.app`) 내고 사이트맵은 `https://crossfate.app/` 을 쓴다.
 */
function sameUrl(a: string, b: string): boolean {
  try {
    return new URL(a).href === new URL(b).href;
  } catch {
    return a === b;
  }
}

/** 사이트맵 주소 하나: 상태 200, noindex 없음, canonical 이 자기 주소. 상태가 200 이 아니면 나머지는 보지 않는다. */
export function checkSitemapUrl(url: string, view: ResponseView): readonly UrlIndexProblem[] {
  if (view.status !== 200) return [{ url, reason: "status" }];
  const problems: UrlIndexProblem[] = [];
  if (hasNoindex(view)) problems.push({ url, reason: "noindex" });
  const canonical = canonicalOf(view.html);
  if (canonical === null || !sameUrl(canonical, url)) problems.push({ url, reason: "canonical" });
  return problems;
}

/** 비공개 경로 첫 조각이다(`public-pages.ts` 의 PRIVATE_PATH_SEGMENTS 와 같은 값). 이 모듈은 런타임 import 를 하지 않아 다시 적는다. */
const PRIVATE_SEGMENTS: readonly string[] = ["result", "match", "invite"];
/** 언어 접두어 꼴(`en`·`zh-hant`). `isPrivatePath` 는 지원 언어 목록으로 떼는데 여기서는 꼴로 뗀다. */
const LOCALE_SEGMENT = /^[a-z]{2}(-[a-z]{4})?$/;

/** `isPrivatePath`(public-pages.ts)와 같은 판정을 주소 하나에 한다. */
function isPrivateUrl(url: string): boolean {
  let pathname: string;
  try {
    pathname = new URL(url).pathname;
  } catch {
    return false;
  }
  const parts = pathname.split("/").filter(Boolean);
  const first = parts[0];
  const head = first !== undefined && LOCALE_SEGMENT.test(first) ? parts[1] : first;
  return PRIVATE_SEGMENTS.includes(head ?? "");
}

/** robots.txt: 사이트맵 줄이 정확히 하나이고 sitemapUrl 이다, 비공개 Disallow 가 모두 있다, 사이트맵에 비공개 주소가 없다. */
export function checkRobots(
  view: RobotsView,
  sitemapUrl: string,
  expectedDisallow: readonly string[],
  locs: readonly string[],
): readonly UrlIndexProblem[] {
  const problems: UrlIndexProblem[] = [];
  if (view.sitemapLines.length !== 1 || view.sitemapLines[0] !== sitemapUrl) {
    problems.push({ url: sitemapUrl, reason: "robots_sitemap_line" });
  }
  for (const path of expectedDisallow) {
    if (!view.disallowForStar.includes(path)) problems.push({ url: path, reason: "robots_disallow" });
  }
  for (const loc of locs) {
    if (isPrivateUrl(loc)) problems.push({ url: loc, reason: "private_in_sitemap" });
  }
  return problems;
}

const VERIFICATION_META_NAMES = ["google-site-verification", "naver-site-verification"] as const;

/**
 * 첫 화면 `<head>` 의 구글·네이버 소유 확인 `<meta>` 가 각각 정확히 하나이고 content 가 비지 않았는지 본다.
 * 문제의 url 은 그 `<meta>` 이름이다. 받는 것이 첫 화면 HTML 하나뿐이라 주소를 모른다.
 */
export function checkHomeVerification(html: string): readonly UrlIndexProblem[] {
  const problems: UrlIndexProblem[] = [];
  for (const name of VERIFICATION_META_NAMES) {
    const contents = metaContents(html, name);
    if (contents.length !== 1 || (contents[0] ?? "").trim() === "") problems.push({ url: name, reason: "verification" });
  }
  return problems;
}
