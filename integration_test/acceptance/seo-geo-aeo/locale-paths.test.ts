// @vitest-environment node
/**
 * 켜진 언어와 공개 경로 인수 테스트: 켜진 언어·공개 경로 함수(054), `/ko` 접두어 없음(055), 꺼진 언어 404(056).
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { getGuideArticles } from "@/server/guides/guide-source";

import { absoluteModulePath } from "../open-to-unlock/support/page-env";
import { ENV_JA, ENV_OPS, OFF_LOCALES, OFF_LOCALES_JA, PROD_ORIGIN } from "./support/constants";
import { G_EN_ONLY, G_KO_ONLY, G_PAIR } from "./fixtures/guides";
import { LAYOUT_MODULE, renderLocaleLayout } from "./support/page-call";
import { expectedPublicUrls, pp } from "./support/public-urls";
import { resetRequestHost, setRequestHost } from "./support/request-host";
import { robotsText } from "./support/serialize";
import {
  attempt,
  errorText,
  jsonLdValues,
  llmsBody,
  mdLinks,
  metadataOf,
  renderOutcome,
  sitemapLocs,
  stubEnvs,
} from "./support/tc-helpers";

const useFixture = vi.hoisted(() => ({ value: false }));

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
vi.mock("@/server/seo/release", () => ({ isIndexingReleased: () => true, SEO_INDEXING_ENV: "SEO_GEO_AEO_INDEXING" }));
// 055 의 이동 응답을 모을 때만 글 픽스처를 쓰고 나머지는 실제 글 출처를 쓴다.
vi.mock("@/server/guides/guide-source", async (importOriginal) => {
  const real = await importOriginal<typeof import("@/server/guides/guide-source")>();
  const fixtures = (await import("./fixtures/guides")).guideSourceModule;
  return { ...real, getGuideArticles: () => (useFixture.value ? fixtures.getGuideArticles() : real.getGuideArticles()) };
});

beforeEach(() => {
  useFixture.value = false;
  stubEnvs({ ...ENV_OPS, NEXT_PUBLIC_SITE_URL: PROD_ORIGIN });
  setRequestHost(PROD_ORIGIN);
});

afterEach(() => {
  useFixture.value = false;
  vi.unstubAllEnvs();
  resetRequestHost();
});

const SUPPORTED_NINE = ["ko", "en", "ja", "zh-hant", "zh-hans", "th", "vi", "id", "ar"];

describe("켜진 언어와 공개 경로 함수", () => {
  it("TC-seo-geo-aeo-054 켜진 언어와 공개 경로 함수가 PRD 규칙과 같다", async () => {
    const config = await attempt(() => import("@/i18n/config"));
    const pathMod = await attempt(() => import("@/i18n/public-path"));
    expect(config.ok, config.ok ? "" : errorText(config.error)).toBe(true);
    expect(pathMod.ok, pathMod.ok ? "" : errorText(pathMod.error)).toBe(true);
    if (!config.ok || !pathMod.ok) return;
    expect([...config.value.SUPPORTED_LOCALES], "SUPPORTED_LOCALES").toEqual(SUPPORTED_NINE);
    expect(config.value.DEFAULT_LOCALE, "DEFAULT_LOCALE").toBe("ko");

    const parseCases: [string | undefined, string[] | "throws"][] = [
      [undefined, ["ko"]],
      ["", ["ko"]],
      [" ", ["ko"]],
      ["ko", ["ko"]],
      ["ko,en", ["ko", "en"]],
      [" en , ko ,en,", ["ko", "en"]],
      ["ko,en,ja", ["ko", "en", "ja"]],
      ["en", "throws"],
      ["ko,xx", "throws"],
    ];
    for (const [raw, expected] of parseCases) {
      const result = await attempt(() => config.value.parseEnabledLocales(raw));
      if (expected === "throws") {
        expect(result.ok, `parseEnabledLocales(${JSON.stringify(raw)}) 가 던짐`).toBe(false);
        expect(result.ok ? "" : (result.error as Error).constructor.name, `parseEnabledLocales(${JSON.stringify(raw)}) 오류 이름`).toBe("EnabledLocalesError");
      } else {
        expect(result.ok && [...result.value], `parseEnabledLocales(${JSON.stringify(raw)})`).toEqual(expected);
      }
    }

    expect([...config.value.enabledLocales({})], "enabledLocales({})").toEqual(["ko"]);
    expect([...config.value.enabledLocales(ENV_OPS)], "enabledLocales(ENV_OPS)").toEqual(["ko", "en"]);
    expect(config.value.isEnabledLocale("ko", ENV_OPS), "isEnabledLocale ko").toBe(true);
    expect(config.value.isEnabledLocale("en", ENV_OPS), "isEnabledLocale en").toBe(true);
    expect(config.value.isEnabledLocale("ja", ENV_OPS), "isEnabledLocale ja").toBe(false);

    for (const l of config.value.SUPPORTED_LOCALES) {
      for (const rest of ["", "/type/x", "/guides"]) {
        expect(pathMod.value.publicPath(l, rest), `publicPath(${l}, ${JSON.stringify(rest)})`).toBe(pp(l, rest));
      }
    }
    expect(pathMod.value.publicPath("ko", ""), "publicPath('ko', '')").toBe("/");
    expect(pathMod.value.publicPath("en", ""), "publicPath('en', '')").toBe("/en");

    // splitPublicPath 의 홈 rest 는 TASK-0a 스텁 주석이 빈 문자열로 정했다.
    const splitCases: [string, Record<string, string | undefined>, { locale: string; rest: string } | null][] = [
      ["/", ENV_OPS, { locale: "ko", rest: "" }],
      ["/type/x", ENV_OPS, { locale: "ko", rest: "/type/x" }],
      ["/en", ENV_OPS, { locale: "en", rest: "" }],
      ["/en/type/x", ENV_OPS, { locale: "en", rest: "/type/x" }],
      ["/ko", ENV_OPS, null],
      ["/ko/type/x", ENV_OPS, null],
      ["/ja/type/x", ENV_OPS, null],
      ["/ja/type/x", ENV_JA, { locale: "ja", rest: "/type/x" }],
    ];
    for (const [path, env, expected] of splitCases) {
      expect(pathMod.value.splitPublicPath(path, env), `splitPublicPath(${path}, ${env.ENABLED_LOCALES})`).toEqual(expected);
    }
  });
});

/** robots.txt 글에서 `Allow`·`Disallow`·`Sitemap` 값을 모은다. */
function robotsValues(text: string): { allow: string[]; disallow: string[]; sitemap: string[] } {
  const pick = (name: string) =>
    text
      .split("\n")
      .map((line) => new RegExp(`^${name}:\\s*(\\S+)`, "i").exec(line)?.[1])
      .filter((v): v is string => v !== undefined);
  return { allow: pick("Allow"), disallow: pick("Disallow"), sitemap: pick("Sitemap") };
}

describe("/ko 접두어", () => {
  it("TC-seo-geo-aeo-055 사이트가 내는 모든 주소에 `/ko` 접두어가 없고 한국어판 주소가 열린다", async () => {
    const collected = new Set<string>();
    const add = (value: unknown) => {
      if (typeof value === "string" && value !== "") collected.add(value);
    };

    const locs = await sitemapLocs();
    expect(locs.length, "사이트맵 항목 수").toBeGreaterThan(0);
    locs.forEach(add);
    const entries = await attempt(async () => (await import("@/app/sitemap")).default() as { alternates?: { languages?: Record<string, string> } }[]);
    for (const entry of entries.ok ? entries.value : []) Object.values(entry.alternates?.languages ?? {}).forEach(add);

    const robots = await attempt(async () => robotsText((await import("@/app/robots")).default()));
    expect(robots.ok, robots.ok ? "" : errorText(robots.error)).toBe(true);
    const values = robotsValues(robots.ok ? robots.value : "");
    [...values.allow, ...values.disallow, ...values.sitemap].forEach(add);
    mdLinks(await llmsBody()).forEach((link) => add(link.url));

    const koPages = expectedPublicUrls(["ko"]);
    const rendered = new Map<string, string>();
    for (const url of koPages) {
      add(url);
      const meta = await attempt(() => metadataOf(url));
      if (meta.ok) {
        add(meta.value.alternates?.canonical);
        Object.values(meta.value.alternates?.languages ?? {}).forEach(add);
      }
      const page = await renderOutcome(url);
      rendered.set(url, page.state);
      for (const block of jsonLdValues(page.html)) {
        add(block.url);
        add(block.mainEntityOfPage);
        add(block["@id"]);
      }
    }

    useFixture.value = true;
    const redirects = await attempt(() => import("@/server/guides/guide-redirects"));
    expect(redirects.ok, redirects.ok ? "" : errorText(redirects.error)).toBe(true);
    if (redirects.ok) {
      for (const rule of redirects.value.buildGuideRedirects({ articles: [G_PAIR.ko, G_KO_ONLY, G_PAIR.en, G_EN_ONLY], enabled: ["ko", "en"] })) {
        add(rule.source);
        add(rule.destination);
      }
      add(redirects.value.guideRedirectFor("/guides/fixture-en-only", ENV_OPS)?.location);
      add(redirects.value.guideRedirectFor("/en/guides/fixture-ko-only", ENV_OPS)?.location);
    }
    useFixture.value = false;

    const paths = [...collected].map((v) => (v.startsWith("/") ? v : new URL(v).pathname));
    expect(paths.length, "모은 주소 수").toBeGreaterThan(0);
    expect(paths.filter((p) => p === "/ko" || p.startsWith("/ko/")), "/ko 접두어 주소").toEqual([]);

    const privateDisallow = values.disallow;
    // robots.txt 의 Sitemap 줄처럼 페이지가 아닌 메타데이터 라우트 주소는 페이지로 렌더하지 않는다.
    const metadataRoutes = new Set(["/sitemap.xml", "/robots.txt", "/llms.txt"]);
    const koAddresses = [...collected]
      .filter((v) => !v.startsWith("/"))
      .map((v) => new URL(v))
      .filter((u) => u.origin === PROD_ORIGIN && u.pathname.split("/")[1] !== "en")
      .filter((u) => !metadataRoutes.has(u.pathname))
      .filter((u) => !privateDisallow.some((d) => u.pathname.startsWith(d)));
    expect(koAddresses.length, "한국어판 주소 수").toBeGreaterThan(0);
    const problems: string[] = [];
    for (const address of koAddresses) {
      const state = rendered.get(address.href) ?? (await renderOutcome(address.href)).state;
      if (state !== "ok") problems.push(`${address.pathname}: ${state}`);
    }
    expect(problems.slice(0, 10), `한국어판 렌더 실패 ${problems.length}건 (앞 10건)`).toEqual([]);
  }, 300_000);
});

describe("꺼진 언어", () => {
  it("TC-seo-geo-aeo-056 꺼진 언어는 404 이고 어떤 주소 목록에도 없다", async () => {
    const english = getGuideArticles().find((a) => a.lang === "en");
    expect(english, "en 판이 있는 첫 글").toBeDefined();
    const slug = english?.slug ?? "none";
    const redirects = await attempt(() => import("@/server/guides/guide-redirects"));
    expect(redirects.ok, redirects.ok ? "" : errorText(redirects.error)).toBe(true);

    for (const l of OFF_LOCALES) {
      const layout = await renderLocaleLayout(l).catch((error: unknown) => ({ status: 500, html: errorText(error) }));
      expect(layout.status, `${l} 레이아웃`).toBe(404);
      const home = await renderOutcome(`${PROD_ORIGIN}/${l}`);
      expect(home.state, `${l} 홈 ${home.error}`).toBe("not_found");
      const guide = await renderOutcome(`${PROD_ORIGIN}/${l}/guides/${slug}`);
      expect(guide.state, `${l} 해설 글 ${guide.error}`).toBe("not_found");
      expect(redirects.ok && redirects.value.guideRedirectFor(`/${l}/guides/${slug}`, ENV_OPS), `${l} guideRedirectFor`).toBeNull();
    }

    const layoutStatic = await attempt(async () => ((await import(/* @vite-ignore */ absoluteModulePath(LAYOUT_MODULE))) as { generateStaticParams: () => { locale: string }[] }).generateStaticParams());
    expect(layoutStatic.ok && [...new Set(layoutStatic.value.map((p) => p.locale))].sort(), "레이아웃 generateStaticParams 의 locale 집합").toEqual(["en", "ko"]);
    const articleStatic = await attempt(async () => (await import("@/app/[locale]/guides/[slug]/page")).generateStaticParams());
    const listStatic = await attempt(async () => (await import("@/app/[locale]/guides/page")).generateStaticParams());
    for (const [name, r] of [["글", articleStatic], ["목록", listStatic]] as const) {
      expect(r.ok, `${name} generateStaticParams ${r.ok ? "" : errorText(r.error)}`).toBe(true);
      expect((r.ok ? r.value : []).filter((p) => !["ko", "en"].includes(p.locale)), `${name} generateStaticParams 의 꺼진 언어`).toEqual([]);
    }

    const offAddress = (value: string, locales: readonly string[]) => {
      const path = value.startsWith("/") ? value : new URL(value).pathname;
      return locales.some((l) => path === `/${l}` || path.startsWith(`/${l}/`));
    };
    const locs = await sitemapLocs();
    expect(locs.length, "사이트맵 항목 수").toBeGreaterThan(0);
    const llmsUrls = mdLinks(await llmsBody()).map((link) => link.url);
    expect(llmsUrls.length, "llms.txt 링크 수").toBeGreaterThan(0);
    const languages: string[] = [];
    for (const url of expectedPublicUrls()) {
      const meta = await attempt(() => metadataOf(url));
      languages.push(...Object.values(meta.ok ? (meta.value.alternates?.languages ?? {}) : {}).map(String));
    }
    expect(languages.length, "대체 주소 수").toBeGreaterThan(0);
    for (const [name, list] of [["사이트맵", locs], ["llms.txt", llmsUrls], ["대체 주소", languages]] as const) {
      expect(list.filter((v) => offAddress(v, OFF_LOCALES)), `${name} 안 꺼진 언어 주소`).toEqual([]);
    }

    stubEnvs({ ...ENV_JA });
    const jaLocs = await sitemapLocs();
    expect(jaLocs, "ENV_JA 사이트맵에 일본어 홈").toContain(`${PROD_ORIGIN}/ja`);
    expect(jaLocs.filter((v) => offAddress(v, OFF_LOCALES_JA)), "ENV_JA 사이트맵 안 꺼진 언어 주소").toEqual([]);
  }, 300_000);
});
