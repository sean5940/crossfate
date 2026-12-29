// @vitest-environment node
/**
 * JSON-LD 품질 인수 테스트: 시각·요청 호스트와 무관한 같은 바이트(016), 사이트맵 공개 페이지의 JSON-LD 오류 0건(051).
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { getGuideArticles } from "@/server/guides/guide-source";

import { ENV_OPS, OTHER_ORIGIN, PROD_ORIGIN, TYPE_SLUGS } from "./support/constants";
import { renderUrl } from "./support/page-call";
import { pathOf } from "./support/paths";
import { BIRTH_YEAR_PATHS, CALENDAR_PATHS, CAREFUL_YEAR_PATHS, DAEBOREUM_PATHS, DATE_TOOL_PATHS, GANJI_PATHS, HWANGAP_PATHS, JEOLGI_PATHS, JESA_PATHS, KOREAN_NAME_PATHS, LUNAR_PATHS, METHOD_PATHS, NAME_MATCH_PATHS, PAIR_MATCH_PATHS, SEOLLAL_PATHS, SINSAL_PATHS, SONNAL_PATHS, pp, WHAT_TO_CALL_PATHS, YUT_PATHS, ZODIAC_MATCH_PATHS, ZODIAC_PATHS } from "./support/public-urls";
import { resetRequestHost, setRequestHost } from "./support/request-host";
import { attempt, blockType, errorText, firstH1Text, jsonLdRaws, jsonLdValues, metadataOf, stubEnvs } from "./support/tc-helpers";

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
  vi.useRealTimers();
  vi.unstubAllEnvs();
  resetRequestHost();
});

const TIMES = ["2026-10-22T12:00:00+09:00", "2027-03-01T12:00:00+09:00"] as const;
const HOSTS = [PROD_ORIGIN, OTHER_ORIGIN] as const;

interface Combo {
  /** 페이지 주소별 JSON-LD 원문 목록이다. 렌더에 실패하면 null 이다. */
  rendered: Record<string, string[] | null>;
  /** 빌더를 직접 부른 값이다. 호출에 실패하면 null 이다. */
  built: Record<string, string | null>;
}

async function runCombo(time: string, host: string): Promise<Combo> {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(time));
  setRequestHost(host);

  const articles = getGuideArticles();
  const koArticle = articles.find((a) => a.lang === "ko");
  const enArticle = articles.find((a) => a.lang === "en");
  const urls = {
    homeKo: `${PROD_ORIGIN}/`,
    homeEn: `${PROD_ORIGIN}/en`,
    articleKo: `${PROD_ORIGIN}${pp("ko", `/guides/${koArticle?.slug ?? "none"}`)}`,
    articleEn: `${PROD_ORIGIN}${pp("en", `/guides/${enArticle?.slug ?? "none"}`)}`,
    typeKo: `${PROD_ORIGIN}${pp("ko", `/type/${TYPE_SLUGS.ko[0] ?? "none"}`)}`,
    typeEn: `${PROD_ORIGIN}${pp("en", `/type/${TYPE_SLUGS.en[0] ?? "none"}`)}`,
  };

  const rendered: Combo["rendered"] = {};
  const descriptions: Record<string, unknown> = {};
  const headings: Record<string, string> = {};
  for (const [name, url] of Object.entries(urls)) {
    const page = await attempt(() => renderUrl(url));
    rendered[name] = page.ok && page.value.html !== null ? jsonLdRaws(page.value.html) : null;
    headings[name] = page.ok && page.value.html !== null ? firstH1Text(page.value.html) : "";
    const meta = await attempt(() => metadataOf(url));
    descriptions[name] = meta.ok ? meta.value.description : undefined;
  }

  const ld = await attempt(() => import("@/server/seo/json-ld"));
  const seo = await attempt(() => import("@/server/seo/page-seo"));
  const built: Combo["built"] = {};
  const build = async (name: string, run: () => string) => {
    const r = await attempt(run);
    built[name] = r.ok ? r.value : null;
  };
  await build("websiteKo", () => (ld.ok && seo.ok ? ld.value.websiteJsonLd({ locale: "ko", description: seo.value.homeDescription("ko") }) : ""));
  await build("websiteEn", () => (ld.ok && seo.ok ? ld.value.websiteJsonLd({ locale: "en", description: seo.value.homeDescription("en") }) : ""));
  await build("organization", () => (ld.ok ? ld.value.organizationJsonLd() : ""));
  await build("articleKo", () => (ld.ok && koArticle ? ld.value.articleJsonLd({ article: koArticle, canonical: urls.articleKo }) : ""));
  await build("articleEn", () => (ld.ok && enArticle ? ld.value.articleJsonLd({ article: enArticle, canonical: urls.articleEn }) : ""));
  await build("webPageKo", () => (ld.ok ? ld.value.webPageJsonLd({ locale: "ko", name: headings.typeKo ?? "", canonical: urls.typeKo, description: String(descriptions.typeKo) }) : ""));
  await build("webPageEn", () => (ld.ok ? ld.value.webPageJsonLd({ locale: "en", name: headings.typeEn ?? "", canonical: urls.typeEn, description: String(descriptions.typeEn) }) : ""));

  vi.useRealTimers();
  return { rendered, built };
}

describe("JSON-LD 결정적 직렬화", () => {
  it("TC-seo-geo-aeo-016 JSON-LD 문자열은 시각·요청 호스트가 달라도 바이트 단위로 같다", async () => {
    const combos: { label: string; combo: Combo }[] = [];
    for (const time of TIMES) {
      for (const host of HOSTS) combos.push({ label: `${time} ${host}`, combo: await runCombo(time, host) });
    }
    const base = combos[0]?.combo;
    expect(base, "첫 조합").toBeDefined();
    const names = Object.keys(base?.rendered ?? {});
    expect(names.length, "페이지 수").toBe(6);

    const problems: string[] = [];
    for (const { label, combo } of combos) {
      for (const name of names) {
        const raws = combo.rendered[name];
        if (raws === null || raws === undefined) {
          problems.push(`${label} ${name}: 렌더 실패`);
          continue;
        }
        if (raws.length === 0) problems.push(`${label} ${name}: JSON-LD 블록 없음`);
        if (JSON.stringify(raws) !== JSON.stringify(base?.rendered[name])) problems.push(`${label} ${name}: 첫 조합과 원문이 다름`);
        for (const raw of raws) {
          if (raw.includes("<")) problems.push(`${label} ${name}: 원문에 < 문자`);
          if (raw.includes("\n")) problems.push(`${label} ${name}: 원문에 줄바꿈`);
        }
      }
      for (const [name, value] of Object.entries(combo.built)) {
        if (value === null) problems.push(`${label} 빌더 ${name}: 호출 실패`);
        else if (value !== base?.built[name]) problems.push(`${label} 빌더 ${name}: 첫 조합과 값이 다름`);
      }
      const rendered = [...Object.values(combo.rendered).flatMap((r) => r ?? [])];
      for (const [name, value] of Object.entries(combo.built)) {
        if (value !== null && !rendered.includes(value)) problems.push(`${label} 빌더 ${name}: 렌더한 원문에 없음`);
      }
    }
    expect(problems.slice(0, 10), `어긋난 ${problems.length}건 (앞 10건)`).toEqual([]);

    const ld = await attempt(() => import("@/server/seo/json-ld"));
    expect(ld.ok, ld.ok ? "" : errorText(ld.error)).toBe(true);
    const serialized = await attempt(() => (ld.ok ? ld.value.serializeJsonLd({ a: "x<y" }) : "호출 실패"));
    expect(serialized.ok && serialized.value.includes("<"), "serializeJsonLd 결과의 < 문자").toBe(false);
  }, 300_000);
});

// 출처: context/TASK-0a.md 2.2절 끝 문단(ADR-0009 2절 표)
const REQUIRED_BY_TYPE: Record<string, readonly string[]> = {
  WebSite: ["@context", "@type", "name", "url", "description", "inLanguage", "publisher"],
  Organization: ["@context", "@type", "@id", "name", "url"],
  FAQPage: ["@context", "@type", "inLanguage", "mainEntity"],
  Article: ["@context", "@type", "headline", "url", "mainEntityOfPage", "inLanguage", "datePublished", "dateModified", "author", "publisher", "description"],
  WebPage: ["@context", "@type", "name", "url", "inLanguage", "description"],
  // 나이표 묶음이 처음 쓴다. schema.org BreadcrumbList 의 필수 속성이다.
  BreadcrumbList: ["@context", "@type", "itemListElement"],
};

const isBlank = (value: unknown) => value === undefined || value === null || value === "";

/** 블록에서 빠진 필수 속성 이름을 낸다. 빈 문자열도 빠진 것으로 본다. */
function missingProperties(block: Record<string, unknown>): string[] {
  const required = REQUIRED_BY_TYPE[blockType(block)];
  if (required === undefined) return ["@type"];
  const missing = required.filter((key) => isBlank(block[key]));
  if (blockType(block) === "FAQPage" && !missing.includes("mainEntity")) {
    const entities = block.mainEntity;
    const bad =
      !Array.isArray(entities) ||
      entities.length === 0 ||
      entities.some((e: Record<string, unknown>) => {
        const answer = e.acceptedAnswer as Record<string, unknown> | undefined;
        return e["@type"] !== "Question" || isBlank(e.name) || answer?.["@type"] !== "Answer" || isBlank(answer?.text);
      });
    if (bad) missing.push("mainEntity");
  }
  if (blockType(block) === "Article") {
    for (const key of ["author", "publisher"]) {
      const organization = block[key] as Record<string, unknown> | undefined;
      if (!missing.includes(key) && ["@type", "@id", "name", "url"].some((k) => isBlank(organization?.[k]))) missing.push(key);
    }
  }
  return missing;
}

interface BlockCounts {
  blocks: number;
  parseFail: number;
  contextOff: number;
  missing: number;
}

function countBlocks(raws: readonly string[]): BlockCounts {
  const counts: BlockCounts = { blocks: raws.length, parseFail: 0, contextOff: 0, missing: 0 };
  for (const raw of raws) {
    let value: unknown;
    try {
      value = JSON.parse(raw);
    } catch {
      counts.parseFail += 1;
      continue;
    }
    const block = (value ?? {}) as Record<string, unknown>;
    if (block["@context"] !== "https://schema.org") counts.contextOff += 1;
    if (missingProperties(block).length > 0) counts.missing += 1;
  }
  return counts;
}

const SAMPLE_ARTICLE: Record<string, unknown> = {
  "@context": "https://schema.org",
  "@type": "Article",
  headline: "예시 제목",
  url: `${PROD_ORIGIN}/guides/sample`,
  mainEntityOfPage: `${PROD_ORIGIN}/guides/sample`,
  inLanguage: "ko",
  datePublished: "2026-11-02",
  dateModified: "2026-11-09",
  author: { "@type": "Organization", "@id": `${PROD_ORIGIN}/#organization`, name: "crossfate", url: `${PROD_ORIGIN}/` },
  publisher: { "@type": "Organization", "@id": `${PROD_ORIGIN}/#organization`, name: "crossfate", url: `${PROD_ORIGIN}/` },
  description: "예시 요약",
};

/** 주소 경로로 페이지 종류별 기대 블록 수를 낸다. FAQ 는 faqItemsFor 가 목록을 낸 페이지에만 하나고 띠별 신년 쪽에는 없다. */
function expectedTypeCounts(path: string, hasFaq: boolean): Record<string, number> {
  const rest = path.replace(/^\/en(?=\/|$)/, "") || "/";
  const faqCount = hasFaq && !rest.startsWith("/newyear/ddi/") ? 1 : 0;
  const counts: Record<string, number> = { WebSite: 0, Organization: 0, FAQPage: faqCount, Article: 0, WebPage: 0, BreadcrumbList: 0 };
  if (rest === "/") {
    counts.WebSite = 1;
    counts.Organization = 1;
  } else if ([...BIRTH_YEAR_PATHS, ...CALENDAR_PATHS, ...SINSAL_PATHS, ...KOREAN_NAME_PATHS, ...WHAT_TO_CALL_PATHS, ...METHOD_PATHS, ...LUNAR_PATHS, ...ZODIAC_PATHS, ...CAREFUL_YEAR_PATHS, ...ZODIAC_MATCH_PATHS, ...PAIR_MATCH_PATHS, ...NAME_MATCH_PATHS, ...HWANGAP_PATHS, ...DAEBOREUM_PATHS, ...SEOLLAL_PATHS, ...YUT_PATHS, ...JESA_PATHS, ...JEOLGI_PATHS, ...GANJI_PATHS, "/manse", "/newyear/card", "/newyear/greetings", "/newyear/tojeong", "/newyear/ddi"].includes(rest) || rest.startsWith("/newyear/ddi/")) {
    counts.WebPage = 1;
    counts.BreadcrumbList = 1;
  } else if (/^\/(type|system|compare)\//.test(rest) || ["/type", "/santong", "/bell", "/newyear", "/newyear/family", ...DATE_TOOL_PATHS, ...SONNAL_PATHS].includes(rest)) counts.WebPage = 1;
  else if (/^\/guides\/[^/]+$/.test(rest)) counts.Article = 1;
  return counts;
}

describe("JSON-LD 오류 블록", () => {
  it("TC-seo-geo-aeo-051 사이트맵 공개 페이지의 JSON-LD 오류 블록이 0건이다", async () => {
    const ld = await attempt(() => import("@/server/seo/json-ld"));
    expect(ld.ok, ld.ok ? "" : errorText(ld.error)).toBe(true);
    expect(ld.ok && ld.value.JSONLD_REQUIRED, "JSONLD_REQUIRED 가 독립 표와 같음").toEqual(REQUIRED_BY_TYPE);
    const judge = (block: Record<string, unknown>) => (ld.ok ? ld.value.missingJsonLdProperties(block) : ["json-ld 불러오기 실패"]);

    const noDateModified = { ...SAMPLE_ARTICLE };
    delete noDateModified.dateModified;
    const controlContext = countBlocks([JSON.stringify({ ...SAMPLE_ARTICLE, "@context": "http://schema.org" })]);
    const controlMissing = countBlocks([JSON.stringify(noDateModified)]);
    expect(controlContext.contextOff, "대조군: @context 를 http 로 바꾼 블록").toBe(1);
    expect(controlMissing.missing, "대조군: dateModified 를 뺀 Article").toBe(1);
    expect(judge({ ...SAMPLE_ARTICLE, "@context": "http://schema.org" }), "missingJsonLdProperties 대조군 1").toContain("@context");
    expect(judge(noDateModified), "missingJsonLdProperties 대조군 2").toContain("dateModified");
    expect(judge(SAMPLE_ARTICLE), "정상 블록").toEqual([]);

    const entries = await attempt(async () => (await import("@/app/sitemap")).default() as { url: string }[]);
    expect(entries.ok, entries.ok ? "" : errorText(entries.error)).toBe(true);
    const urls = (entries.ok ? entries.value : []).map((e) => e.url);
    expect(urls.length, "사이트맵 주소 수").toBeGreaterThan(0);

    const pubMod = await attempt(() => import("@/server/seo/public-pages"));
    const faqMod = await attempt(() => import("@/server/seo/faq-items"));
    expect(pubMod.ok, pubMod.ok ? "" : errorText(pubMod.error)).toBe(true);
    expect(faqMod.ok, faqMod.ok ? "" : errorText(faqMod.error)).toBe(true);
    const pages = pubMod.ok ? pubMod.value.listPublicPages(ENV_OPS) : [];
    /** 주소가 등록표의 어느 페이지·언어인지 찾아 faqItemsFor 결과를 낸다. 찾지 못하면 FAQ 없음이다. */
    const faqOf = (url: string): { hasFaq: boolean; shown: string } => {
      const path = pathOf(url);
      for (const page of pages) {
        for (const [locale, pagePath] of page.paths) {
          if (pathOf(pagePath) !== path) continue;
          const items = faqMod.ok ? faqMod.value.faqItemsFor(page, locale) : null;
          return { hasFaq: items !== null, shown: items === null ? "null" : `${items.length}건` };
        }
      }
      return { hasFaq: false, shown: "등록표에 없음" };
    };

    const total: BlockCounts = { blocks: 0, parseFail: 0, contextOff: 0, missing: 0 };
    const problems: string[] = [];
    for (const url of urls) {
      const page = await attempt(() => renderUrl(url));
      if (!page.ok || page.value.html === null) {
        problems.push(`${url}: 렌더 실패`);
        continue;
      }
      const raws = jsonLdRaws(page.value.html);
      const counts = countBlocks(raws);
      total.blocks += counts.blocks;
      total.parseFail += counts.parseFail;
      total.contextOff += counts.contextOff;
      total.missing += counts.missing;

      for (const block of jsonLdValues(page.value.html)) {
        const mine = missingProperties(block).length > 0;
        const theirs = judge(block).length > 0;
        if (mine !== theirs) problems.push(`${url}: ${blockType(block)} 필수 속성 판정이 독립 도우미와 다름`);
      }
      const faq = faqOf(url);
      const expected = expectedTypeCounts(new URL(url).pathname, faq.hasFaq);
      const actual: Record<string, number> = { WebSite: 0, Organization: 0, FAQPage: 0, Article: 0, WebPage: 0, BreadcrumbList: 0 };
      for (const block of jsonLdValues(page.value.html)) actual[blockType(block)] = (actual[blockType(block)] ?? 0) + 1;
      if (JSON.stringify(actual) !== JSON.stringify(expected)) problems.push(`${url}: 블록 수 ${JSON.stringify(actual)} (기대 ${JSON.stringify(expected)}, faqItemsFor ${faq.shown})`);
    }
    console.info(`JSON-LD 블록 ${total.blocks}: 파싱 실패 ${total.parseFail}, context 다름 ${total.contextOff}, 필수 속성 빠짐 ${total.missing}`);
    expect(total.blocks, "JSON-LD 블록 수").toBeGreaterThan(0);
    expect({ parseFail: total.parseFail, contextOff: total.contextOff, missing: total.missing }).toEqual({ parseFail: 0, contextOff: 0, missing: 0 });
    expect(problems.slice(0, 10), `페이지별 어긋남 ${problems.length}건 (앞 10건)`).toEqual([]);
  }, 300_000);
});
