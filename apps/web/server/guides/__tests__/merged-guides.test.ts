// 합친 해설 글: 옛 주소가 한 번에 새 주소로 가는지, 색인용 목록에 옛 주소가 남지 않는지, 글에 적은 예가 엔진과 같은지 본다.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { computePillars } from "@crossfate/engines";

import { publicPath } from "@/i18n/public-path";
import { findGuide as findSystem } from "@/lib/systemGuide";
import { pageAlternates } from "@/server/seo/alternates";
import { findPublicPage, listPublicPages } from "@/server/seo/public-pages";

import { guideIndexItems } from "../guide-index";
import { guideRedirectFor, guideRedirectsForConfig } from "../guide-redirects";
import { getGuideArticles } from "../guide-source";
import { GUIDE_LANGS } from "../guide-types";
import { MERGED_GUIDES, mergedGuidePath } from "../merged-guides";

vi.mock("@/server/seo/release", () => ({ isIndexingReleased: () => true, SEO_INDEXING_ENV: "SEO_GEO_AEO_INDEXING" }));

const SIX = GUIDE_LANGS.join(",");
const ENV = { ENABLED_LOCALES: SIX };
const CASES = GUIDE_LANGS.flatMap((lang) => [
  [lang, publicPath(lang, "/guides/what-is-saju"), publicPath(lang, "/system/saju")] as const,
  [lang, publicPath(lang, "/guides/saju-vs-astrology"), publicPath(lang, "/compare/saju-vs-western")] as const,
]);

beforeEach(() => {
  vi.stubEnv("ENABLED_LOCALES", SIX);
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://crossfate.app");
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("합친 해설 글의 옛 주소", () => {
  it("여섯 언어의 두 글이라 열두 개다", () => {
    expect(new Set(CASES.map(([, from]) => from)).size).toBe(12);
  });

  it.each(CASES)("%s %s 는 308 한 번으로 %s 에 간다", (_, from, to) => {
    expect(guideRedirectFor(from, ENV)).toEqual({ status: 308, location: to });
    expect(guideRedirectFor(to, ENV)).toBeNull();
  });

  it("접두어를 붙인 한국어 주소도 접두어 없는 새 주소로 한 번에 간다", () => {
    expect(guideRedirectFor("/ko/guides/what-is-saju", ENV)?.location).toBe("/system/saju");
    expect(guideRedirectFor("/ko/guides/saju-vs-astrology", ENV)?.location).toBe("/compare/saju-vs-western");
  });

  it("닫힌 언어의 주소에는 규칙을 두지 않는다", () => {
    expect(guideRedirectFor("/ja/guides/what-is-saju", { ENABLED_LOCALES: "ko,en" })).toBeNull();
  });

  it("같은 출발 주소를 두 규칙이 다투지 않는다", () => {
    const sources = guideRedirectsForConfig(ENV).map((rule) => rule.source);
    expect(new Set(sources).size).toBe(sources.length);
  });

  it("글 출처와 공개 페이지 목록, 언어 대체 주소에 옛 주소가 없다", () => {
    const old = new Set(CASES.map(([, from]) => from));
    const slugs: readonly string[] = MERGED_GUIDES.map((merged) => merged.slug);
    expect(getGuideArticles().filter((article) => slugs.includes(article.slug))).toEqual([]);
    const pages = listPublicPages(ENV);
    expect(pages.length).toBeGreaterThan(0);
    expect(pages.flatMap((page) => [...page.paths.values()]).filter((path) => old.has(path))).toEqual([]);
    for (const merged of MERGED_GUIDES) {
      const page = findPublicPage(`${merged.kind}:${merged.target}`);
      if (!page) throw new Error(`${merged.target} 이 공개 목록에 없다`);
      const { canonical, languages } = pageAlternates(page, "en");
      expect(new URL(canonical).pathname).toBe(mergedGuidePath("en", merged));
      expect(new URL(languages.ko ?? "").pathname).toBe(mergedGuidePath("ko", merged));
    }
  });
});

describe("해설 글 목록", () => {
  it.each(GUIDE_LANGS)("%s 목록은 열 줄이고 두 글 자리에 합친 페이지가 짧은 답과 함께 있다", (lang) => {
    const items = guideIndexItems(lang);
    expect(items).toHaveLength(10);
    expect([items[1]?.href, items[2]?.href]).toEqual(MERGED_GUIDES.map((merged) => mergedGuidePath(lang, merged)));
    for (const item of items) {
      expect(item.title.trim(), item.slug).not.toBe("");
      expect(item.shortAnswer.trim(), item.slug).not.toBe("");
      if (lang !== "ko") expect(item.title + item.shortAnswer, item.slug).not.toMatch(/[가-힣]/);
    }
  });
});

describe("사주 해설에 적은 입춘 앞뒤의 예", () => {
  it("1990년 2월 3일은 기사년이고 2월 5일은 경오년이다", () => {
    // 그날 어느 시각에 태어나도 같아야 「2월 3일생」 이라고 쓸 수 있다.
    for (const time of [undefined, "00:00", "23:59"]) {
      expect(computePillars({ date: "1990-02-03", time }).year).toBe("기사");
      expect(computePillars({ date: "1990-02-05", time }).year).toBe("경오");
    }
  });

  it.each(GUIDE_LANGS)("%s 해설은 그 두 날을 예로 들고 만세력으로 가는 글을 갖는다", (lang) => {
    const saju = findSystem(lang, "saju");
    expect(saju?.how.some((step) => step.detail.includes("1990"))).toBe(true);
    expect(saju?.calculator?.cta).toBeTruthy();
  });
});
