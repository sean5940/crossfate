// @vitest-environment node
/**
 * 페이지별 JSON-LD 인수 테스트: 홈 WebSite·Organization(011), FAQPage(012), 해설 글 Article(013), 유형·체계 해설·비교 WebPage(014).
 */

import { isDeepStrictEqual } from "node:util";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { getGuideArticles } from "@/server/guides/guide-source";

import { COMPARE_PATHS, ENV_OPS, PROD_ORIGIN, SYSTEM_PATHS, TYPE_SLUGS } from "./support/constants";
import { renderUrl } from "./support/page-call";
import { pp } from "./support/public-urls";
import { resetRequestHost, setRequestHost } from "./support/request-host";
import { attempt, blockType, errorText, firstH1Text, jsonLdValues, metadataOf, stubEnvs, textsOf } from "./support/tc-helpers";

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

beforeEach(() => {
  stubEnvs({ ...ENV_OPS, NEXT_PUBLIC_SITE_URL: PROD_ORIGIN });
  setRequestHost(PROD_ORIGIN);
});

afterEach(() => {
  vi.unstubAllEnvs();
  resetRequestHost();
});

type Locale = "ko" | "en";
const LOCALES: readonly Locale[] = ["ko", "en"];

/** 화면의 FAQ 질문·답 요소 선택자다. 홈이 `details` 안에 `summary`(질문)와 `p`(답)를 둔다. */
const FAQ_QUESTION_SELECTOR = "details > summary";
const FAQ_ANSWER_SELECTOR = "details > p";
/** FAQ 를 보이는 공개 페이지다. 지금은 홈 하나뿐이다. */
const FAQ_PAGE_PATHS = [pp("ko", ""), pp("en", "")];

const ORGANIZATION = (origin: string) => ({
  "@type": "Organization",
  "@id": `${origin}/#organization`,
  name: "crossfate",
  url: `${origin}/`,
});

interface Rendered {
  html: string;
  blocks: Record<string, unknown>[];
  /** 렌더에 실패하면 이유다. 성공이면 빈 문자열이다. */
  error: string;
}

async function renderBlocks(url: string): Promise<Rendered> {
  const page = await attempt(() => renderUrl(url));
  if (!page.ok) return { html: "", blocks: [], error: errorText(page.error) };
  if (page.value.html === null) return { html: "", blocks: [], error: "404" };
  return { html: page.value.html, blocks: jsonLdValues(page.value.html), error: "" };
}

/** 어긋난 항목을 이름과 함께 모은다. */
function checker(problems: string[], label: string) {
  return (name: string, actual: unknown, expected: unknown) => {
    if (!isDeepStrictEqual(actual, expected)) problems.push(`${label} ${name}: ${JSON.stringify(actual)} (기대 ${JSON.stringify(expected)})`);
  };
}

describe("홈 JSON-LD", () => {
  it("TC-seo-geo-aeo-011 홈의 WebSite·Organization JSON-LD 가 서비스와 그 언어 홈 설명을 담는다", async () => {
    const seo = await attempt(() => import("@/server/seo/page-seo"));
    const locales = await attempt(() => import("@/server/seo/locales"));
    const ld = await attempt(() => import("@/server/seo/json-ld"));
    for (const [name, mod] of [["page-seo", seo], ["locales", locales], ["json-ld", ld]] as const) {
      expect(mod.ok, `${name} 불러오기 ${mod.ok ? "" : errorText(mod.error)}`).toBe(true);
    }

    for (const locale of LOCALES) {
      const url = PROD_ORIGIN + pp(locale, "");
      const rendered = await renderBlocks(url);
      expect(rendered.error, `${locale} 홈 렌더 실패 이유`).toBe("");
      const meta = await attempt(() => metadataOf(url));
      expect(meta.ok, `${locale} 홈 메타데이터 ${meta.ok ? "" : errorText(meta.error)}`).toBe(true);
      const blocks = rendered.blocks;
      const website = blocks.filter((b) => blockType(b) === "WebSite");
      const organization = blocks.filter((b) => blockType(b) === "Organization");
      expect(website, `${locale} WebSite 블록`).toHaveLength(1);
      expect(organization, `${locale} Organization 블록`).toHaveLength(1);

      const problems: string[] = [];
      const check = checker(problems, locale);
      for (const block of [website[0], organization[0]]) {
        check(`${blockType(block ?? {})} @context`, block?.["@context"], "https://schema.org");
        check(`${blockType(block ?? {})} name`, block?.name, "crossfate");
      }
      const description = seo.ok ? seo.value.homeDescription(locale) : "(page-seo 불러오기 실패)";
      const hreflang = locales.ok ? locales.value.hreflangOf(locale) : "(locales 불러오기 실패)";
      const languages = meta.ok ? (meta.value.alternates?.languages ?? {}) : {};
      const languageKey = Object.entries(languages).find(([key, address]) => key !== "x-default" && address === url)?.[0];
      check("WebSite url", website[0]?.url, locale === "ko" ? `${PROD_ORIGIN}/` : `${PROD_ORIGIN}/en`);
      check("WebSite description", website[0]?.description, description);
      check("메타 description", meta.ok ? meta.value.description : undefined, description);
      check("WebSite inLanguage", website[0]?.inLanguage, hreflang);
      check("inLanguage 와 대체 주소 키", website[0]?.inLanguage, languageKey);
      check("WebSite publisher", website[0]?.publisher, ld.ok ? ld.value.organizationRef() : null);
      check("Organization @id", organization[0]?.["@id"], `${PROD_ORIGIN}/#organization`);
      check("Organization url", organization[0]?.url, `${PROD_ORIGIN}/`);
      expect(problems, `${locale} 홈 JSON-LD 어긋남`).toEqual([]);
    }
  });
});

describe("FAQ JSON-LD", () => {
  it("TC-seo-geo-aeo-012 FAQ 구조화 데이터가 화면의 FAQ 와 문장·순서까지 같고 FAQ 없는 페이지에는 없다", async () => {
    expect(FAQ_PAGE_PATHS.length, "FAQ 를 보이는 공개 페이지 수").toBeGreaterThan(0);
    const locales = await attempt(() => import("@/server/seo/locales"));
    expect(locales.ok, locales.ok ? "" : errorText(locales.error)).toBe(true);

    for (const locale of LOCALES) {
      const url = PROD_ORIGIN + pp(locale, "");
      const rendered = await renderBlocks(url);
      expect(rendered.error, `${locale} 홈 렌더 실패 이유`).toBe("");
      const faq = rendered.blocks.filter((b) => blockType(b) === "FAQPage");
      expect(faq, `${locale} FAQPage 블록`).toHaveLength(1);
      expect(faq[0]?.inLanguage, `${locale} inLanguage`).toBe(locales.ok ? locales.value.hreflangOf(locale) : "(locales 불러오기 실패)");

      const questions = textsOf(rendered.html, FAQ_QUESTION_SELECTOR);
      const answers = textsOf(rendered.html, FAQ_ANSWER_SELECTOR);
      expect(questions.length, `${locale} 화면 질문 수`).toBeGreaterThan(0);
      const entities = (faq[0]?.mainEntity ?? []) as { "@type"?: unknown; name?: unknown; acceptedAnswer?: { "@type"?: unknown; text?: unknown } }[];
      expect(entities.map((e) => e.name), `${locale} 질문 목록`).toEqual(questions);
      expect(entities.map((e) => e.acceptedAnswer?.text), `${locale} 답 목록`).toEqual(answers);
      expect(entities.map((e) => [e["@type"], e.acceptedAnswer?.["@type"]]), `${locale} 원소의 @type`).toEqual(entities.map(() => ["Question", "Answer"]));
    }

    for (const locale of LOCALES) {
      const rendered = await renderBlocks(`${PROD_ORIGIN}${pp(locale, `/type/${TYPE_SLUGS[locale][0] ?? "none"}`)}`);
      expect(rendered.error, `${locale} 유형 페이지 렌더 실패 이유`).toBe("");
      expect(rendered.blocks.filter((b) => blockType(b) === "FAQPage"), `${locale} 유형 페이지 FAQPage`).toEqual([]);
    }

    const ld = await attempt(() => import("@/server/seo/json-ld"));
    expect(ld.ok, ld.ok ? "" : errorText(ld.error)).toBe(true);
    const empty = await attempt(() => (ld.ok ? ld.value.faqPageJsonLd({ locale: "ko", items: [] }) : "호출 실패"));
    expect(empty.ok && empty.value, "faqPageJsonLd 에 빈 목록을 주면").toBeNull();
  }, 120_000);
});

describe("해설 글 JSON-LD", () => {
  it("TC-seo-geo-aeo-013 해설 글 20편의 Article JSON-LD 가 화면 제목·대표 주소·글 데이터와 같다", async () => {
    const articles = getGuideArticles();
    expect(articles.length, "해설 글 수").toBe(20);
    const locales = await attempt(() => import("@/server/seo/locales"));
    expect(locales.ok, locales.ok ? "" : errorText(locales.error)).toBe(true);

    const problems: string[] = [];
    for (const article of articles) {
      const path = pp(article.lang, `/guides/${article.slug}`);
      const url = PROD_ORIGIN + path;
      const label = `${article.lang}/${article.slug}`;
      const check = checker(problems, label);
      const rendered = await renderBlocks(url);
      const meta = await attempt(() => metadataOf(url));
      if (rendered.error !== "" || !meta.ok) {
        problems.push(`${label}: 렌더 또는 메타데이터 호출 실패 ${rendered.error}`);
        continue;
      }
      const blocks = rendered.blocks.filter((b) => blockType(b) === "Article");
      if (blocks.length !== 1) {
        problems.push(`${label}: Article 블록 ${blocks.length}개`);
        continue;
      }
      const block = blocks[0] ?? {};
      const canonical = meta.value.alternates?.canonical;
      const h1 = firstH1Text(rendered.html);
      check("headline 과 h1", block.headline, h1);
      check("headline 과 title", block.headline, article.title);
      check("url 과 canonical", block.url, canonical);
      check("mainEntityOfPage 와 canonical", block.mainEntityOfPage, canonical);
      check("canonical", canonical, url);
      check("inLanguage", block.inLanguage, locales.ok ? locales.value.hreflangOf(article.lang) : null);
      check("datePublished", block.datePublished, article.datePublished);
      check("dateModified", block.dateModified, article.dateModified);
      check("author", block.author, ORGANIZATION(PROD_ORIGIN));
      check("publisher", block.publisher, ORGANIZATION(PROD_ORIGIN));
      check("description", block.description, article.summary);
    }
    expect(problems.slice(0, 10), `Article 어긋남 ${problems.length}건 (앞 10건)`).toEqual([]);
  }, 300_000);
});

describe("유형·체계 해설·비교 JSON-LD", () => {
  it("TC-seo-geo-aeo-014 유형·체계 해설·비교 페이지의 WebPage JSON-LD 가 제목·대표 주소·언어·설명 메타와 같다", async () => {
    const seo = await attempt(() => import("@/server/seo/page-seo"));
    const pub = await attempt(() => import("@/server/seo/public-pages"));
    const locales = await attempt(() => import("@/server/seo/locales"));
    for (const [name, mod] of [["page-seo", seo], ["public-pages", pub], ["locales", locales]] as const) {
      expect(mod.ok, `${name} 불러오기 ${mod.ok ? "" : errorText(mod.error)}`).toBe(true);
    }
    const pages = pub.ok ? pub.value.listPublicPages(ENV_OPS) : [];
    expect(pages.length, "등록표 항목 수").toBeGreaterThan(0);

    const problems: string[] = [];
    let checked = 0;
    for (const locale of LOCALES) {
      const paths = [...TYPE_SLUGS[locale].map((s) => pp(locale, `/type/${s}`)), ...SYSTEM_PATHS.map((p) => pp(locale, p)), ...COMPARE_PATHS.map((p) => pp(locale, p))];
      for (const path of paths) {
        const url = PROD_ORIGIN + path;
        const label = `${locale} ${path}`;
        const check = checker(problems, label);
        const rendered = await renderBlocks(url);
        const meta = await attempt(() => metadataOf(url));
        checked += 1;
        if (rendered.error !== "" || !meta.ok) {
          problems.push(`${label}: 렌더 또는 메타데이터 호출 실패 ${rendered.error}`);
          continue;
        }
        if (rendered.blocks.length < 1) {
          problems.push(`${label}: JSON-LD 블록 없음`);
          continue;
        }
        const webPages = rendered.blocks.filter((b) => blockType(b) === "WebPage");
        if (webPages.length !== 1) {
          problems.push(`${label}: WebPage 블록 ${webPages.length}개`);
          continue;
        }
        const block = webPages[0] ?? {};
        const page = pages.find((p) => p.paths.get(locale) === path);
        const heading = page !== undefined && seo.ok ? seo.value.publicPageHeading(page, locale) : null;
        check("name 과 h1", block.name, firstH1Text(rendered.html));
        check("name 과 publicPageHeading", block.name, heading);
        check("url 과 canonical", block.url, meta.value.alternates?.canonical);
        check("inLanguage", block.inLanguage, locales.ok ? locales.value.hreflangOf(locale) : null);
        check("description 과 메타 description", block.description, meta.value.description);
      }
    }
    expect(checked, "본 페이지 수").toBe(2 * (32 + SYSTEM_PATHS.length + COMPARE_PATHS.length));
    expect(problems.slice(0, 10), `WebPage 어긋남 ${problems.length}건 (앞 10건)`).toEqual([]);
  }, 300_000);
});
