import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { comparePageElement, systemGuidePageElement } from "@/test-support/page-elements";

import { bodyParagraphsOf, normalizeParagraphText, paragraphOverlaps, type BodyPage } from "../body-overlap";
import { publicPageSlugs } from "../public-pages";

vi.setConfig({ testTimeout: 60_000 });

beforeEach(() => {
  vi.stubEnv("ENABLED_LOCALES", "ko,en");
  vi.stubEnv("GLOBAL_LAUNCH", "on");
  vi.stubEnv("SEO_GEO_AEO_INDEXING", "on");
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://crossfate.app");
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("본문 문단 뽑기", () => {
  it("body paragraphs skip template text", () => {
    const html = [
      "<p>영역 밖</p>",
      '<main class="a>b" data-cf-body="">',
      "<!-- <p>주석</p> --><script>'<p>스크립트</p>'</script>",
      "<p>첫<b> 문단</b><br/>이에요</p>",
      '<div data-cf-template=""><p>틀 문구</p><ul><li>틀 줄</li></ul></div>',
      '<p data-cf-template="">틀 문단</p>',
      '<p title="data-cf-template">속성 값은 표지가 아니에요</p>',
      "<ul><li><p>안쪽</p></li></ul><p> </p><img src=x><h2>제목</h2>",
      "<table><tr><td>칸 &amp; 칸</td></tr></table>",
      "</main><p>뒤쪽 밖</p>",
    ].join("");
    expect(bodyParagraphsOf(html)).toEqual([
      "첫 문단이에요",
      "속성 값은 표지가 아니에요",
      "안쪽",
      "안쪽",
      "칸 & 칸",
    ]);
  });

  it("본문 영역이 없으면 던진다", () => {
    expect(() => bodyParagraphsOf("<main><p>a</p></main>")).toThrow();
  });

  it("엔티티를 한 번만 풀고 공백을 한 칸으로 줄인다", () => {
    expect(normalizeParagraphText("  a&amp;b\n  c ")).toBe("a&b c");
    expect(normalizeParagraphText("&amp;lt; &#38; &#x27; <b>굵게</b>")).toBe("&lt; & ' 굵게");
  });

  it("같은 언어의 서로 다른 페이지만 견준다", () => {
    const page = (locale: "ko" | "en", url: string, paragraphs: string[]): BodyPage => ({ locale, url, paragraphs });
    expect(
      paragraphOverlaps([page("ko", "/a", ["x", "x", "y"]), page("en", "/en/a", ["x"]), page("ko", "/b", ["z", "x", "x"])]),
    ).toEqual([{ locale: "ko", a: "/a", b: "/b", text: "x" }]);
  });
});

describe("체계 해설과 비교 페이지", () => {
  it.each(["ko", "en"] as const)("system and compare body paragraphs do not overlap (%s)", async (locale) => {
    const pages: BodyPage[] = [];
    for (const slug of publicPageSlugs("system")) {
      const html = renderToStaticMarkup(await systemGuidePageElement(slug, locale));
      pages.push({ locale, url: `system/${slug}`, paragraphs: bodyParagraphsOf(html) });
    }
    for (const slug of publicPageSlugs("compare")) {
      const html = renderToStaticMarkup(await comparePageElement(slug, locale));
      pages.push({ locale, url: `compare/${slug}`, paragraphs: bodyParagraphsOf(html) });
    }
    expect(pages.every((p) => p.paragraphs.length > 10)).toBe(true);
    expect(paragraphOverlaps(pages).map((o) => `${o.a} | ${o.b} | ${o.text}`)).toEqual([]);
  });
});
