/**
 * 검색 노출 쪽 인수 시험이 함께 쓰는 앱 응답 수집 도우미다. 네트워크를 쓰지 않는다.
 *
 * 응답 한 건은 `[locale]` 레이아웃 HTML 에 페이지 HTML 을 끼우고 `head` 에 메타데이터가 낼 태그를 넣어 만든다.
 * Next 서버를 띄우지 않으므로 메타데이터를 태그로 옮기는 일만 여기서 대신한다.
 * 쓰는 시험 파일은 머리에 `integration_test/acceptance/seo-geo-aeo/support/page-call.ts` 머리말의 `vi.mock` 줄을 둔다.
 */

import { JSDOM } from "jsdom";

import type { ReactElement } from "react";
import type { ResponseView } from "@/server/seo/indexability";
import type { PublicPage } from "@/server/seo/public-pages";

import { renderToHtmlStream } from "../../../../integration_test/acceptance/open-to-unlock/support/page-env";
import { React } from "../../../../integration_test/acceptance/open-to-unlock/support/web-modules";
import { renderLocaleLayout, renderUrl } from "../../../../integration_test/acceptance/seo-geo-aeo/support/page-call";
import { attempt, blocksIndex, errorText, layoutMetadataOf, metadataOf } from "../../../../integration_test/acceptance/seo-geo-aeo/support/tc-helpers";
import type { Meta } from "../../../../integration_test/acceptance/seo-geo-aeo/support/tc-helpers";

export const ORIGIN = "https://crossfate.app";

/** 운영과 같은 빌드 환경값이다. CI 환경에는 넣지 않고 시험이 직접 정한다. */
export const OPS_ENV: Readonly<Record<string, string>> = {
  NEXT_PUBLIC_SITE_URL: ORIGIN,
  SEO_GEO_AEO_INDEXING: "on",
  ENABLED_LOCALES: "ko,en",
  GLOBAL_LAUNCH: "on",
};

export type Lang = "ko" | "en";
export const LANGS: readonly Lang[] = ["ko", "en"];

export function absolute(path: string): string {
  return new URL(path, ORIGIN).href;
}

/** `https://crossfate.app` 과 `https://crossfate.app/` 처럼 글자만 다른 같은 주소를 한 꼴로 맞춘다. */
export function sameForm(url: string): string {
  return new URL(url, ORIGIN).href;
}

export function langOfUrl(url: string): Lang {
  const path = new URL(url, ORIGIN).pathname;
  return path === "/en" || path.startsWith("/en/") ? "en" : "ko";
}

/** 한국어 접두어 `/ko` 를 뗀다. 페이지 찾기 도우미가 접두어 없는 한국어 주소만 안다. */
function withoutKoPrefix(url: string): string {
  const parsed = new URL(url, ORIGIN);
  parsed.pathname = parsed.pathname.replace(/^\/ko(?=\/|$)/, "") || "/";
  return parsed.href;
}

export function metadataAt(url: string): Promise<Meta> {
  return metadataOf(withoutKoPrefix(url));
}

export async function sitemapUrls(): Promise<string[]> {
  const entries = (await import("@/app/sitemap")).default() as { url: string }[];
  return entries.map((entry) => entry.url);
}

export async function publicPages(): Promise<readonly PublicPage[]> {
  return (await import("@/server/seo/public-pages")).listPublicPages(OPS_ENV);
}

const escapeAttr = (value: string): string => value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

/** 메타데이터의 주소 값 하나(글·URL·`{ url }`)를 글로 바꾼다. */
function urlText(value: unknown): string {
  if (typeof value === "object" && value !== null && "url" in value) return String((value as { url: unknown }).url);
  return String(value);
}

function headTagsOf(meta: Meta): string {
  const tags: string[] = [];
  const canonical = meta.alternates?.canonical;
  if (canonical !== undefined && canonical !== null) tags.push(`<link rel="canonical" href="${escapeAttr(absolute(urlText(canonical)))}"/>`);
  for (const [lang, value] of Object.entries(meta.alternates?.languages ?? {})) {
    for (const one of Array.isArray(value) ? value : [value]) {
      if (one === undefined || one === null) continue;
      tags.push(`<link rel="alternate" hreflang="${escapeAttr(lang)}" href="${escapeAttr(absolute(urlText(one)))}"/>`);
    }
  }
  if (blocksIndex(meta.robots)) tags.push('<meta name="robots" content="noindex, nofollow"/>');
  return tags.join("");
}

const layouts = new Map<Lang, Promise<{ html: string; meta: Meta }>>();

function layoutOf(lang: Lang): Promise<{ html: string; meta: Meta }> {
  let held = layouts.get(lang);
  if (held === undefined) {
    held = (async () => ({ html: (await renderLocaleLayout(lang)).html ?? "", meta: await layoutMetadataOf(lang) }))();
    layouts.set(lang, held);
  }
  return held;
}

async function buildResponse(url: string): Promise<ResponseView> {
  const headers = { "content-type": "text/html; charset=utf-8" };
  const target = withoutKoPrefix(url);
  const page = await renderUrl(target);
  if (page.html === null) return { url, status: 404, headers, html: "" };
  const layout = await layoutOf(langOfUrl(url));
  // Next 는 위 칸 메타데이터를 키마다 통째로 덮어쓴다.
  const meta: Meta = { ...layout.meta, ...(await metadataOf(target)) };
  const html = layout.html.replace("</head>", () => `${headTagsOf(meta)}</head>`).replace("</body>", () => `${page.html}</body>`);
  return { url, status: 200, headers, html };
}

const responses = new Map<string, Promise<ResponseView>>();

/** 주소마다 응답을 한 번만 만든다. 렌더가 던지면 500 으로 담아 판정이 assertion 으로 잡게 한다. */
export function responseOf(url: string): Promise<ResponseView> {
  let held = responses.get(url);
  if (held === undefined) {
    held = attempt(() => buildResponse(url)).then((made) =>
      made.ok ? made.value : { url, status: 500, headers: { "x-test-error": errorText(made.error) }, html: "" },
    );
    responses.set(url, held);
  }
  return held;
}

export async function responsesOf(urls: readonly string[]): Promise<ResponseView[]> {
  const views: ResponseView[] = [];
  for (const url of urls) views.push(await responseOf(url));
  return views;
}

/** HTML 을 읽어 `read` 의 값을 내고 창을 닫는다. */
export function withDocument<T>(html: string, read: (doc: Document) => T): T {
  const dom = new JSDOM(html);
  try {
    return read(dom.window.document);
  } finally {
    dom.window.close();
  }
}

export interface AltLink {
  hreflang: string;
  href: string;
}

const altLinksByHtml = new Map<string, readonly AltLink[]>();

/** 제품 함수에 기대지 않고 시험이 직접 센 대체 언어 링크다. 같은 HTML 을 짝마다 다시 읽으면 메모리가 4GB 를 넘어 한 번 읽은 것은 기억한다. */
export function altLinksIn(html: string): AltLink[] {
  const known = altLinksByHtml.get(html);
  if (known !== undefined) return [...known];
  const links = withDocument(html, (doc) =>
    [...doc.querySelectorAll('link[rel="alternate"][hreflang]')].map((node) => ({
      hreflang: node.getAttribute("hreflang") ?? "",
      href: node.getAttribute("href") ?? "",
    })),
  );
  altLinksByHtml.set(html, links);
  return [...links];
}

export type ClusterKindName = "guide" | "system" | "compare";

export interface ClusterPageHtml {
  kind: ClusterKindName;
  slug: string;
  locale: Lang;
  path: string;
  url: string;
  html: string;
}

async function withI18n(locale: Lang, element: ReactElement): Promise<ReactElement> {
  const { I18nProvider } = await import("@/i18n/client");
  const { getMessages, pickClientMessages } = await import("@/i18n/messages");
  return React.createElement(I18nProvider, { locale, messages: pickClientMessages(getMessages(locale).ui) }, element);
}

export async function renderElement(locale: Lang, element: ReactElement): Promise<string> {
  return renderToHtmlStream(await withI18n(locale, element));
}

const clusterHtml = new Map<string, Promise<string>>();

/** 해설 묶음 페이지를 종류별 시험 진입점으로 그린다. 등록표에 있는 항목·언어 전부다. */
export async function renderClusterPages(kinds: readonly ClusterKindName[]): Promise<ClusterPageHtml[]> {
  const elements = await import("@/test-support/page-elements");
  const entry = { guide: elements.guidePageElement, system: elements.systemGuidePageElement, compare: elements.comparePageElement };
  const out: ClusterPageHtml[] = [];
  for (const page of await publicPages()) {
    const kind = kinds.find((k) => k === page.kind);
    if (kind === undefined || page.slug === null) continue;
    const slug = page.slug;
    for (const [locale, path] of page.paths) {
      const lang = locale as Lang;
      let html = clusterHtml.get(path);
      if (html === undefined) {
        html = entry[kind](slug, lang).then((element) => renderElement(lang, element));
        clusterHtml.set(path, html);
      }
      out.push({ kind, slug, locale: lang, path, url: absolute(path), html: await html });
    }
  }
  return out;
}
