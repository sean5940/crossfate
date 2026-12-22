/**
 * 사이트맵 주소의 응답이 색인될 수 있는지 보는 순수 판정이다 (ADR-0076 2.2·6절).
 * 인수 시험과 운영 점검(scripts/ops/seo-index-check.ts)이 함께 쓴다.
 */
import { decodeHtmlEntities, stripHiddenHtml } from "./body-overlap";

export interface ResponseView {
  /** 요청한 절대 주소 */
  url: string;
  status: number;
  /** 이름은 소문자다. */
  headers: Readonly<Record<string, string>>;
  html: string;
}

export type UrlIndexReason = "status" | "noindex" | "canonical" | "hreflang_status" | "hreflang_return";

export interface UrlIndexProblem {
  url: string;
  reason: UrlIndexReason;
  detail: string;
}

type TagAttrs = Readonly<Record<string, string | undefined>>;

/** 그 이름의 여는 태그마다 속성을 읽는다. 속성 이름은 소문자로 맞춘다. */
function tagsOf(html: string, tag: "link" | "meta"): readonly TagAttrs[] {
  const tags = stripHiddenHtml(html).matchAll(new RegExp(`<${tag}\\b((?:"[^"]*"|'[^']*'|[^'">])*)>`, "gi"));
  return [...tags].map(([, attrs = ""]) => {
    const read: Record<string, string> = {};
    for (const [, name = "", double, single, bare] of attrs.matchAll(/([^\s=/"'<>]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/g)) {
      read[name.toLowerCase()] = decodeHtmlEntities(double ?? single ?? bare ?? "");
    }
    return read;
  });
}

function hasRel(attrs: TagAttrs, rel: string): boolean {
  return (attrs.rel ?? "").toLowerCase().split(/\s+/).includes(rel);
}

/** 홈의 끝 슬래시와 퍼센트 인코딩 차이를 없앤 비교 키다. 절대 주소가 아니면 글자 그대로 쓴다. */
function urlKey(url: string): string {
  return URL.canParse(url) ? new URL(url).href : url;
}

/** `none` 은 `noindex, nofollow` 와 같은 뜻이다. `max-image-preview:none` 은 색인을 막지 않으므로 홀로 선 값만 본다. */
const BLOCKS_INDEX = /\bnoindex\b|(?:^|,|\bgooglebot:)\s*none\s*(?:,|$)/i;

/** 200 이 아니거나 noindex 이거나 canonical 이 자기 주소 하나가 아니면 그 이유를 낸다. */
export function checkSitemapUrl(view: ResponseView): readonly UrlIndexProblem[] {
  const { url } = view;
  // 200 이 아닌 응답의 본문은 이 주소의 페이지가 아니므로 더 보지 않는다.
  if (view.status !== 200) return [{ url, reason: "status", detail: `응답 ${view.status}` }];

  const problems: UrlIndexProblem[] = [];
  const robots = tagsOf(view.html, "meta")
    .filter((m) => ["robots", "googlebot"].includes(m.name?.toLowerCase() ?? ""))
    .map((m) => ({ from: `${m.name} 메타`, rule: m.content ?? "" }));
  const header = view.headers["x-robots-tag"];
  if (header !== undefined) robots.push({ from: "X-Robots-Tag", rule: header });
  const blocked = robots.filter(({ rule }) => BLOCKS_INDEX.test(rule));
  if (blocked.length > 0) {
    problems.push({ url, reason: "noindex", detail: blocked.map(({ from, rule }) => `${from} ${rule}`).join(", ") });
  }

  const canonicals = tagsOf(view.html, "link").filter((l) => hasRel(l, "canonical")).map((l) => l.href ?? "");
  const [only] = canonicals;
  if (canonicals.length !== 1 || only === undefined || urlKey(only) !== urlKey(url)) {
    problems.push({ url, reason: "canonical", detail: canonicals.length === 0 ? "canonical 없음" : canonicals.join(", ") });
  }
  return problems;
}

export interface HreflangLink {
  hreflang: string;
  href: string;
}

/** `<link rel="alternate" hreflang>` 을 문서 순서로 낸다. */
export function hreflangLinksOf(html: string): readonly HreflangLink[] {
  return tagsOf(html, "link").flatMap(({ hreflang, href, ...rest }) =>
    hasRel(rest, "alternate") && hreflang !== undefined && href !== undefined ? [{ hreflang, href }] : [],
  );
}

/** 한 페이지의 대체 언어 대상. 두 언어 표시가 같은 주소를 가리키면 한 번만 낸다. */
function hreflangTargets(view: ResponseView): ReadonlyMap<string, string> {
  if (view.status !== 200) return new Map();
  return new Map(hreflangLinksOf(view.html).map(({ href }) => [urlKey(href), href]));
}

/** 키는 절대 주소다. 대체 언어 대상이 200 이 아니거나 처음 주소를 되가리키지 않으면 그 이유를 낸다. */
export function checkHreflangSet(views: ReadonlyMap<string, ResponseView>): readonly UrlIndexProblem[] {
  const pages = new Map([...views].map(([url, view]) => [urlKey(url), { url, view, targets: hreflangTargets(view) }]));
  const problems: UrlIndexProblem[] = [];
  for (const [key, { url, targets }] of pages) {
    for (const [targetKey, href] of targets) {
      const target = pages.get(targetKey);
      if (target?.view.status !== 200) {
        problems.push({ url, reason: "hreflang_status", detail: `${href} 응답 ${target?.view.status ?? "없음"}` });
      } else if (!target.targets.has(key)) {
        problems.push({ url, reason: "hreflang_return", detail: `${href} 가 되가리키지 않음` });
      }
    }
  }
  return problems;
}

export type ResponseFetcher = (url: string) => Promise<ResponseView>;

/** 사이트맵 주소와 그 대체 언어 대상을 한 번씩만 받아 위의 두 판정을 함께 돌린다. */
export async function runIndexCheck(input: {
  sitemapUrls: readonly string[];
  fetcher: ResponseFetcher;
}): Promise<readonly UrlIndexProblem[]> {
  const queue = new Map(input.sitemapUrls.map((url) => [urlKey(url), url]));
  const sitemapKeys = new Set(queue.keys());
  const views = new Map<string, ResponseView>();
  const problems: UrlIndexProblem[] = [];
  // Map 은 도는 동안 더한 항목도 이어서 돈다. 그래서 새로 찾은 대체 언어 대상도 여기서 받는다.
  for (const [key, url] of queue) {
    const view = await input.fetcher(url);
    views.set(url, view);
    if (sitemapKeys.has(key)) problems.push(...checkSitemapUrl(view));
    for (const [targetKey, href] of hreflangTargets(view)) if (!queue.has(targetKey)) queue.set(targetKey, href);
  }
  return [...problems, ...checkHreflangSet(views)];
}
