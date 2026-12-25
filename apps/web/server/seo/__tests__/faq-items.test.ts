// @vitest-environment node
import { TYPE_KEYS } from "@crossfate/axes";
import type { TypeKey } from "@crossfate/axes";
import { afterEach, describe, expect, it, vi } from "vitest";

import { getFaq } from "@/lib/faq";
import { typeFaqItems } from "@/server/type-pages/type-page-content";

import { faqItemsFor, listFaqPages, normalizeFaqText } from "../faq-items";
import { faqJsonLdBlock } from "../page-json-ld";
import { findPublicPage, type PublicPage } from "../public-pages";

const KO_EN = { ENABLED_LOCALES: "ko,en" };

vi.mock("@/lib/faq", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/faq")>();
  return { ...actual, getFaq: vi.fn(actual.getFaq) };
});

function home(): PublicPage {
  const page = findPublicPage("home", KO_EN);
  if (page === null) throw new Error("홈이 등록표에 없다");
  return page;
}

function typePage(typeKey: TypeKey): PublicPage {
  const page = findPublicPage(`type:${typeKey}`, KO_EN);
  if (page === null) throw new Error(`유형 페이지가 등록표에 없다: ${typeKey}`);
  return page;
}

describe("faqItemsFor", () => {
  it.each(["ko", "en"] as const)("홈의 %s 판은 화면 FAQ 와 같은 순서로 질문과 답을 낸다", (locale) => {
    const expected = getFaq(locale).map(({ q, a }) => ({ question: q, answer: a }));
    expect(expected.length).toBeGreaterThan(0);
    expect(faqItemsFor(home(), locale)).toEqual(expected);
  });

  it("홈이 아닌 페이지는 null 이다", () => {
    const system = findPublicPage("system:saju", KO_EN);
    if (system === null) throw new Error("체계 해설이 등록표에 없다");
    expect(faqItemsFor(system, "ko")).toBeNull();
  });

  it("그 언어판 경로가 없는 홈은 null 이다", () => {
    const koOnly: PublicPage = { ...home(), paths: new Map([["ko", "/"]]) };
    expect(faqItemsFor(koOnly, "en")).toBeNull();
    expect(faqItemsFor(koOnly, "ko")).not.toBeNull();
  });

  it("FAQ 문답이 하나도 없으면 null 이다", () => {
    vi.mocked(getFaq).mockReturnValueOnce([]);
    expect(faqItemsFor(home(), "ko")).toBeNull();
  });

  it("답에 든 태그 조각은 지우고 글자만 낸다", () => {
    vi.mocked(getFaq).mockReturnValueOnce([{ q: "질문", a: "<b>굵게</b> 답" }]);
    expect(faqItemsFor(home(), "ko")).toEqual([{ question: "질문", answer: "굵게 답" }]);
  });
});

describe("faqItemsFor 유형 페이지", () => {
  it("한국어 유형 32개는 모두 유형 문구의 질문 둘과 고정 질문 하나, 모두 셋을 낸다", () => {
    for (const typeKey of TYPE_KEYS) {
      expect(faqItemsFor(typePage(typeKey), "ko")).toEqual(typeFaqItems(typeKey));
      expect(typeFaqItems(typeKey)).toHaveLength(3);
    }
  });

  it("영어 판은 영어 문답 셋을 내고 문답이 없는 언어는 null 이다", () => {
    const page = typePage(TYPE_KEYS[0]!);
    expect(page.paths.get("en")).toBeDefined();
    expect(faqItemsFor(page, "en")).toEqual(typeFaqItems(TYPE_KEYS[0]!, "en"));
    expect(faqItemsFor(page, "en")).toHaveLength(3);
    expect(faqItemsFor(page, "th")).toBeNull();
  });

  it("한국어 경로가 없는 유형 페이지는 null 이다", () => {
    const enOnly: PublicPage = { ...typePage(TYPE_KEYS[0]!), paths: new Map([["en", "/en/type/x"]]) };
    expect(faqItemsFor(enOnly, "ko")).toBeNull();
  });
});

describe("listFaqPages", () => {
  it("한국어와 영어가 홈과 유형 32개를 모은다", () => {
    const ko = listFaqPages("ko", KO_EN);
    expect(ko.map((p) => p.key)).toEqual(["home", ...TYPE_KEYS.map((typeKey) => `type:${typeKey}`)]);
    expect(ko).toHaveLength(33);
    expect(listFaqPages("en", KO_EN).map((p) => p.key)).toEqual(ko.map((p) => p.key));
    for (const page of ko) expect(faqItemsFor(page, "ko")).not.toBeNull();
  });
});

describe("faqJsonLdBlock", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("색인 표지가 켜지면 FAQPage 블록의 질문이 화면 FAQ 와 같은 순서로 나온다", () => {
    vi.stubEnv("SEO_GEO_AEO_INDEXING", "on");
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://crossfate.app");
    const typeKey = TYPE_KEYS[0]!;
    const items = typeFaqItems(typeKey);

    const block = faqJsonLdBlock(typePage(typeKey), "ko", items);

    const parsed = JSON.parse(block ?? "null") as { "@type": string; mainEntity: { name: string }[] };
    expect(parsed["@type"]).toBe("FAQPage");
    expect(parsed.mainEntity.map((entity) => entity.name)).toEqual(items.map((item) => item.question));
  });

  it("색인 표지가 꺼지면 같은 입력에도 null 이다", () => {
    vi.stubEnv("SEO_GEO_AEO_INDEXING", "off");
    const typeKey = TYPE_KEYS[0]!;

    expect(faqJsonLdBlock(typePage(typeKey), "ko", typeFaqItems(typeKey))).toBeNull();
  });
});

describe("normalizeFaqText", () => {
  it("여러 공백과 탭과 개행은 공백 하나로 접고 앞뒤 공백은 지운다", () => {
    expect(normalizeFaqText(" a \n\t b ")).toBe("a b");
  });

  it("빈 문자열은 빈 문자열이다", () => {
    expect(normalizeFaqText("")).toBe("");
  });
});
