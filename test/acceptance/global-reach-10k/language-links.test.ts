// @vitest-environment node
/**
 * 언어 고르기 줄이 쓸 링크를 정하는 `languageLinksFor` 를 본다. TC-global-reach-10k-021.
 * 줄을 그리는 컴포넌트는 서비스 공통 틀 몫이라 이 함수만 부른다.
 */

import { beforeAll, describe, expect, it, vi } from "vitest";

import type { LanguageLink } from "@/lib/i18n/language-links";

import { stubEnvs } from "../../../integration_test/acceptance/seo-geo-aeo/support/tc-helpers";

import { OPS_ENV, absolute, publicPages, sameForm, sitemapUrls } from "./support/seo-site";

vi.setConfig({ testTimeout: 60_000 });
vi.mock("@/node_modules/server-only/index.js", () => ({}));

beforeAll(() => {
  stubEnvs(OPS_ENV);
});

describe("언어 고르기 줄의 링크", () => {
  it("TC-global-reach-10k-021 등록표 짝일 때만 hreflang 을 달고 짝이 없으면 그 언어 첫 화면으로 간다(영어 판 없는 한국어 해설 글은 지금 없어 그 행은 보지 않는다)", async () => {
    const { languageLinksFor } = await import("@/lib/i18n/language-links");
    const { enabledLocales } = await import("@/i18n/config");
    const pages = await publicPages();
    const known = new Set((await sitemapUrls()).map(sameForm));

    const koreanGuidesWithoutEnglish = pages.filter((page) => page.kind === "guide" && page.paths.has("ko") && !page.paths.has("en"));
    expect(koreanGuidesWithoutEnglish.map((page) => page.key), "영어 판 없는 한국어 해설 글").toEqual([]);

    const englishHome: LanguageLink[] = [{ locale: "en", href: "/en", hreflang: null }];
    for (const path of ["/ko/santong", "/santong"]) {
      expect.soft(languageLinksFor(path, OPS_ENV), path).toEqual([{ locale: "en", href: "/en/santong", hreflang: "en" }]);
    }
    expect.soft(languageLinksFor("/ko/type", OPS_ENV), "/ko/type").toEqual([{ locale: "en", href: "/en/type", hreflang: "en" }]);
    for (const path of ["/ko/birth", "/ko/result/abc"]) {
      expect.soft(languageLinksFor(path, OPS_ENV), path).toEqual(englishHome);
    }

    // 유형 쪽은 등록표에 영어 짝이 있으면 그 짝으로, 없으면 영어 첫 화면으로 간다.
    const typePage = pages.find((page) => page.kind === "type" && page.paths.has("ko"));
    expect(typePage?.slug, "유형 slug").toBeTruthy();
    const typePair = typePage?.paths.get("en");
    expect
      .soft(languageLinksFor(`/ko/type/${typePage?.slug}`, OPS_ENV), "유형 쪽")
      .toEqual(typePair === undefined ? englishHome : [{ locale: "en", href: typePair, hreflang: "en" }]);

    const saju = pages.find((page) => page.kind === "system" && page.slug === "saju");
    expect(saju?.paths.get("en")).toBe("/en/system/saju");
    expect.soft(languageLinksFor("/ko/system/saju", OPS_ENV), "/ko/system/saju").toEqual([{ locale: "en", href: "/en/system/saju", hreflang: "en" }]);
    expect.soft(languageLinksFor("/en/system/saju", OPS_ENV), "/en/system/saju").toEqual([{ locale: "ko", href: saju?.paths.get("ko"), hreflang: "ko" }]);

    const open = enabledLocales(OPS_ENV);
    const wrong: string[] = [];
    const all: LanguageLink[] = [];
    for (const page of pages) {
      for (const [locale, path] of page.paths) {
        const links = languageLinksFor(path, OPS_ENV);
        all.push(...links);
        if (links.length !== open.length - 1) wrong.push(`${path}: 링크 ${links.length}개`);
        if (links.some((link) => link.locale === locale)) wrong.push(`${path}: 지금 언어가 있음`);
        for (const link of links) {
          if (link.hreflang !== null && (link.hreflang !== link.locale || link.href !== page.paths.get(link.locale))) wrong.push(`${path}: 등록표 짝과 다름 ${link.href}`);
          if (link.hreflang === null && page.paths.has(link.locale)) wrong.push(`${path}: 짝이 있는데 hreflang 이 없음 ${link.href}`);
          if (!known.has(sameForm(absolute(link.href)))) wrong.push(`${path}: 사이트맵 밖 ${link.href}`);
        }
      }
    }
    expect.soft(wrong, "어긋난 링크").toEqual([]);
    // 한국어에만 있는 공개 쪽은 나이표, 2028년 소개, 삼재, 해별 나이 열둘, 신살 열셋이다. 모두 영어 첫 화면으로 간다. 영어에만 있는 한국 이름 두 쪽과 서로 부르는 말 쪽은 한국어 첫 화면으로 간다. 그 뒤 열은 환갑·칠순·팔순 나이, 정월대보름 달 뜨는 시각, 설날 날짜와 연휴, 윷놀이, 제사상 차림, 제사 순서, 49재와 삼우제 날짜, 24절기, 입춘첩, 육십갑자 표다.
    expect.soft(all.filter((link) => link.hreflang === null).map((link) => link.href), "짝이 없는 링크").toEqual([...Array.from({ length: 28 }, () => "/en"), "/", "/", "/", "/en", "/en", "/en", "/en", "/en", "/en", "/en", "/en", "/en", "/en"]);
    expect.soft(all.filter((link) => link.hreflang !== null).length, "짝이 있는 링크 수").toBeGreaterThan(0);
  });
});
