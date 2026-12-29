// @vitest-environment node
/**
 * seo-geo-aeo 인수 테스트가 기대는 지원 모듈을 확인하는 파일이다.
 * 상수와 공개 주소 조립(pp·expectedPublicUrls), RFC 9309 robots 판정을 본다.
 */

import { existsSync, readFileSync } from "node:fs";
import { isAbsolute } from "node:path";

import { JSDOM } from "jsdom";
import { afterEach, describe, expect, it, vi } from "vitest";

import { COMPARE_PATHS, COMPARE_SLUGS, LEGAL_PATHS, N_CMP, N_SYS, OFF_LOCALES, OFF_LOCALES_JA, OTHER_ORIGIN, PROD_ORIGIN, ROBOTS_UAS, SYSTEM_PATHS, SYSTEM_SLUGS, TYPE_NAMES, TYPE_SLUGS } from "./support/constants";
import { collectJsonLd } from "./support/json-ld";
import { HOME_MODULE, REST_MODULE, TYPE_HUB_MODULE, TYPE_MODULE, htmlLangOf, pageCall, renderLocaleLayout, renderUrl } from "./support/page-call";
import { pathOf, privateLike, restOf, underPath } from "./support/paths";
import { CALENDAR_PATHS, DATE_TOOL_PATHS, LUNAR_PATHS, METHOD_PATHS, OMIKUJI_URL_EN, OMIKUJI_URL_KO, SONNAL_PATHS, TYPE_HUB_URL_EN, TYPE_HUB_URL_KO, expectedCount, expectedPublicUrls, hubCount, newyearCardCount, newyearDdiIndexCount, newyearEntryCount, newyearFamilyCount, newyearGreetingsCount, newyearTojeongCount, omikujiCount, pp, WHAT_TO_CALL_PATHS } from "./support/public-urls";
import { attempt } from "./support/tc-helpers";
import { resetRequestHost, setRequestHost } from "./support/request-host";
import { robotsAllows, robotsSitemaps } from "./support/robots";
import { resolveSitemap, robotsText, sitemapXml } from "./support/serialize";
import { GUIDE_FIXTURES, G_EN_ONLY, G_KO_ONLY, G_PAIR } from "./fixtures/guides";
import { addDays, AFTER_WEEKS, BASELINE_WEEKS, METRIC_PAIRS, RECORDS_BASELINE, RECORDS_OK, firstCommitOf } from "./fixtures/records";
import { SEED_INVITE_ID, SEED_MATCH_ID, SEED_RESULT_ID, recordPurchaseCalls, resetSeoStore, seoStoreModule } from "./fixtures/private-pages";
import { countingPayment, paymentAdapterModule, recordedPurchases, resetPayment, storedPurchases } from "./fixtures/payment-stub";
import copyFixtureConfig from "./fixtures/copy-fixture.config";
import { COPY_FIXTURE_ARTICLES, withCopyFixtures } from "./fixtures/copy-fixture.articles";
import { getGuideArticles } from "@/server/guides/guide-source";
import { GUIDE_SLUG_PATTERN } from "@/server/guides/guide-types";

// 루트 node_modules 에는 next 와 server-only 가 없고 apps/web 에만 있다. 대체 키는 apps/web 쪽 실제 파일 경로다.
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/node_modules/next/headers.js", async () => (await import("./support/request-host")).nextHeadersHostModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../open-to-unlock/support/page-env")).navigationHooks,
}));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/node_modules/next/og.js", async () => (await import("../open-to-unlock/support/page-env")).nextOgModule);
vi.mock("@/server/guides/guide-source", async () => (await import("./fixtures/guides")).guideSourceModule);

describe("env: 상수", () => {
  it("env: 유형 이름은 언어마다 32개이고 주소 조각에 중복이 없다", () => {
    expect(TYPE_NAMES.ko).toHaveLength(32);
    expect(TYPE_NAMES.en).toHaveLength(32);
    expect(new Set(TYPE_SLUGS.ko).size).toBe(32);
    expect(new Set(TYPE_SLUGS.en).size).toBe(32);
  });

  it("env: 영어 유형 이름의 공백은 하이픈이 되고 한국어 이름은 퍼센트 인코딩된다", () => {
    expect(TYPE_SLUGS.en[0]).toBe("Cloudstride-Hawk");
    expect(TYPE_SLUGS.ko[0]).toBe(encodeURIComponent("구름을-딛는-매"));
  });

  it("env: 꺼진 언어 목록은 일곱 개이고 ja 를 켜면 여섯 개가 남는다", () => {
    expect(OFF_LOCALES).toHaveLength(7);
    expect(OFF_LOCALES_JA).toHaveLength(6);
    expect(OFF_LOCALES_JA).not.toContain("ja");
  });

  it("env: 체계 4개·비교 6개·robots 판정 대상 10개를 담는다", () => {
    expect(SYSTEM_PATHS).toHaveLength(4);
    expect(COMPARE_PATHS).toHaveLength(6);
    expect(ROBOTS_UAS).toHaveLength(10);
  });
});

describe("env: 공개 경로 도우미", () => {
  it("env: 한국어 홈은 슬래시이고 영어 유형 경로에는 en 접두가 붙는다", () => {
    expect(pp("ko", "")).toBe("/");
    expect(pp("ko", "/type/x")).toBe("/type/x");
    expect(pp("en", "/type/x")).toBe("/en/type/x");
  });

  it("env: 한국어 기대 주소의 유형 항목은 32개이고 전체에 중복이 없다", () => {
    const urls = expectedPublicUrls(["ko"], []);
    expect(urls.filter((u) => u.includes("/type/"))).toHaveLength(32);
    expect(new Set(urls).size).toBe(urls.length);
  });

  it("env: 해설 글을 뺀 기대 주소는 띠별 신년 쪽 12개를 담아 한국어와 영어 모두 허브와 뽑기 화면과 날짜 화면 셋, 손 없는 날 쪽 열넷, 신년 입구와 띠별 모음, 연하장, 인사말 쪽, 가족 띠 화면, 제야의 종, 2027년 소개, 2027년 달력을 더해 88개이고 한국어는 나이표 묶음 열다섯과 신살 열셋과 환갑과 정월대보름과 설날과 윷놀이와 제사 쪽 셋과 절기 쪽과 입춘 쪽과 육십갑자 쪽이, 영어는 한국 이름 둘과 서로 부르는 말이 더 있고 지방 쓰는 법과 계산 방법 쪽과 음력 변환 쪽과 띠 순서 쪽과 네 나라의 조심하는 해 쪽과 띠 궁합 열셋과 두 생일 궁합과 이름 궁합과 토정비결 조견표는 둘 다 있다", () => {
    const withoutGuides = (urls: string[]) => urls.filter((u) => !u.includes("/guides"));
    expect(withoutGuides(expectedPublicUrls(["ko"], []))).toHaveLength(144);
    expect(withoutGuides(expectedPublicUrls(["en"], []))).toHaveLength(109);
  });

  it("env: 유형 허브 주소는 한국어와 영어 기대 주소에 한 건씩이고 화면이 없는 언어에는 없다", () => {
    expect(expectedPublicUrls(["ko"], []).filter((u) => u === TYPE_HUB_URL_KO)).toHaveLength(1);
    expect(expectedPublicUrls(["en"], []).filter((u) => u.endsWith("/type"))).toEqual([TYPE_HUB_URL_EN]);
    expect(hubCount("ja")).toBe(0);
    expect(TYPE_HUB_URL_KO).toBe(`${PROD_ORIGIN}/type`);
  });

  it("env: 뽑기 화면 주소는 한국어와 영어 기대 주소에 한 건씩 있고 화면이 없는 언어에는 없다", () => {
    expect(expectedPublicUrls(["ko"], []).filter((u) => u === OMIKUJI_URL_KO)).toHaveLength(1);
    expect(expectedPublicUrls(["en"], []).filter((u) => u.endsWith("/santong"))).toEqual([OMIKUJI_URL_EN]);
    expect(OMIKUJI_URL_KO).toBe(`${PROD_ORIGIN}/santong`);
    expect(OMIKUJI_URL_EN).toBe(`${PROD_ORIGIN}/en/santong`);
    expect(omikujiCount("ko")).toBe(1);
    expect(omikujiCount("en")).toBe(1);
    expect(omikujiCount("ja")).toBe(0);
  });

  it("env: 만세력·오늘의 일진·택일 주소는 한국어와 영어 기대 주소에 한 건씩이다", () => {
    const isDateTool = (u: string) => /\/(manse|iljin|taekil)$/.test(u);
    expect(expectedPublicUrls(["ko"], []).filter(isDateTool)).toEqual([
      `${PROD_ORIGIN}/manse`,
      `${PROD_ORIGIN}/iljin`,
      `${PROD_ORIGIN}/taekil`,
    ]);
    expect(expectedPublicUrls(["en"], []).filter(isDateTool)).toEqual([
      `${PROD_ORIGIN}/en/manse`,
      `${PROD_ORIGIN}/en/iljin`,
      `${PROD_ORIGIN}/en/taekil`,
    ]);
  });

  it("env: 손 없는 날 주소는 한국어와 영어 기대 주소에 열넷씩이다", () => {
    const isSonnal = (u: string) => u.includes("/taekil/sonnal");
    expect(expectedPublicUrls(["ko"], []).filter(isSonnal)).toHaveLength(14);
    expect(expectedPublicUrls(["en"], []).filter(isSonnal)).toHaveLength(14);
  });

  it("env: 언어별 기대 주소 수는 expectedCount 와 같고 글 출처 대역의 글 수만큼 늘어난다", () => {
    for (const l of ["ko", "en"]) {
      expect(expectedPublicUrls([l]), l).toHaveLength(expectedCount(l));
    }
    expect(expectedCount("ko")).toBe(1 + N_SYS + N_CMP + 32 + 12 + LEGAL_PATHS.ko!.length + 1 + 2 + hubCount("ko") + omikujiCount("ko") + DATE_TOOL_PATHS.length + SONNAL_PATHS.length + CALENDAR_PATHS.length + newyearEntryCount("ko") + newyearDdiIndexCount("ko") + newyearCardCount("ko") + newyearGreetingsCount("ko") + newyearTojeongCount("ko") + newyearFamilyCount("ko") + 1 + 16 + 13 + METHOD_PATHS.length + LUNAR_PATHS.length + 1 + 1 + 13 + 1 + 1 + 1 + 1 + 1 + 4 + 2 + 1 + 1);
    expect(expectedCount("en")).toBe(1 + N_SYS + N_CMP + 32 + 12 + 3 + 1 + 2 + hubCount("en") + omikujiCount("en") + DATE_TOOL_PATHS.length + SONNAL_PATHS.length + CALENDAR_PATHS.length + newyearEntryCount("en") + newyearDdiIndexCount("en") + newyearCardCount("en") + newyearGreetingsCount("en") + newyearTojeongCount("en") + newyearFamilyCount("en") + 1 + 1 + 2 + METHOD_PATHS.length + LUNAR_PATHS.length + 1 + 1 + 13 + 1 + 1 + 1 + WHAT_TO_CALL_PATHS.length);
    expect(expectedCount("ja")).toBe(1 + N_SYS + N_CMP + 32 + DATE_TOOL_PATHS.length + SONNAL_PATHS.length + CALENDAR_PATHS.length + METHOD_PATHS.length + LUNAR_PATHS.length + 1);
  });

  it("env: 해설 글 목록과 그 언어 글만 기대 주소에 더해진다", () => {
    const article = (slug: string, lang: "ko" | "en") => ({
      slug,
      lang,
      title: "",
      summary: "",
      shortAnswer: "",
      targetQuery: "",
      datePublished: "",
      dateModified: "",
      body: [],
    });
    const urls = expectedPublicUrls(["ko", "en"], [article("a", "ko"), article("b", "en")]);
    expect(urls).toContain(`${PROD_ORIGIN}/guides/a`);
    expect(urls).not.toContain(`${PROD_ORIGIN}/guides/b`);
    expect(urls).toContain(`${PROD_ORIGIN}/en/guides/b`);
    expect(urls).toContain(`${PROD_ORIGIN}/en/guides`);
  });

  it("env: 유형·글이 없는 언어는 홈·체계·비교와 날짜 도구·손 없는 날·2027년 달력·계산 방법·음력 변환·지방 쓰는 법만 낸다", () => {
    const urls = expectedPublicUrls(["ja"], []);
    expect(urls).toHaveLength(1 + 4 + 6 + 3 + 14 + 1 + METHOD_PATHS.length + LUNAR_PATHS.length + 1);
    expect(urls).toContain(`${PROD_ORIGIN}/ja`);
  });
});

describe("env: slug 목록", () => {
  it("env: publicPageSlugs 는 유형(ko)·체계·비교 목록과 차례까지 같고 유형은 32개다", async () => {
    const mod = await attempt(() => import("@/server/seo/public-pages"));
    expect(mod.ok, "public-pages 불러오기").toBe(true);
    if (!mod.ok) return;

    expect(mod.value.publicPageSlugs("type")).toEqual(TYPE_SLUGS.ko);
    expect(mod.value.publicPageSlugs("system")).toEqual(SYSTEM_SLUGS);
    expect(mod.value.publicPageSlugs("compare")).toEqual(COMPARE_SLUGS);
    expect(TYPE_SLUGS.ko).toHaveLength(32);
    expect(N_SYS).toBeGreaterThan(0);
    expect(N_CMP).toBeGreaterThan(0);
  });

  it("env: slug 목록 상수는 기존 slug 목록 모듈에서 직접 읽은 값이라 각 언어 유형 slug 가 32개씩 겹치지 않는다", () => {
    for (const l of ["ko", "en"] as const) {
      expect(TYPE_SLUGS[l], l).toHaveLength(32);
      expect(new Set(TYPE_SLUGS[l]).size, l).toBe(32);
    }
    expect(new Set(SYSTEM_SLUGS).size).toBe(N_SYS);
    expect(new Set(COMPARE_SLUGS).size).toBe(N_CMP);
  });
});

describe("env: 경로 비교 도우미", () => {
  it("env: pathOf 는 호스트와 쿼리를 떼고 끝 슬래시 하나만 뗀다", () => {
    expect(pathOf(`${PROD_ORIGIN}/en/guides/`)).toBe("/en/guides");
    expect(pathOf("/en/guides?x=1")).toBe("/en/guides");
    expect(pathOf(`${PROD_ORIGIN}/`)).toBe("/");
  });

  it("env: underPath 는 같은 경로이거나 base 뒤 슬래시로 이어질 때만 참이다", () => {
    expect(underPath("/result", "/result")).toBe(true);
    expect(underPath("/result/x", "/result")).toBe(true);
    expect(underPath("/results", "/result")).toBe(false);
  });

  it("env: restOf 는 ko 가 아닌 지원 언어 조각만 떼고 privateLike 는 그 나머지의 첫 조각으로 가른다", () => {
    expect(restOf("/en/result/x")).toBe("/result/x");
    expect(restOf("/en")).toBe("/");
    expect(restOf("/ko/result/x")).toBe("/ko/result/x");
    expect(privateLike("/en/result/x")).toBe(true);
    expect(privateLike("/match/x")).toBe(true);
    expect(privateLike("/match")).toBe(false);
    expect(privateLike("/en/match")).toBe(false);
    expect(privateLike("/en/guides/result-x")).toBe(false);
    expect(privateLike("/ko/result/x")).toBe(false);
  });
});

describe("env: robotsAllows", () => {
  it("env: 이름이 맞는 묶음이 있으면 * 묶음보다 그것을 따른다", () => {
    const text = "User-agent: *\nDisallow: /\n\nUser-agent: GPTBot\nAllow: /\n";
    expect(robotsAllows(text, "gptbot", "/guides")).toBe(true);
    expect(robotsAllows(text, "Googlebot", "/guides")).toBe(false);
  });

  it("env: 더 긴 접두 규칙이 이긴다", () => {
    const text = "User-agent: *\nDisallow: /a\nAllow: /a/b\n";
    expect(robotsAllows(text, "*", "/a/b/c")).toBe(true);
    expect(robotsAllows(text, "*", "/a/x")).toBe(false);
  });

  it("env: 접두 길이가 같으면 Allow 가 이긴다", () => {
    const text = "User-agent: *\nDisallow: /x\nAllow: /x\n";
    expect(robotsAllows(text, "*", "/x/y")).toBe(true);
  });

  it("env: 빈 Disallow 이거나 규칙 없는 묶음은 전부 허용한다", () => {
    expect(robotsAllows("User-agent: *\nDisallow:\n", "*", "/anything")).toBe(true);
    expect(robotsAllows("User-agent: *\n", "*", "/anything")).toBe(true);
  });

  it("env: 연속한 User-agent 줄은 한 묶음이고 Sitemap 줄은 판정에서 빠진다", () => {
    const text = "User-agent: GPTBot\nUser-agent: CCBot\nDisallow: /p\nSitemap: https://a.example/sitemap.xml\n";
    expect(robotsAllows(text, "CCBot", "/p/1")).toBe(false);
    expect(robotsAllows(text, "GPTBot", "/p/1")).toBe(false);
    expect(robotsSitemaps(text)).toEqual(["https://a.example/sitemap.xml"]);
  });
});

describe("env: robotsAllows 패턴", () => {
  it("env: Disallow 끝의 $ 는 경로 끝에서만 막고 뒤에 쿼리가 붙으면 허용한다", () => {
    const text = "User-agent: *\nDisallow: /*.json$\n";
    expect(robotsAllows(text, "*", "/a.json")).toBe(false);
    expect(robotsAllows(text, "*", "/a.json?x")).toBe(true);
  });

  it("env: Allow 의 * 는 아무 글자열과 맞고 더 긴 규칙이 Disallow 를 이긴다", () => {
    const text = "User-agent: *\nDisallow: /p\nAllow: /p*q\n";
    expect(robotsAllows(text, "*", "/pxyzq")).toBe(true);
    expect(robotsAllows(text, "*", "/pxyz")).toBe(false);
  });

  it("env: 규칙 길이는 * 를 포함한 글자 수라 더 긴 Disallow 가 짧은 Allow 를 이긴다", () => {
    const text = "User-agent: *\nAllow: /a*\nDisallow: /a*c\n";
    expect(robotsAllows(text, "*", "/abc")).toBe(false);
  });
});

describe("env: 페이지 호출 표", () => {
  it("env: 운영 주소의 루트는 홈 모듈과 ko 매개변수로 풀린다", () => {
    expect(pageCall(`${PROD_ORIGIN}/`)).toEqual({ module: HOME_MODULE, params: { locale: "ko" } });
  });

  it("env: 영어 접두가 붙은 유형 주소는 유형 모듈과 en·slug 매개변수로 풀린다", () => {
    expect(pageCall(`${PROD_ORIGIN}/en/type/x`)).toEqual({ module: TYPE_MODULE, params: { locale: "en", slug: "x" } });
  });

  it("env: 다른 호스트여도 경로가 같으면 같은 결과다", () => {
    expect(pageCall(`${OTHER_ORIGIN}/en/type/x`)).toEqual(pageCall(`${PROD_ORIGIN}/en/type/x`));
  });

  it("env: 표에 없는 경로는 나머지 조각을 담아 [...rest] 로 간다", () => {
    expect(pageCall(`${PROD_ORIGIN}/no-such/page`)).toEqual({ module: REST_MODULE, params: { locale: "ko", rest: ["no-such", "page"] } });
  });

  it("env: 슬러그 없는 /type 주소는 유형 허브 모듈과 ko 매개변수로 풀린다", () => {
    expect(pageCall(`${PROD_ORIGIN}/type`)).toEqual({ module: TYPE_HUB_MODULE, params: { locale: "ko" } });
  });

  it("env: 뽑기 주소는 뽑기 모듈과 ko 매개변수로 풀린다", () => {
    const { module, params } = pageCall(`${PROD_ORIGIN}/santong`);
    expect(module.endsWith("/santong/page.tsx")).toBe(true);
    expect(params).toEqual({ locale: "ko" });
  });

  it("env: ja 접두 목록 주소는 guides 목록 모듈과 ja 매개변수로 풀린다", () => {
    const { module, params } = pageCall(`${PROD_ORIGIN}/ja/guides`);
    expect(module.endsWith("/guides/page.tsx")).toBe(true);
    expect(params).toEqual({ locale: "ja" });
  });
});

describe("env: 페이지 렌더", () => {
  afterEach(resetRequestHost);

  it("env: 유형 페이지를 ko 로 렌더하면 h1 에 그 유형 이름이 나온다", async () => {
    setRequestHost(PROD_ORIGIN);
    const name = TYPE_NAMES.ko[0] ?? "";

    const { status, html } = await renderUrl(`${PROD_ORIGIN}/type/${TYPE_SLUGS.ko[0]}`);

    expect(status).toBe(200);
    const dom = new JSDOM(html ?? "");
    expect(dom.window.document.querySelector("h1")?.textContent).toBe(name);
    dom.window.close();
  });

  it("env: 맞는 경로가 없는 주소를 [...rest] 로 부르면 404 로 판정한다", async () => {
    setRequestHost(PROD_ORIGIN);

    const rendered = await renderUrl(`${PROD_ORIGIN}/no-such/page`);

    expect(rendered).toEqual({ status: 404, html: null });
  });

  it("env: 레이아웃을 ko 로 렌더하면 html 요소 lang 이 ko 다", async () => {
    setRequestHost(PROD_ORIGIN);

    const { html } = await renderLocaleLayout("ko");

    expect(htmlLangOf(html ?? "")).toBe("ko");
  });
});

describe("env: 호스트 대체", () => {
  afterEach(resetRequestHost);

  it("env: setRequestHost 로 정한 호스트가 Host 와 X-Forwarded-Host 로 나오고 초기화하면 비어 있다", async () => {
    const { headers } = await import("@/node_modules/next/headers.js");

    setRequestHost(OTHER_ORIGIN);
    const set = await headers();
    resetRequestHost();
    const cleared = await headers();

    expect(set.get("host")).toBe("preview.crossfate-staging.example");
    expect(set.get("x-forwarded-host")).toBe("preview.crossfate-staging.example");
    expect(cleared.get("host")).toBeNull();
  });
});

describe("env: 직렬화·JSON-LD", () => {
  it("env: 사이트맵 항목 하나를 직렬화하면 urlset 과 그 주소가 나온다", () => {
    const xml = resolveSitemap([{ url: "https://a.example/" }]);

    expect(xml).toContain("<urlset");
    expect(xml).toContain("<loc>https://a.example/</loc>");
    expect(sitemapXml([{ url: "https://a.example/" }])).toBe(xml);
  });

  it("env: robots 객체를 직렬화하면 막은 경로와 Sitemap 줄이 나온다", () => {
    const text = robotsText({ rules: { userAgent: "*", disallow: "/result/" }, sitemap: "https://a.example/sitemap.xml" });

    expect(robotsAllows(text, "*", "/result/x")).toBe(false);
    expect(robotsSitemaps(text)).toEqual(["https://a.example/sitemap.xml"]);
  });

  it("env: JSON-LD 스크립트마다 원문과 파싱 값을 문서 순서대로 낸다", () => {
    const html = '<html><head><script type="application/ld+json">{"@type":"A"}</script><script type="application/ld+json"> {"@type":"B"} </script></head></html>';

    const blocks = collectJsonLd(html);

    expect(blocks.map((b) => b.value)).toEqual([{ "@type": "A" }, { "@type": "B" }]);
    expect(blocks[1]?.raw).toBe(' {"@type":"B"} ');
  });

  it("env: JSON-LD 본문이 JSON 이 아니면 던진다", () => {
    const html = '<script type="application/ld+json">{oops</script>';

    expect(() => collectJsonLd(html)).toThrow();
  });
});

describe("env: 해설 글 픽스처", () => {
  it("env: guide-source 를 대체하면 getGuideArticles 가 ko 쌍·en 쌍·ko 단독·en 단독 넷을 낸다", () => {
    const articles = getGuideArticles();

    expect(articles.map((a) => `${a.slug}:${a.lang}`)).toEqual([
      "fixture-pair:ko",
      "fixture-pair:en",
      "fixture-ko-only:ko",
      "fixture-en-only:en",
    ]);
    expect(articles).toEqual(GUIDE_FIXTURES);
  });

  it("env: 네 글의 slug 는 패턴에 맞고 title 이 targetQuery 를 담으며 title·summary·shortAnswer 가 모두 다르다", () => {
    for (const article of GUIDE_FIXTURES) {
      expect(article.slug).toMatch(GUIDE_SLUG_PATTERN);
      expect(article.title).toContain(article.targetQuery);
    }
    for (const field of ["title", "summary", "shortAnswer"] as const) {
      expect(new Set(GUIDE_FIXTURES.map((a) => a[field])).size).toBe(4);
    }
    expect(new Set(GUIDE_FIXTURES.flatMap((a) => [a.title, a.summary, a.shortAnswer])).size).toBe(12);
  });

  it("env: 쌍 글은 두 언어 모두 제목·문단·비교·문단 순서이고 비교 행이 둘이며 단독 글에는 비교가 없다", () => {
    for (const lang of ["ko", "en"] as const) {
      expect(G_PAIR[lang].body.map((b) => b.kind)).toEqual(["heading", "paragraph", "compare", "paragraph"]);
      const compare = G_PAIR[lang].body[2];
      expect(compare?.kind === "compare" ? compare.rows : []).toHaveLength(2);
    }
    expect(G_KO_ONLY.body.some((b) => b.kind === "compare")).toBe(false);
    expect(G_EN_ONLY.body.some((b) => b.kind === "compare")).toBe(false);
  });

  it("env: 네 글의 발행일은 2026-11-02 이고 수정일은 2026-11-09 다", () => {
    expect(GUIDE_FIXTURES.map((a) => [a.datePublished, a.dateModified])).toEqual(Array(4).fill(["2026-11-02", "2026-11-09"]));
  });
});

describe("env: 운영 기록 픽스처", () => {
  const dayOfWeek = (date: string) => new Date(`${date}T00:00:00Z`).getUTCDay();

  it("env: 기준 네 주와 배포 뒤 네 주의 시작일과 2026-10-12 는 모두 월요일이다", () => {
    for (const date of [...BASELINE_WEEKS, ...AFTER_WEEKS, "2026-10-12"]) {
      expect(dayOfWeek(date), date).toBe(1);
    }
  });

  it("env: 주별 값의 주 시작일은 기준 4주와 배포 뒤 4주뿐이고 측정일은 다음 주 월요일이다", () => {
    const weeks = new Set(RECORDS_OK.weekly.map((r) => r.weekStart));
    expect([...weeks].sort()).toEqual([...BASELINE_WEEKS, ...AFTER_WEEKS]);
    expect(RECORDS_OK.weekly).toHaveLength(METRIC_PAIRS.length * 8);
    for (const row of RECORDS_OK.weekly) {
      expect(row.measuredOn).toBe(addDays(row.weekStart, 7));
      expect(row.weekEnd).toBe(addDays(row.weekStart, 6));
      expect(dayOfWeek(row.measuredOn)).toBe(1);
    }
  });

  it("env: 평균 행은 지표마다 기준 3.75·배포 뒤 12 이고 AI 인용은 2·5 이다", () => {
    const average = (metric: string, instrument: string, phase: string) =>
      RECORDS_OK.averages.find((r) => r.metric === metric && r.instrument === instrument && r.phase === phase)?.average;

    expect(RECORDS_OK.averages).toHaveLength(METRIC_PAIRS.length * 2);
    expect(average("ai_cited_queries", "ai_citation_check", "baseline")).toBe(2);
    expect(average("ai_cited_queries", "ai_citation_check", "after")).toBe(5);
    expect(average("indexed_pages", "google_search_console", "baseline")).toBe(3.75);
    expect(average("indexed_pages", "google_search_console", "after")).toBe(12);
  });

  it("env: AI 인용 행은 여덟 주 곱하기 40 이고 askedOn 은 그 주 수요일이다", () => {
    expect(RECORDS_OK.citations).toHaveLength(320);
    for (const week of [...BASELINE_WEEKS, ...AFTER_WEEKS]) {
      const rows = RECORDS_OK.citations.filter((r) => r.weekStart === week);
      expect(rows, week).toHaveLength(40);
      expect(new Set(rows.map((r) => r.engine))).toEqual(new Set(["chatgpt", "perplexity"]));
      expect(new Set(rows.map((r) => r.askedOn))).toEqual(new Set([addDays(week, 2)]));
      expect(dayOfWeek(addDays(week, 2))).toBe(3);
    }
  });

  it("env: 예로 답한 서로 다른 검색어 수가 그 주 ai_cited_queries 값과 같고 예 행만 글 주소를 가진다", () => {
    for (const row of RECORDS_OK.weekly.filter((r) => r.metric === "ai_cited_queries")) {
      const cited = RECORDS_OK.citations.filter((r) => r.weekStart === row.weekStart && r.cited === "예");
      expect(new Set(cited.map((r) => r.query)).size, row.weekStart).toBe(row.value);
      expect(cited.every((r) => r.citedRef.startsWith(`${PROD_ORIGIN}/`))).toBe(true);
    }
    expect(RECORDS_OK.citations.filter((r) => r.cited !== "예").every((r) => r.citedRef === "")).toBe(true);
  });

  it("env: 이어짐 행은 배포 뒤 네 주이고 셋째 주만 볼 수 없음이다", () => {
    expect(RECORDS_OK.funnel.map((r) => r.weekStart)).toEqual([...AFTER_WEEKS]);
    expect(RECORDS_OK.funnel.map((r) => r.resultFromBirthInput)).toEqual([5, 6, "볼 수 없음", 8]);
    expect(RECORDS_OK.funnel[2]?.screens).toBe("Web Analytics › Referrers");
  });

  it("env: 검색어 조사는 20행이고 질문 문장이 모두 다르며 영어 유입은 0·1·2·1 이다", () => {
    expect(RECORDS_OK.queries).toHaveLength(20);
    expect(new Set(RECORDS_OK.queries.map((r) => r.targetQuery)).size).toBe(20);
    expect(RECORDS_OK.queries.every((r) => r.source !== "" && r.researchedOn === "2026-10-26")).toBe(true);
    expect(RECORDS_OK.englishVisits.map((r) => r.value)).toEqual([0, 1, 2, 1]);
    expect(firstCommitOf()).toBe("2026-10-27");
  });

  it("env: 기준 단계 기록은 RECORDS_OK 에서 배포 뒤 값·판정·영어 기록만 뺀 것이다", () => {
    expect(RECORDS_BASELINE.deploys).toEqual(RECORDS_OK.deploys);
    expect(RECORDS_BASELINE.tools).toEqual(RECORDS_OK.tools);
    expect(RECORDS_BASELINE.queries).toEqual(RECORDS_OK.queries);
    expect(new Set(RECORDS_BASELINE.weekly.map((r) => r.weekStart))).toEqual(new Set(BASELINE_WEEKS));
    expect(RECORDS_BASELINE.averages.every((r) => r.phase === "baseline")).toBe(true);
    expect(RECORDS_BASELINE.citations).toHaveLength(4 * 40);
    expect(new Set(RECORDS_BASELINE.citations.map((r) => r.weekStart))).toEqual(new Set(BASELINE_WEEKS));
    expect(RECORDS_BASELINE.funnel).toHaveLength(0);
    expect(RECORDS_BASELINE.judgments).toHaveLength(0);
    expect(RECORDS_BASELINE.englishVisits).toHaveLength(0);
  });

  it("env: 배포 행은 이름·언어 칸을 갖고 영어 판정은 한 객체이며 지표 여섯 쌍마다 판정 행이 있다", () => {
    expect(RECORDS_OK.deploys.map((d) => [d.name, d.locales])).toEqual([
      ["A", "ko"],
      ["B", "ko,en"],
    ]);
    expect(RECORDS_OK.tools.map((t) => [t.tool, t.verification])).toEqual([
      ["google_search_console", "확인됨"],
      ["naver_search_advisor", "확인됨"],
    ]);
    expect(RECORDS_OK.robotsMatch).toBeNull();
    expect(RECORDS_OK.englishJudgment).toMatchObject({ afterAverage: 1, judgment: "성공", judgedOn: "2027-03-09" });
    expect(RECORDS_OK.judgments.map((j) => [j.metric, j.instrument])).toEqual(METRIC_PAIRS.map((p) => [p.metric, p.instrument]));
    expect(RECORDS_BASELINE.englishJudgment).toBeNull();
  });
});

describe("env: 비공개 페이지 시드와 결제 대역", () => {
  afterEach(resetPayment);

  it("env: 시드 id 세 개는 조회되고 그 밖의 id 는 null 이다", async () => {
    resetSeoStore();
    const store = seoStoreModule.store();

    expect((await store.getReading(SEED_RESULT_ID))?.id).toBe(SEED_RESULT_ID);
    expect((await store.getReading(SEED_INVITE_ID))?.id).toBe(SEED_INVITE_ID);
    expect((await store.getMatch(SEED_MATCH_ID))?.a).toBe(SEED_RESULT_ID);
    expect(await store.getReading("nope")).toBeNull();
    expect(await store.getMatch("nope")).toBeNull();
  });

  it("env: r-seo 와 m-seo 에는 결제 확인된 구매가 없다", async () => {
    resetSeoStore();
    const store = seoStoreModule.store();

    expect(await store.findPurchase("luck-deep", SEED_RESULT_ID)).toBeNull();
    expect(await store.findPurchase("match-deep", SEED_MATCH_ID)).toBeNull();
  });

  it("env: 결제 대역은 요청 값 생성 0회·새 구매 기록 0건으로 시작하고 prepare 를 부르면 1회가 된다", async () => {
    resetSeoStore();
    resetPayment();

    expect(paymentAdapterModule.paymentAdapter().prepareCalls()).toBe(0);
    expect(recordedPurchases()).toBe(0);
    expect(await storedPurchases()).toBe(0);

    await paymentAdapterModule.paymentAdapter().prepare();
    await seoStoreModule.store().recordPurchase("luck-deep", SEED_RESULT_ID, null, false);

    expect(paymentAdapterModule.paymentAdapter().prepareCalls()).toBe(1);
    expect(recordPurchaseCalls()).toBe(1);
    expect(countingPayment().prepareCalls()).toBe(0);
  });
});

describe("env: 문구 픽스처 설정", () => {
  const setupFile = new URL("./fixtures/copy-fixture.setup.ts", import.meta.url);

  it("env: 설정은 apps/web 을 root 로 두고 별칭 @ 를 같은 경로로 풀며 setup 파일이 실재한다", () => {
    const root = copyFixtureConfig.root as string;
    const setupFiles = copyFixtureConfig.test?.setupFiles as string[];

    expect(isAbsolute(root)).toBe(true);
    expect(root.endsWith("/apps/web")).toBe(true);
    expect(existsSync(`${root}/server/guides`)).toBe(true);
    expect((copyFixtureConfig.resolve?.alias as Record<string, string>)["@"]).toBe(root);
    expect(setupFiles).toHaveLength(1);
    expect(existsSync(setupFiles[0] as string)).toBe(true);
    expect(setupFiles[0]).toBe(setupFile.pathname);
  });

  it("env: 설정은 문구 시험 파일 하나만 수집한다", () => {
    expect(copyFixtureConfig.test?.include).toEqual(["server/guides/__tests__/guide-copy.test.ts"]);
  });

  it("env: setup 파일은 guide-source 를 withCopyFixtures 로 대체하는 vi.mock 을 건다", () => {
    const text = readFileSync(setupFile, "utf8");

    expect(text).toContain('vi.mock("@/server/guides/guide-source"');
    expect(text).toContain("withCopyFixtures");
  });

  it("env: withCopyFixtures 는 실제 글 뒤에 시험 글 둘을 순서대로 이어 붙이고 나머지 내보내기는 그대로 둔다", () => {
    const real = { getGuideArticles: () => [G_KO_ONLY], marker: "kept" };

    const merged = withCopyFixtures(real);

    expect(merged.getGuideArticles().map((a) => a.slug)).toEqual(["fixture-ko-only", "copy-fixture-clean", "copy-fixture-violation"]);
    expect(merged.marker).toBe("kept");
    expect(withCopyFixtures({ getGuideArticles: () => [] }).getGuideArticles()).toEqual(COPY_FIXTURE_ARTICLES);
  });

  it("env: 시험 글 둘은 slug 패턴을 지키고 금지어 체계는 violation 글에만 있다", () => {
    const [clean, violation] = COPY_FIXTURE_ARTICLES;
    const textOf = (a: typeof clean) => JSON.stringify(a);

    expect(COPY_FIXTURE_ARTICLES.every((a) => GUIDE_SLUG_PATTERN.test(a.slug))).toBe(true);
    expect(textOf(clean)).not.toContain("체계");
    expect(textOf(violation)).toContain("체계");
  });

  it("env: 설정과 setup 파일 이름은 vitest 기본 수집 패턴과 설정 자동 탐색에 걸리지 않는다", () => {
    const names = ["copy-fixture.config.ts", "copy-fixture.setup.ts", "copy-fixture.articles.ts"];

    for (const name of names) {
      expect(/\.(test|spec)\.[cm]?[jt]sx?$/.test(name)).toBe(false);
      expect(/^vitest\.(config|workspace)\./.test(name)).toBe(false);
    }
  });
});
