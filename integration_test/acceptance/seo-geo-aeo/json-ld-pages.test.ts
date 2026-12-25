// @vitest-environment node
/**
 * 페이지별 JSON-LD 인수 테스트: 홈 WebSite·Organization(011), FAQPage(012), 해설 글 Article(013), 유형·체계 해설·비교 WebPage(014).
 */

import { isDeepStrictEqual } from "node:util";

import { JSDOM } from "jsdom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { getGuideArticles } from "@/server/guides/guide-source";

import { COMPARE_PATHS, ENV_GUIDES, GUIDE_LANGS, ENV_OPS, N_CMP, N_SYS, PROD_ORIGIN, SYSTEM_PATHS, TYPE_SLUGS } from "./support/constants";
import { renderUrl } from "./support/page-call";
import { pp } from "./support/public-urls";
import { resetRequestHost, setRequestHost } from "./support/request-host";
import { attempt, blockType, errorText, firstH1Text, jsonLdRaws, jsonLdValues, metadataOf, stubEnvs, textsOf } from "./support/tc-helpers";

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

/** FAQ 표지 속성 이름이다. 구현의 `FAQ_DOM_ATTRS` 를 읽지 않고 리터럴로 둔다. */
const FAQ_ATTRS = { list: "data-faq-list", item: "data-faq-item", question: "data-faq-question", answer: "data-faq-answer" } as const;

/** 공백 문자 연속을 하나로 접고 앞뒤 공백을 뗀다. 구현의 `normalizeFaqText` 와 따로 둔 독립 구현이다. */
const fold = (text: string) => text.replace(/\s+/g, " ").trim();

/** 화면에 보이는 FAQ 를 표지 속성으로 문서 순서대로 읽는다. */
function screenFaq(html: string): { question: string; answer: string }[] {
  const dom = new JSDOM(html);
  const items = [...dom.window.document.querySelectorAll(`[${FAQ_ATTRS.list}] [${FAQ_ATTRS.item}]`)].map((item) => ({
    question: fold(item.querySelector(`[${FAQ_ATTRS.question}]`)?.textContent ?? ""),
    answer: fold(item.querySelector(`[${FAQ_ATTRS.answer}]`)?.textContent ?? ""),
  }));
  dom.window.close();
  return items;
}

/** 값 안의 문자열을 깊이 상관없이 모두 모은다. */
function stringValues(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (Array.isArray(value)) return value.flatMap(stringValues);
  if (value !== null && typeof value === "object") return Object.values(value).flatMap(stringValues);
  return [];
}

/** 주소 문자열을 href 로 정규화한다. 주소가 아니면 이유를 글로 낸다. */
function hrefOf(value: unknown): string {
  if (typeof value !== "string") return "(문자열 아님)";
  try {
    return new URL(value).href;
  } catch {
    return `(주소 아님: ${JSON.stringify(value)})`;
  }
}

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
    const origin = await attempt(() => import("@/server/seo/site-origin"));
    for (const [name, mod] of [["page-seo", seo], ["locales", locales], ["json-ld", ld], ["site-origin", origin]] as const) {
      expect(mod.ok, `${name} 불러오기 ${mod.ok ? "" : errorText(mod.error)}`).toBe(true);
    }
    const rootCall = await attempt(() => (origin.ok ? origin.value.siteRootUrl() : ""));
    const siteRoot = rootCall.ok ? rootCall.value : `(siteRootUrl 호출 실패 ${errorText(rootCall.error)})`;

    const orgRaws = new Map<Locale, string[]>();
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
      // 홈 주소는 어느 언어 홈에서나 siteRootUrl() 하나다. 스텁이면 siteRootUrl() 이 '' 라 여기서 먼저 어긋난다.
      check("WebSite url 과 siteRootUrl()", website[0]?.url, siteRoot);
      check("WebSite url 의 href", hrefOf(website[0]?.url), new URL(PROD_ORIGIN).href);
      for (const block of [website[0], organization[0]]) {
        check(`${blockType(block ?? {})} @context`, block?.["@context"], "https://schema.org");
        check(`${blockType(block ?? {})} name`, block?.name, "crossfate");
      }
      const description = seo.ok ? seo.value.homeDescription(locale) : "(page-seo 불러오기 실패)";
      const hreflang = locales.ok ? locales.value.hreflangOf(locale) : "(locales 불러오기 실패)";
      const languages = meta.ok ? (meta.value.alternates?.languages ?? {}) : {};
      const languageKey = Object.entries(languages).find(([key, address]) => key !== "x-default" && address === url)?.[0];
      if (locale === "en") check("영어 홈 블록에서 /en 주소가 든 칸", stringValues(blocks).filter((s) => s === `${PROD_ORIGIN}/en`), []);
      check("WebSite description", website[0]?.description, description);
      check("메타 description", meta.ok ? meta.value.description : undefined, description);
      check("WebSite inLanguage", website[0]?.inLanguage, hreflang);
      check("inLanguage 와 대체 주소 키", website[0]?.inLanguage, languageKey);
      check("WebSite publisher", website[0]?.publisher, ld.ok ? ld.value.organizationRef() : null);
      check("Organization @id", organization[0]?.["@id"], `${PROD_ORIGIN}/#organization`);
      check("Organization url 과 siteRootUrl()", organization[0]?.url, siteRoot);
      check("Organization url 의 href", hrefOf(organization[0]?.url), new URL(PROD_ORIGIN).href);
      expect(problems, `${locale} 홈 JSON-LD 어긋남`).toEqual([]);
      // 최상위 @type 으로 고른다. WebSite.publisher 안의 Organization 참조는 블록이 아니다.
      orgRaws.set(locale, jsonLdRaws(rendered.html).filter((raw) => {
        try {
          return blockType(JSON.parse(raw)) === "Organization";
        } catch {
          return false;
        }
      }));
    }
    // 두 언어 홈의 Organization 블록 원문이 바이트 단위로 같다.
    expect(orgRaws.get("ko"), "ko 홈 Organization 원문 수").toHaveLength(1);
    expect(orgRaws.get("en"), "두 언어 홈의 Organization 블록 원문").toEqual(orgRaws.get("ko"));
  });
});

describe("FAQ JSON-LD", () => {
  it("TC-seo-geo-aeo-012 FAQ 구조화 데이터가 화면의 FAQ 와 문장·순서까지 같고 FAQ 없는 페이지에는 없다", async () => {
    const locales = await attempt(() => import("@/server/seo/locales"));
    const faqMod = await attempt(() => import("@/server/seo/faq-items"));
    const pub = await attempt(() => import("@/server/seo/public-pages"));
    const ld = await attempt(() => import("@/server/seo/json-ld"));
    for (const [name, mod] of [["locales", locales], ["faq-items", faqMod], ["public-pages", pub], ["json-ld", ld]] as const) {
      expect(mod.ok, `${name} 불러오기 ${mod.ok ? "" : errorText(mod.error)}`).toBe(true);
    }
    if (!faqMod.ok || !pub.ok || !locales.ok) return;
    const { faqItemsFor, listFaqPages, normalizeFaqText, FAQ_DOM_ATTRS } = faqMod.value;

    const targets = LOCALES.flatMap((locale) => listFaqPages(locale, ENV_OPS).map((page) => ({ locale, page })));
    const pages = pub.value.listPublicPages(ENV_OPS);
    const home = pages.find((p) => p.kind === "home");
    const homeItems = home === undefined ? null : faqItemsFor(home, "ko");
    // 스텁 값이 한꺼번에 보이도록 먼저 모아서 단언한다.
    const stubProbes: string[] = [];
    if (targets.length === 0) stubProbes.push(`listFaqPages(ko·en) 합 0건 (스텁 [] , 1건 이상 기대)`);
    if (homeItems === null) stubProbes.push("faqItemsFor(홈, ko) 가 null (스텁 null, 화면 FAQ 목록 기대)");
    const folded = normalizeFaqText(" a \n\t b ");
    if (folded !== "a b") stubProbes.push(`normalizeFaqText(" a \\n\\t b ") = ${JSON.stringify(folded)} (스텁 "", 기대 "a b")`);
    expect(stubProbes, "FAQ 어댑터가 스텁 값을 낸다").toEqual([]);
    expect(FAQ_DOM_ATTRS, "FAQ 표지 속성 이름").toEqual(FAQ_ATTRS);

    for (const { locale, page } of targets) {
      const path = page.paths.get(locale) ?? "";
      const label = `${locale} ${page.key}`;
      const rendered = await renderBlocks(PROD_ORIGIN + path);
      expect(rendered.error, `${label} 렌더 실패 이유`).toBe("");
      const faq = rendered.blocks.filter((b) => blockType(b) === "FAQPage");
      expect(faq, `${label} FAQPage 블록`).toHaveLength(1);
      expect(faq[0]?.inLanguage, `${label} inLanguage`).toBe(locales.value.hreflangOf(locale));

      const screen = screenFaq(rendered.html);
      const adapter = (faqItemsFor(page, locale) ?? []).map((i) => ({ question: fold(i.question), answer: fold(i.answer) }));
      expect(screen.length, `${label} 화면 질문 수`).toBeGreaterThan(0);
      const entities = (faq[0]?.mainEntity ?? []) as { "@type"?: unknown; name?: unknown; acceptedAnswer?: { "@type"?: unknown; text?: unknown } }[];
      const structured = entities.map((e) => ({ question: fold(String(e.name)), answer: fold(String(e.acceptedAnswer?.text)) }));
      expect(structured, `${label} 구조화 데이터와 화면의 질문·답 목록`).toEqual(screen);
      expect(adapter, `${label} faqItemsFor 와 화면의 질문·답 목록`).toEqual(screen);
      expect(entities.map((e) => [e["@type"], e.acceptedAnswer?.["@type"]]), `${label} 원소의 @type`).toEqual(entities.map(() => ["Question", "Answer"]));
    }

    // 대조 페이지 F: FAQ 를 보이지 않는 첫 체계 해설 페이지다.
    const control = pages.find((p) => p.kind === "system" && faqItemsFor(p, "en") === null);
    expect(control, "영어 FAQ 를 보이지 않는 체계 해설 페이지(대조 페이지)").toBeDefined();
    const path = control?.paths.get("en");
    expect(path, "en 대조 페이지의 공개 경로").toBeDefined();
    if (control !== undefined && path !== undefined) {
      const rendered = await renderBlocks(PROD_ORIGIN + path);
      expect(rendered.error, "en 대조 페이지 렌더 실패 이유").toBe("");
      expect(rendered.blocks.filter((b) => blockType(b) === "FAQPage"), "en 대조 페이지 FAQPage").toEqual([]);
      expect(textsOf(rendered.html, `[${FAQ_ATTRS.list}]`), "en 대조 페이지의 FAQ 묶음 요소").toEqual([]);
    }

    expect(ld.ok, ld.ok ? "" : errorText(ld.error)).toBe(true);
    const empty = await attempt(() => (ld.ok ? ld.value.faqPageJsonLd({ locale: "ko", items: [] }) : "호출 실패"));
    expect(empty.ok && empty.value, "faqPageJsonLd 에 빈 목록을 주면").toBeNull();
  }, 120_000);
});

describe("해설 글 JSON-LD", () => {
  it("TC-seo-geo-aeo-013 해설 글 전부의 Article JSON-LD 가 화면 제목·대표 주소·글 데이터와 같다", async () => {
    // 모든 언어의 글을 보려고 글이 있는 언어를 다 켠다.
    stubEnvs({ ...ENV_GUIDES });
    const articles = getGuideArticles();
    expect(articles.length, "해설 글 수").toBe(GUIDE_LANGS.length * 10);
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
    expect(checked, "본 페이지 수").toBe(2 * (32 + N_SYS + N_CMP));
    expect(problems.slice(0, 10), `WebPage 어긋남 ${problems.length}건 (앞 10건)`).toEqual([]);
  }, 300_000);
});
