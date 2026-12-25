// @vitest-environment node
/**
 * 해설 글 언어판 이동 인수 테스트: 글이 없는 언어를 켠 설정의 이동(040), 한쪽 언어판만 있는 글의 이동(043), 언어판 판정 표(044).
 */

import { JSDOM } from "jsdom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { getGuideArticles } from "@/server/guides/guide-source";

import { ENV_JA, ENV_OPS, PROD_ORIGIN } from "./support/constants";
import { G_EN_ONLY, G_KO_ONLY, G_PAIR } from "./fixtures/guides";
import { pathOf, underPath } from "./support/paths";
import { pp } from "./support/public-urls";
import { resetRequestHost, setRequestHost } from "./support/request-host";
import { attempt, errorText, firstH1Text, llmsBody, mdLinks, metadataOf, renderOutcome, sitemapLocs, stubEnvs } from "./support/tc-helpers";

const mode = vi.hoisted(() => ({ fixture: false, released: true }));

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
// 044 의 마지막 단언만 표지를 닫는다.
vi.mock("@/server/seo/release", () => ({ isIndexingReleased: () => mode.released, SEO_INDEXING_ENV: "SEO_GEO_AEO_INDEXING" }));
// 043·044 는 글 픽스처 넷을 쓰고 040 은 실제 글 출처를 쓴다.
vi.mock("@/server/guides/guide-source", async (importOriginal) => {
  const real = await importOriginal<typeof import("@/server/guides/guide-source")>();
  const fixtures = (await import("./fixtures/guides")).guideSourceModule;
  return { ...real, getGuideArticles: () => (mode.fixture ? fixtures.getGuideArticles() : real.getGuideArticles()) };
});

beforeEach(() => {
  mode.fixture = false;
  mode.released = true;
  stubEnvs({ ...ENV_OPS, NEXT_PUBLIC_SITE_URL: PROD_ORIGIN });
  setRequestHost(PROD_ORIGIN);
});

afterEach(() => {
  mode.fixture = false;
  mode.released = true;
  vi.unstubAllEnvs();
  resetRequestHost();
});

/** 해설 글이 아직 없는 언어를 켠 설정이다. 중국어 간체 글을 넣으면 글이 없는 다른 언어로 바꾼다. */
const ENV_HANS = { ENABLED_LOCALES: "ko,en,ja,zh-hans" } as const;
const KEY = (name: string) => `ux.seo_geo_aeo.${name}`;

describe("글이 없는 언어를 더 켠 설정의 해설 글 이동", () => {
  it("TC-seo-geo-aeo-040 해설 글이 없는 중국어 간체를 더 켠 설정에서 중국어 간체 해설 글·목록 경로가 영어판으로 308 이동한다", async () => {
    const articles = getGuideArticles();
    const english = articles.find((a) => a.lang === "en");
    expect(english, "en 판이 있는 첫 글").toBeDefined();
    const slug = english?.slug ?? "none";
    const redirects = await attempt(() => import("@/server/guides/guide-redirects"));
    const config = await attempt(() => import("@/i18n/config"));
    const pathMod = await attempt(() => import("@/i18n/public-path"));
    for (const [name, mod] of [["guide-redirects", redirects], ["config", config], ["public-path", pathMod]] as const) {
      expect(mod.ok, `${name} 불러오기 ${mod.ok ? "" : errorText(mod.error)}`).toBe(true);
    }
    if (!redirects.ok || !config.ok || !pathMod.ok) return;

    stubEnvs({ ...ENV_HANS });
    expect(redirects.value.guideRedirectFor(`/zh-hans/guides/${slug}`, ENV_HANS), "글 이동").toEqual({ status: 308, location: `/en/guides/${slug}` });
    expect(redirects.value.guideRedirectFor("/zh-hans/guides", ENV_HANS), "목록 이동").toEqual({ status: 308, location: "/en/guides" });
    expect(redirects.value.guideRedirectFor(`/zh-hans/guides/${slug}/`, ENV_HANS), "끝 빗금 글 이동").toEqual({ status: 308, location: `/en/guides/${slug}` });

    const rules = redirects.value.buildGuideRedirects({ articles, enabled: config.value.enabledLocales(ENV_HANS) });
    expect(rules, "글 이동 규칙").toContainEqual({ source: `/zh-hans/guides/${slug}`, destination: `/en/guides/${slug}`, permanent: true });
    expect(rules, "목록 이동 규칙").toContainEqual({ source: "/zh-hans/guides", destination: "/en/guides", permanent: true });

    const article = await renderOutcome(PROD_ORIGIN + `/en/guides/${slug}`);
    expect(article.state, `이동한 글 렌더 ${article.error}`).toBe("ok");
    expect(firstH1Text(article.html), "이동한 글 첫 h1").toBe(english?.title);
    const list = await renderOutcome(`${PROD_ORIGIN}/en/guides`);
    expect(list.state, `이동한 목록 렌더 ${list.error}`).toBe("ok");
    const listTitle = new JSDOM(list.html).window.document.querySelector(`[data-ux-key="${KEY("02.page_title")}"]`)?.textContent?.trim();
    expect(listTitle, "이동한 목록 02.page_title").toBe("Guides");
    expect(pathMod.value.splitPublicPath(`/en/guides/${slug}`, ENV_HANS)?.locale, "이동 경로의 locale").toBe("en");

    const locs = await sitemapLocs();
    expect(locs.length, "사이트맵 항목 수").toBeGreaterThan(0);
    const llms = await llmsBody();
    expect(llms.length, "llms.txt 본문 길이").toBeGreaterThan(0);
    const languages: string[] = [];
    for (const a of articles) {
      const meta = await attempt(() => metadataOf(PROD_ORIGIN + pp(a.lang, `/guides/${a.slug}`)));
      languages.push(...Object.values(meta.ok ? (meta.value.alternates?.languages ?? {}) : {}).map(String));
    }
    expect(languages.length, "글 대체 주소 수").toBeGreaterThan(0);
    const underHans = (address: string) => underPath(pathOf(address), "/zh-hans/guides");
    expect(locs.filter(underHans), "사이트맵 안 /zh-hans/guides").toEqual([]);
    expect(mdLinks(llms).filter((l) => underHans(l.url)), "llms.txt 안 /zh-hans/guides").toEqual([]);
    expect(languages.filter(underHans), "대체 주소 안 /zh-hans/guides").toEqual([]);
  }, 300_000);
});

describe("한쪽 언어판만 있는 해설 글의 이동", () => {
  it("TC-seo-geo-aeo-043 한쪽 언어판만 있는 해설 글은 있는 언어판으로 308 이동한다", async () => {
    mode.fixture = true;
    const redirects = await attempt(() => import("@/server/guides/guide-redirects"));
    expect(redirects.ok, redirects.ok ? "" : errorText(redirects.error)).toBe(true);
    if (!redirects.ok) return;

    expect(redirects.value.guideRedirectFor("/en/guides/fixture-ko-only", ENV_OPS), "ko 단독을 en 주소로").toEqual({ status: 308, location: "/guides/fixture-ko-only" });
    expect(redirects.value.guideRedirectFor("/guides/fixture-en-only", ENV_OPS), "en 단독을 ko 주소로").toEqual({ status: 308, location: "/en/guides/fixture-en-only" });
    expect(redirects.value.guideRedirectFor("/ja/guides/fixture-ko-only", ENV_JA), "ko 단독을 ja 주소로").toEqual({ status: 308, location: "/guides/fixture-ko-only" });

    const articles = [G_PAIR.ko, G_KO_ONLY, G_PAIR.en, G_EN_ONLY];
    const opsRules = redirects.value.buildGuideRedirects({ articles, enabled: ["ko", "en"] });
    const jaRules = redirects.value.buildGuideRedirects({ articles, enabled: ["ko", "en", "ja"] });
    const wanted = [
      { source: "/en/guides/fixture-ko-only", destination: "/guides/fixture-ko-only", permanent: true },
      { source: "/guides/fixture-en-only", destination: "/en/guides/fixture-en-only", permanent: true },
    ];
    for (const rule of wanted) {
      expect(opsRules, `ENV_OPS 규칙 ${rule.source}`).toContainEqual(rule);
      expect(jaRules, `ENV_JA 규칙 ${rule.source}`).toContainEqual(rule);
    }
    expect(jaRules, "ENV_JA ja 규칙").toContainEqual({ source: "/ja/guides/fixture-ko-only", destination: "/guides/fixture-ko-only", permanent: true });

    const targets = [
      ["/guides/fixture-ko-only", G_KO_ONLY.title],
      ["/en/guides/fixture-en-only", G_EN_ONLY.title],
    ] as const;
    for (const [location, title] of targets) {
      const page = await renderOutcome(PROD_ORIGIN + location);
      expect(page.state, `${location} 렌더 ${page.error}`).toBe("ok");
      expect(firstH1Text(page.html), `${location} 첫 h1`).toBe(title);
    }

    const requests = ["/en/guides/fixture-ko-only", "/guides/fixture-en-only"];
    const locs = await sitemapLocs();
    expect(locs.length, "사이트맵 항목 수").toBeGreaterThan(0);
    const llms = await llmsBody();
    expect(llms.length, "llms.txt 본문 길이").toBeGreaterThan(0);
    const languages: string[] = [];
    for (const [location] of targets) {
      const meta = await attempt(() => metadataOf(PROD_ORIGIN + location));
      const values = Object.values(meta.ok ? (meta.value.alternates?.languages ?? {}) : {}).map(String);
      expect(values.length, `${location} 대체 주소 수`).toBeGreaterThan(0);
      languages.push(...values);
    }
    for (const request of requests) {
      expect(locs.filter((u) => pathOf(u) === request), `사이트맵 안 ${request}`).toEqual([]);
      expect(mdLinks(llms).filter((l) => pathOf(l.url) === request), `llms.txt 안 ${request}`).toEqual([]);
      expect(languages.filter((u) => pathOf(u) === request), `대체 주소 안 ${request}`).toEqual([]);
    }

    // 대조: 있는 언어판 주소는 사이트맵 loc 에 하나 있고 그 항목의 languages 에도 하나 있다.
    const control = `${PROD_ORIGIN}/en/guides/fixture-en-only`;
    const entries = await attempt(async () => (await import("@/app/sitemap")).default() as { url: string; alternates?: { languages?: Record<string, unknown> } }[]);
    expect(entries.ok, `사이트맵 호출 ${entries.ok ? "" : errorText(entries.error)}`).toBe(true);
    const listed = entries.ok ? entries.value : [];
    expect(listed.filter((e) => e.url === control), `사이트맵 loc 안 ${control}`).toHaveLength(1);
    const controlLanguages = Object.values(listed.find((e) => e.url === control)?.alternates?.languages ?? {}).map(String);
    expect(controlLanguages.filter((u) => u === control), `fixture-en-only 항목 languages 안 ${control}`).toHaveLength(1);
  }, 120_000);
});

type Judgment = "render" | "not_found" | `/${string}`;

const SLUGS = ["fixture-pair", "fixture-ko-only", "fixture-en-only", "no-such-guide", null] as const;
const SETTINGS = [
  ["['ko']", ["ko"]],
  ["['ko', 'en']", ["ko", "en"]],
  ["['ko', 'en', 'ja']", ["ko", "en", "ja"]],
] as const;
const ALL_LOCALES = ["ko", "en", "ja", "zh-hant", "zh-hans", "th", "vi", "id", "ar"] as const;

/** 켜진 언어 설정마다 켜진 언어의 slug 별 기대 판정이다. 순서는 SLUGS 와 같다. 켜지지 않은 언어는 모두 not_found 다. */
const EXPECTED: Record<string, Partial<Record<string, readonly Judgment[]>>> = {
  "['ko']": {
    ko: ["render", "render", "not_found", "not_found", "render"],
  },
  "['ko', 'en']": {
    ko: ["render", "render", "/en/guides/fixture-en-only", "not_found", "render"],
    en: ["render", "/guides/fixture-ko-only", "render", "not_found", "render"],
  },
  "['ko', 'en', 'ja']": {
    ko: ["render", "render", "/en/guides/fixture-en-only", "not_found", "render"],
    en: ["render", "/guides/fixture-ko-only", "render", "not_found", "render"],
    ja: ["/en/guides/fixture-pair", "/guides/fixture-ko-only", "/en/guides/fixture-en-only", "not_found", "/en/guides"],
  },
};

describe("언어판 판정 표", () => {
  it("TC-seo-geo-aeo-044 언어판 판정 함수가 켜진 언어 설정 × 언어 × 언어판 조합 전부에서 PRD 규칙과 같다", async () => {
    mode.fixture = true;
    const routing = await attempt(() => import("@/server/guides/guide-routing"));
    const redirects = await attempt(() => import("@/server/guides/guide-redirects"));
    for (const [name, mod] of [["guide-routing", routing], ["guide-redirects", redirects]] as const) {
      expect(mod.ok, `${name} 불러오기 ${mod.ok ? "" : errorText(mod.error)}`).toBe(true);
    }
    if (!routing.ok || !redirects.ok) return;

    const articles = [G_PAIR.ko, G_PAIR.en, G_KO_ONLY, G_EN_ONLY];
    const availability = routing.value.guideAvailability(articles);
    const problems: string[] = [];
    const redirectCounts: number[] = [];
    for (const [settingName, enabled] of SETTINGS) {
      let redirectJudgments = 0;
      for (const l of ALL_LOCALES) {
        SLUGS.forEach((slug, index) => {
          const expected: Judgment = (EXPECTED[settingName]?.[l]?.[index] ?? "not_found") as Judgment;
          const actual = routing.value.resolveGuideLocation(l, slug, availability, enabled);
          const actualText: Judgment = actual.kind === "redirect" ? (actual.to as Judgment) : actual.kind === "render" ? "render" : "not_found";
          if (actualText !== expected) problems.push(`${settingName} ${l} ${slug ?? "(목록)"}: ${actualText} (기대 ${expected})`);
          if (actual.kind === "redirect") {
            redirectJudgments += 1;
            if (actual.to.startsWith("/ko")) problems.push(`${settingName} ${l} ${slug ?? "(목록)"}: to 가 /ko 로 시작`);
          }
        });
      }
      redirectCounts.push(redirectJudgments);
      const rules = redirects.value.buildGuideRedirects({ articles, enabled });
      if (rules.length !== redirectJudgments) problems.push(`${settingName}: 규칙 수 ${rules.length} 와 redirect 판정 수 ${redirectJudgments} 가 다름`);
      if (new Set(rules.map((r) => r.source)).size !== rules.length) problems.push(`${settingName}: 규칙 source 가 겹침`);
    }
    expect(problems.slice(0, 12), `판정 어긋남 ${problems.length}건 (앞 12건)`).toEqual([]);
    expect(redirectCounts, "설정별 redirect 판정 수").toEqual([0, 2, 6]);

    expect(redirects.value.guideRedirectFor("/type/x", ENV_OPS), "/type/x").toBeNull();
    expect(redirects.value.guideRedirectFor("/guides/a/b", ENV_OPS), "/guides/a/b").toBeNull();

    mode.released = false;
    expect(redirects.value.guideRedirectsForConfig(ENV_JA), "표지가 닫혔을 때 설정 규칙").toEqual([]);
    for (const path of ["/ja/guides", "/ja/guides/fixture-pair", "/en/guides/fixture-ko-only"]) {
      expect(redirects.value.guideRedirectFor(path, ENV_JA), `표지가 닫혔을 때 ${path}`).toBeNull();
    }
  });
});
