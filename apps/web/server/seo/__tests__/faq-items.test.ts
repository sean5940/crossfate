// @vitest-environment node
import { describe, expect, it, vi } from "vitest";

import { getFaq } from "@/lib/faq";

import { faqItemsFor, listFaqPages, normalizeFaqText } from "../faq-items";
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

describe("listFaqPages", () => {
  it("FAQ 를 보이는 홈만 모은다", () => {
    for (const locale of ["ko", "en"] as const) {
      const pages = listFaqPages(locale, KO_EN);
      expect(pages.map((p) => p.key)).toEqual(["home"]);
      for (const page of pages) expect(faqItemsFor(page, locale)).not.toBeNull();
    }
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
