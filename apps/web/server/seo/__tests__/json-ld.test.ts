import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { GuideArticle } from "@/server/guides/guide-types";

import {
  articleJsonLd,
  breadcrumbJsonLd,
  faqPageJsonLd,
  JSONLD_REQUIRED,
  missingJsonLdProperties,
  organizationJsonLd,
  organizationRef,
  serializeJsonLd,
  webPageJsonLd,
  websiteJsonLd,
} from "../json-ld";

vi.mock("../release", () => ({ isIndexingReleased: () => true }));

const ORIGIN = "https://crossfate.app";

const ARTICLE: GuideArticle = {
  slug: "sample",
  lang: "ko",
  title: "예시 제목",
  summary: "예시 요약",
  shortAnswer: "짧은 답",
  targetQuery: "예시 질의",
  datePublished: "2026-11-02",
  dateModified: "2026-11-09",
  body: [],
};

const FAQ_ITEMS = [
  { question: "첫 질문", answer: "첫 답" },
  { question: "둘째 질문", answer: "둘째 답" },
];

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", ORIGIN);
  vi.stubEnv("ENABLED_LOCALES", "ko,en");
});

afterEach(() => {
  vi.unstubAllEnvs();
});

function allBlocks(): Record<string, unknown>[] {
  const faq = faqPageJsonLd({ locale: "ko", items: FAQ_ITEMS });
  return [
    websiteJsonLd({ locale: "ko", description: "설명" }),
    organizationJsonLd(),
    faq ?? "{}",
    articleJsonLd({ article: ARTICLE, canonical: `${ORIGIN}/guides/sample` }),
    webPageJsonLd({ locale: "ko", name: "이름", canonical: `${ORIGIN}/type/a`, description: "설명" }),
    breadcrumbJsonLd([
      { name: "처음", url: `${ORIGIN}/` },
      { name: "이름", url: `${ORIGIN}/type/a` },
    ]),
  ].map((json) => JSON.parse(json) as Record<string, unknown>);
}

describe("필수 속성 표", () => {
  it("형식별 필수 속성과 키 순서가 ADR 표와 같다", () => {
    expect(JSONLD_REQUIRED).toEqual({
      WebSite: ["@context", "@type", "name", "url", "description", "inLanguage", "publisher"],
      Organization: ["@context", "@type", "@id", "name", "url"],
      FAQPage: ["@context", "@type", "inLanguage", "mainEntity"],
      Article: ["@context", "@type", "headline", "url", "mainEntityOfPage", "inLanguage", "datePublished", "dateModified", "author", "publisher", "description"],
      WebPage: ["@context", "@type", "name", "url", "inLanguage", "description"],
      BreadcrumbList: ["@context", "@type", "itemListElement"],
    });
  });

  it("여섯 빌더가 낸 블록은 모두 빠진 속성이 없다", () => {
    expect(allBlocks().map((block) => missingJsonLdProperties(block))).toEqual([[], [], [], [], [], []]);
  });

  it("빌더가 낸 키 순서가 필수 속성 표 순서와 같다", () => {
    const orders = allBlocks().map((block) => Object.keys(block));
    expect(orders).toEqual([
      [...JSONLD_REQUIRED.WebSite],
      [...JSONLD_REQUIRED.Organization],
      [...JSONLD_REQUIRED.FAQPage],
      [...JSONLD_REQUIRED.Article],
      [...JSONLD_REQUIRED.WebPage],
      [...JSONLD_REQUIRED.BreadcrumbList],
    ]);
  });
});

describe("빌더가 채우는 값", () => {
  it("한국어 WebSite 는 홈 한국어 주소와 ko 언어 표기와 발행 조직 참조를 담는다", () => {
    const block = JSON.parse(websiteJsonLd({ locale: "ko", description: "홈 설명" })) as Record<string, unknown>;
    expect(block).toMatchObject({ name: "crossfate", url: `${ORIGIN}/`, description: "홈 설명", inLanguage: "ko", publisher: organizationRef() });
  });

  it("영어 WebSite 의 주소도 운영 주소 홈 하나다", () => {
    const block = JSON.parse(websiteJsonLd({ locale: "en", description: "d" })) as Record<string, unknown>;
    expect(block).toMatchObject({ url: `${ORIGIN}/`, inLanguage: "en" });
  });

  it("Organization 은 운영 주소로 만든 아이디와 홈 주소를 낸다", () => {
    expect(organizationRef()).toEqual({ "@type": "Organization", "@id": `${ORIGIN}/#organization`, name: "crossfate", url: `${ORIGIN}/` });
    expect(JSON.parse(organizationJsonLd())).toEqual({ "@context": "https://schema.org", ...organizationRef() });
  });

  it("FAQPage 는 질문과 답을 입력 순서대로 담는다", () => {
    const block = JSON.parse(faqPageJsonLd({ locale: "ko", items: FAQ_ITEMS }) ?? "null") as { mainEntity: unknown };
    expect(block.mainEntity).toEqual([
      { "@type": "Question", name: "첫 질문", acceptedAnswer: { "@type": "Answer", text: "첫 답" } },
      { "@type": "Question", name: "둘째 질문", acceptedAnswer: { "@type": "Answer", text: "둘째 답" } },
    ]);
  });

  it("질문이 하나도 없으면 FAQPage 를 내지 않는다", () => {
    expect(faqPageJsonLd({ locale: "ko", items: [] })).toBeNull();
  });

  it("Article 은 글 데이터와 대표 주소를 그대로 옮기고 작성자와 발행자는 조직 참조다", () => {
    const block = JSON.parse(articleJsonLd({ article: ARTICLE, canonical: `${ORIGIN}/guides/sample` })) as Record<string, unknown>;
    expect(block).toMatchObject({
      headline: "예시 제목",
      url: `${ORIGIN}/guides/sample`,
      mainEntityOfPage: `${ORIGIN}/guides/sample`,
      datePublished: "2026-11-02",
      dateModified: "2026-11-09",
      description: "예시 요약",
      author: organizationRef(),
      publisher: organizationRef(),
    });
  });

  it("WebPage 는 받은 이름·주소·설명을 그대로 담는다", () => {
    const block = JSON.parse(webPageJsonLd({ locale: "en", name: "이름", canonical: `${ORIGIN}/en/type/a`, description: "설명" })) as Record<string, unknown>;
    expect(block).toMatchObject({ name: "이름", url: `${ORIGIN}/en/type/a`, inLanguage: "en", description: "설명" });
  });

  it("같은 입력으로 두 번 부르면 바이트가 같다", () => {
    expect(allBlocks()).toEqual(allBlocks());
    expect(websiteJsonLd({ locale: "ko", description: "d" })).toBe(websiteJsonLd({ locale: "ko", description: "d" }));
  });
});

describe("직렬화", () => {
  it("꺾쇠 여는 문자는 이스케이프되고 줄바꿈은 들어가지 않는다", () => {
    const json = serializeJsonLd({ a: "x</script><b>", b: "줄\n바꿈" });
    expect(json).not.toContain("<");
    expect(json).not.toContain("\n");
    expect(JSON.parse(json)).toEqual({ a: "x</script><b>", b: "줄\n바꿈" });
  });
});

describe("필수 속성 판정", () => {
  let good: Record<string, unknown> = {};

  beforeEach(() => {
    good = JSON.parse(articleJsonLd({ article: ARTICLE, canonical: `${ORIGIN}/guides/sample` })) as Record<string, unknown>;
  });

  it("@context 가 https 가 아니면 @context 가 빠진 것으로 본다", () => {
    expect(missingJsonLdProperties({ ...good, "@context": "http://schema.org" })).toContain("@context");
  });

  it("Article 에서 dateModified 를 빼면 dateModified 를 낸다", () => {
    const rest = { ...good };
    delete rest.dateModified;
    expect(missingJsonLdProperties(rest)).toEqual(["dateModified"]);
  });

  it("객체가 아니거나 모르는 형식이면 @type 을 낸다", () => {
    expect(missingJsonLdProperties("글")).toEqual(["@type"]);
    expect(missingJsonLdProperties({ "@type": "Recipe" })).toEqual(["@type"]);
  });

  it("FAQPage 의 mainEntity 가 비었거나 답이 없으면 mainEntity 를 낸다", () => {
    const base = { "@context": "https://schema.org", "@type": "FAQPage", inLanguage: "ko" };
    expect(missingJsonLdProperties({ ...base, mainEntity: [] })).toEqual(["mainEntity"]);
    expect(missingJsonLdProperties({ ...base, mainEntity: [{ "@type": "Question", name: "질문" }] })).toEqual(["mainEntity"]);
  });

  it("BreadcrumbList 의 칸이 비었거나 주소가 없으면 itemListElement 를 낸다", () => {
    const base = { "@context": "https://schema.org", "@type": "BreadcrumbList" };
    expect(missingJsonLdProperties({ ...base, itemListElement: [] })).toEqual(["itemListElement"]);
    expect(missingJsonLdProperties({ ...base, itemListElement: [{ "@type": "ListItem", position: 1, name: "처음" }] })).toEqual(["itemListElement"]);
  });

  it("Article 발행자의 url 이 빈 문자열이면 publisher 를 낸다", () => {
    expect(missingJsonLdProperties({ ...good, publisher: { ...organizationRef(), url: "" } })).toEqual(["publisher"]);
  });
});
