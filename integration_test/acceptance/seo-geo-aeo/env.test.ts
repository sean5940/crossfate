// @vitest-environment node
/**
 * seo-geo-aeo 인수 테스트가 기대는 지원 모듈을 확인하는 파일이다.
 * 상수와 공개 주소 조립(pp·expectedPublicUrls), RFC 9309 robots 판정을 본다.
 */

import { JSDOM } from "jsdom";
import { afterEach, describe, expect, it, vi } from "vitest";

import { COMPARE_PATHS, OFF_LOCALES, OFF_LOCALES_JA, OTHER_ORIGIN, PROD_ORIGIN, ROBOTS_UAS, SYSTEM_PATHS, TYPE_NAMES, TYPE_SLUGS } from "./support/constants";
import { collectJsonLd } from "./support/json-ld";
import { HOME_MODULE, REST_MODULE, TYPE_MODULE, htmlLangOf, pageCall, renderLocaleLayout, renderUrl } from "./support/page-call";
import { expectedPublicUrls, pp } from "./support/public-urls";
import { resetRequestHost, setRequestHost } from "./support/request-host";
import { robotsAllows, robotsSitemaps } from "./support/robots";
import { robotsText, sitemapXml } from "./support/serialize";

// 루트 node_modules 에는 next 와 server-only 가 없고 apps/web 에만 있다. 대체 키는 apps/web 쪽 실제 파일 경로다.
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/node_modules/next/headers.js", async () => (await import("./support/request-host")).nextHeadersHostModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../open-to-unlock/support/page-env")).navigationHooks,
}));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/node_modules/next/og.js", async () => (await import("../open-to-unlock/support/page-env")).nextOgModule);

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

  it("env: 해설 글을 뺀 한국어 기대 주소는 46개이고 영어는 약관 없이 43개다", () => {
    const withoutGuides = (urls: string[]) => urls.filter((u) => !u.includes("/guides"));
    expect(withoutGuides(expectedPublicUrls(["ko"], []))).toHaveLength(46);
    expect(withoutGuides(expectedPublicUrls(["en"], []))).toHaveLength(43);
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

  it("env: 켜지지 않은 언어는 유형 항목 없이 홈·체계·비교만 낸다", () => {
    const urls = expectedPublicUrls(["ja"], []);
    expect(urls).toHaveLength(1 + 4 + 6);
    expect(urls).toContain(`${PROD_ORIGIN}/ja`);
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

  it("env: 표에 없는 경로와 조각이 모자란 경로는 나머지 조각을 담아 [...rest] 로 간다", () => {
    expect(pageCall(`${PROD_ORIGIN}/no-such/page`)).toEqual({ module: REST_MODULE, params: { locale: "ko", rest: ["no-such", "page"] } });
    expect(pageCall(`${PROD_ORIGIN}/type`)).toEqual({ module: REST_MODULE, params: { locale: "ko", rest: ["type"] } });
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
    const xml = sitemapXml([{ url: "https://a.example/" }]);

    expect(xml).toContain("<urlset");
    expect(xml).toContain("<loc>https://a.example/</loc>");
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
