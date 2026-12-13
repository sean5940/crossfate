/**
 * 페이지 metadata 를 렌더 HTML 머리로 옮겨 `ResponseView` 꼴로 만드는 도우미다(테스트 계획 1절 첫 줄).
 *
 * 시험 안 렌더에는 프레임워크가 넣는 `<head>` 가 없다. 그래서 `[locale]` 레이아웃과 페이지의 metadata 를
 * Next 와 같은 순서(레이아웃 다음 페이지가 같은 키를 덮음)로 합치고 Next 자신의 해석 함수로 값을 푼다.
 * 옮기는 것은 판정에 쓰는 셋뿐이다: `<meta name="robots">`·`<meta name="googlebot">`, `<link rel="canonical">`, 소유 확인 `<meta>`.
 *
 * 상태는 그 경로를 맡는 페이지가 있으면 200 이다. 맞는 페이지가 없어 `[...rest]` 로 가거나 metadata 가 not-found 를 던지면 404 다.
 * 렌더하는 시험 파일은 `seo-geo-aeo/support/page-call.ts` 머리 주석의 대체 줄을 함께 건다.
 */

import { JSDOM } from "jsdom";

import { absoluteModulePath } from "../../open-to-unlock/support/page-env";
import { requireFromWeb } from "../../open-to-unlock/support/web-modules";
import { LAYOUT_MODULE, REST_MODULE, pageCall } from "../../seo-geo-aeo/support/page-call";

export interface View {
  status: number;
  headers: Readonly<Record<string, string>>;
  html: string;
}

export interface PageMeta {
  metadataBase?: URL | string | null;
  robots?: unknown;
  alternates?: unknown;
  verification?: unknown;
  [key: string]: unknown;
}

type ResolvedRobots = { basic: string | null; googleBot: string | null } | null;
type ResolvedAlternates = { canonical: { url: string } | null } | null;
type ResolvedVerification = { google?: string[]; other?: Record<string, string[]> } | null;

const basics = requireFromWeb("next/dist/lib/metadata/resolvers/resolve-basics") as {
  resolveRobots: (robots: unknown) => ResolvedRobots;
  resolveAlternates: (alternates: unknown, metadataBase: URL | null, pathname: Promise<string>, context: { trailingSlash: boolean }) => Promise<ResolvedAlternates>;
  resolveVerification: (verification: unknown) => ResolvedVerification;
};

const { isHTTPAccessFallbackError } = requireFromWeb("next/dist/client/components/http-access-fallback/http-access-fallback") as {
  isHTTPAccessFallbackError: (error: unknown) => boolean;
};

type MetaModule = {
  generateMetadata?: (props: { params: Promise<unknown>; searchParams: Promise<unknown> }) => Promise<PageMeta> | PageMeta;
  metadata?: PageMeta;
};

async function metaFromModule(modulePath: string, params: unknown): Promise<PageMeta> {
  const mod = (await import(/* @vite-ignore */ absoluteModulePath(modulePath))) as MetaModule;
  if (mod.generateMetadata) {
    return (await mod.generateMetadata({ params: Promise.resolve(params), searchParams: Promise.resolve({}) })) ?? {};
  }
  return mod.metadata ?? {};
}

export interface PageMetaResult {
  status: 200 | 404;
  meta: PageMeta;
}

/** 주소를 맡는 `[locale]` 레이아웃과 페이지의 metadata 를 합친다. 페이지가 없거나 not-found 면 404 다. */
export async function pageMetadata(url: string): Promise<PageMetaResult> {
  const { module, params } = pageCall(url);
  if (module === REST_MODULE) return { status: 404, meta: {} };
  try {
    const layout = await metaFromModule(LAYOUT_MODULE, { locale: params.locale });
    const page = await metaFromModule(module, params);
    return { status: 200, meta: { ...layout, ...page } };
  } catch (error) {
    if (isHTTPAccessFallbackError(error)) return { status: 404, meta: {} };
    throw error;
  }
}

function escapeAttr(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}

function metaTag(name: string, content: string): string {
  return `<meta name="${escapeAttr(name)}" content="${escapeAttr(content)}"/>`;
}

/** metadata 를 Next 가 `<head>` 에 넣는 꼴의 태그 글로 옮긴다. `pathname` 은 상대 canonical 을 풀 때 쓴다. */
export async function headHtml(meta: PageMeta, pathname: string): Promise<string> {
  const base = meta.metadataBase === undefined || meta.metadataBase === null ? null : new URL(String(meta.metadataBase));
  const parts: string[] = [];

  const robots = basics.resolveRobots(meta.robots);
  if (robots?.basic) parts.push(metaTag("robots", robots.basic));
  if (robots?.googleBot) parts.push(metaTag("googlebot", robots.googleBot));

  const alternates = await basics.resolveAlternates(meta.alternates, base, Promise.resolve(pathname), { trailingSlash: false });
  const canonical = alternates?.canonical?.url;
  if (canonical) parts.push(`<link rel="canonical" href="${escapeAttr(canonical)}"/>`);

  const verification = basics.resolveVerification(meta.verification);
  for (const value of verification?.google ?? []) parts.push(metaTag("google-site-verification", value));
  for (const [name, values] of Object.entries(verification?.other ?? {})) {
    for (const value of values) parts.push(metaTag(name, String(value)));
  }
  return parts.join("");
}

/** 머리 태그와 본문으로 HTML 문서 한 장을 만든다. */
export function documentHtml(head: string, body = ""): string {
  return `<!DOCTYPE html><html><head>${head}</head><body>${body}</body></html>`;
}

/** 응답 하나를 만든다. 헤더 이름은 소문자다. */
export function view(status: number, html: string, headers: Readonly<Record<string, string>> = { "content-type": "text/html; charset=utf-8" }): View {
  return { status, headers, html };
}

/** 주소의 페이지 metadata 를 머리로 옮긴 응답이다. 본문은 `body` 로 넘긴다. */
export async function pageView(url: string, body = ""): Promise<View> {
  const { status, meta } = await pageMetadata(url);
  if (status === 404) return view(404, documentHtml(""));
  return view(200, documentHtml(await headHtml(meta, new URL(url).pathname), body));
}

/** `<head>` 안에서 이름이 `name` 인 `<meta>` 의 content 를 문서 순서로 낸다. */
export function headMetaContents(html: string, name: string): string[] {
  const dom = new JSDOM(html);
  const values = [...dom.window.document.head.querySelectorAll("meta")]
    .filter((node) => node.getAttribute("name") === name)
    .map((node) => node.getAttribute("content") ?? "");
  dom.window.close();
  return values;
}
