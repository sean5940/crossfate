// @vitest-environment node
/**
 * 사이트맵 인수 테스트: 켜진 언어판 주소(001), 제외 대상(003), 주소별 응답 품질(049).
 */

import { JSDOM } from "jsdom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { getGuideArticles } from "@/server/guides/guide-source";

import { ENV_OPS, OFF_LOCALES, OTHER_ORIGIN, PROD_ORIGIN } from "./support/constants";
import { pageCall, renderLocaleLayout, renderUrl } from "./support/page-call";
import { expectedPublicUrls, pp } from "./support/public-urls";
import { resetRequestHost, setRequestHost } from "./support/request-host";
import { resolveSitemap } from "./support/serialize";
import { attempt, blocksIndex, errorText, layoutMetadataOf, lastmodOf, locsOf, metadataOf, parseXml, setDiff, stubEnvs } from "./support/tc-helpers";
import { SEED_INVITE_ID, SEED_MATCH_ID, SEED_RESULT_ID, resetSeoStore } from "./fixtures/private-pages";

// 루트 node_modules 에는 next 와 server-only 가 없고 apps/web 에만 있다. 대체 키는 apps/web 쪽 실제 파일 경로다.
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/node_modules/next/headers.js", async () => (await import("./support/request-host")).nextHeadersHostModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../open-to-unlock/support/page-env")).navigationHooks,
}));
// 홈이 부르는 connection() 은 요청 범위 밖에서 던지므로 아무것도 하지 않는 함수로 바꾼다.
vi.mock("@/node_modules/next/server.js", async (importOriginal) => ({ ...(await importOriginal<object>()), connection: async () => undefined }));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/node_modules/next/og.js", async () => (await import("../open-to-unlock/support/page-env")).nextOgModule);
vi.mock("@/lib/db", async () => (await import("./fixtures/private-pages")).seoStoreModule);
vi.mock("@/server/purchases/purchase-store", async () => (await import("../open-to-unlock/support/store-holder")).holderPurchaseStoreModule);
vi.mock("@/server/seo/release", () => ({ isIndexingReleased: () => true, SEO_INDEXING_ENV: "SEO_GEO_AEO_INDEXING" }));

interface SitemapEntry {
  url: string;
  lastModified?: string | Date;
  alternates?: unknown;
}

/** `app/sitemap.ts` 기본 export 를 불러 항목 배열을 얻는다. */
async function sitemapEntries() {
  return attempt(async () => {
    const mod = await import("@/app/sitemap");
    return mod.default() as SitemapEntry[];
  });
}

beforeEach(() => {
  stubEnvs({ ...ENV_OPS, NEXT_PUBLIC_SITE_URL: PROD_ORIGIN });
});

afterEach(() => {
  vi.unstubAllEnvs();
  resetRequestHost();
});

describe("사이트맵", () => {
  it("TC-seo-geo-aeo-001 사이트맵에 공개 페이지의 모든 켜진 언어판이 운영 주소로 있다", async () => {
    const articles = getGuideArticles();
    const expected = expectedPublicUrls();
    expect(expected.filter((u) => u.includes("/type/")), "기대 집합의 유형 항목").toHaveLength(2 * 32);
    expect(expected.filter((u) => /\/guides\/[^/]+$/.test(u)), "기대 집합의 해설 글 항목").toHaveLength(articles.length);
    expect(expected.filter((u) => /\/guides$/.test(u)), "기대 집합의 목록 항목").toHaveLength(2);

    const entries = await sitemapEntries();
    expect(entries.ok, entries.ok ? "" : errorText(entries.error)).toBe(true);
    const xml = resolveSitemap(entries.ok ? entries.value : []);
    const parsed = parseXml(xml);
    expect(parsed.ok, "XML 읽기").toBe(true);
    expect(parsed.rootName).toBe("urlset");
    expect(parsed.rootNamespace).toBe("http://www.sitemaps.org/schemas/sitemap/0.9");

    const locs = locsOf(xml);
    expect(setDiff(locs, expected), "loc 집합과 기대 집합의 차이").toBe("");
    expect(new Set(locs).size, "겹치는 loc").toBe(locs.length);
    expect(locs.every((loc) => loc.startsWith(`${PROD_ORIGIN}/`))).toBe(true);
    expect(locs.some((loc) => loc.includes("?"))).toBe(false);
    expect(locs).toContain(`${PROD_ORIGIN}/`);
    expect(locs).toContain(`${PROD_ORIGIN}/en`);

    const expectedLastmod = new Map<string, string | null>(locs.map((loc) => [loc, null]));
    for (const article of articles) expectedLastmod.set(PROD_ORIGIN + pp(article.lang, `/guides/${article.slug}`), article.dateModified);
    expect(Object.fromEntries(lastmodOf(xml)), "lastmod 는 해설 글 항목에만 있고 dateModified 와 같다").toEqual(Object.fromEntries(expectedLastmod));
  });

  it("TC-seo-geo-aeo-003 사이트맵에 비공개 주소·꺼진 언어 주소·운영 밖 주소·목록 밖 주소가 없다", async () => {
    resetSeoStore();
    setRequestHost(OTHER_ORIGIN);

    const entries = await sitemapEntries();
    expect(entries.ok, entries.ok ? "" : errorText(entries.error)).toBe(true);
    const xml = resolveSitemap(entries.ok ? entries.value : []);
    const locs = locsOf(xml);
    expect(locs.length, "대조할 loc 수").toBeGreaterThan(0);

    const pub = await attempt(() => import("@/server/seo/public-pages"));
    expect(pub.ok, pub.ok ? "" : errorText(pub.error)).toBe(true);
    const isPrivatePath = pub.ok ? pub.value.isPrivatePath : () => true;

    const paths = locs.map((loc) => new URL(loc).pathname);
    expect(paths.filter((p) => /\/(result|match|invite)\//.test(p)), "비공개 경로 항목").toEqual([]);
    expect(paths.filter((p) => isPrivatePath(p)), "isPrivatePath 가 참인 항목").toEqual([]);
    expect(
      paths.filter((p) => OFF_LOCALES.some((l) => p === `/${l}` || p.startsWith(`/${l}/`))),
      "꺼진 언어 접두 항목",
    ).toEqual([]);
    expect(locs.filter((loc) => !loc.startsWith(`${PROD_ORIGIN}/`)), "운영 밖 origin 항목").toEqual([]);
    expect(locs.filter((loc) => !expectedPublicUrls().includes(loc)), "기대 집합 밖 항목").toEqual([]);
    for (const id of [SEED_RESULT_ID, SEED_MATCH_ID, SEED_INVITE_ID]) expect(xml.includes(id), `XML 글에 ${id}`).toBe(false);
  });
});

interface Measured {
  n: number;
  notOk: number;
  noindex: number;
  canonicalOff: number;
}

/** 사이트맵 주소마다 응답·색인 막기·대표 주소를 센다. */
async function measure(urls: readonly string[]): Promise<Measured> {
  const redirects = await attempt(() => import("@/server/guides/guide-redirects"));
  let notOk = 0;
  let noindex = 0;
  let canonicalOff = 0;
  for (const url of urls) {
    const { params } = pageCall(url);
    const locale = String(params.locale);
    const path = new URL(url).pathname;

    const layout = await attempt(() => renderLocaleLayout(locale));
    const page = await attempt(() => renderUrl(url));
    const moved = redirects.ok ? redirects.value.guideRedirectFor(path, ENV_OPS) : { status: 308, location: "" };
    if (!layout.ok || layout.value.status === 404 || !page.ok || page.value.status === 404 || moved !== null) notOk += 1;

    const pageMeta = await attempt(() => metadataOf(url));
    const layoutMeta = await attempt(() => layoutMetadataOf(locale));
    let blocked = (pageMeta.ok && blocksIndex(pageMeta.value.robots)) || (layoutMeta.ok && blocksIndex(layoutMeta.value.robots));
    if (page.ok && page.value.html !== null) {
      const dom = new JSDOM(page.value.html);
      const robotsMeta = dom.window.document.querySelector('meta[name="robots"]')?.getAttribute("content") ?? "";
      if (robotsMeta.includes("noindex")) blocked = true;
      dom.window.close();
    }
    if (blocked) noindex += 1;

    const canonical = pageMeta.ok ? pageMeta.value.alternates?.canonical : undefined;
    if (canonical !== url) canonicalOff += 1;
  }
  return { n: urls.length, notOk, noindex, canonicalOff };
}

describe("사이트맵 주소의 응답 품질", () => {
  it("TC-seo-geo-aeo-049 사이트맵의 모든 주소가 200·noindex 없음·대표 주소가 자기 주소다", async () => {
    resetSeoStore();
    setRequestHost(PROD_ORIGIN);
    const entries = await sitemapEntries();
    expect(entries.ok, entries.ok ? "" : errorText(entries.error)).toBe(true);
    const urls = (entries.ok ? entries.value : []).map((e) => e.url);
    expect(urls.length, "사이트맵 주소 수").toBeGreaterThan(0);
    expect(urls.length, "사이트맵 주소 수와 기대 집합 크기").toBe(expectedPublicUrls().length);

    const control = await measure([`${PROD_ORIGIN}/result/${SEED_RESULT_ID}`]);
    expect(control.noindex, "대조군: 결과 주소를 더하면 noindex 1").toBe(1);
    const controlOff = await measure([`${PROD_ORIGIN}/ja`]);
    expect(controlOff.notOk, "대조군: 꺼진 언어 주소를 더하면 200 아님 1").toBe(1);

    const m = await measure(urls);
    console.info(`사이트맵 주소 ${m.n}: 200 아님 ${m.notOk}, noindex ${m.noindex}, 대표 주소 다름 ${m.canonicalOff}`);
    expect({ notOk: m.notOk, noindex: m.noindex, canonicalOff: m.canonicalOff }).toEqual({ notOk: 0, noindex: 0, canonicalOff: 0 });
  }, 300_000);
});
