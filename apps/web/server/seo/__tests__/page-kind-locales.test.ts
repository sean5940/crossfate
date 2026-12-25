import type { Metadata } from "next";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { alternatesMetadata, pageAlternates } from "../alternates";
import { SITE_LOCALES } from "../locales";
import { metadataAlternatesFromRegistry } from "../metadata-alternates-check";
import { listPublicPages, PAGE_KIND_LOCALES } from "../public-pages";
import { buildSitemap } from "../sitemap-entries";

beforeEach(() => {
  vi.stubEnv("ENABLED_LOCALES", "ko,en");
  vi.stubEnv("GLOBAL_LAUNCH", "on");
  vi.stubEnv("SEO_GEO_AEO_INDEXING", "on");
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://crossfate.app");
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("페이지 종류별 언어", () => {
  it("registry paths drop english for korean-only kinds", () => {
    const pages = listPublicPages();
    for (const page of pages) {
      const allowed = PAGE_KIND_LOCALES[page.kind];
      if (allowed === "enabled") continue;
      // 이 시험은 한국어와 영어만 켠다. 번역이 있어도 꺼진 언어의 주소는 없어야 한다.
      // 해 소개는 해마다 언어가 다르다. 2028년은 한국어뿐이다.
      const open: readonly string[] = page.key === "year_info:2028" ? ["ko"] : ["ko", "en"];
      expect([...page.paths.keys()], page.key).toEqual(allowed.filter((locale) => open.includes(locale)));
    }
    expect(PAGE_KIND_LOCALES.omikuji).toEqual(["ko", "en", "ja", "zh-hant", "th", "vi"]);
    expect(PAGE_KIND_LOCALES.type_index).toEqual(["ko", "en", "ja", "zh-hant", "th", "vi"]);

    const sitemapUrls = buildSitemap().map((e) => e.url);
    expect(sitemapUrls.filter((u) => /\/en\/manse$/.test(u))).toHaveLength(1);
    expect(sitemapUrls.filter((u) => /\/en\/type$/.test(u))).toHaveLength(1);
  });

  it("public page metadata alternates come from the registry", () => {
    let checked = 0;
    for (const page of listPublicPages()) {
      for (const locale of SITE_LOCALES) {
        if (!page.paths.has(locale)) continue;
        checked += 1;
        expect(metadataAlternatesFromRegistry(page, locale, { alternates: alternatesMetadata(page, locale) }), page.key).toEqual([]);
      }
    }
    expect(checked).toBeGreaterThan(90);
  });

  it("등록표와 다른 메타데이터는 이유를 낸다", () => {
    const page = listPublicPages().find((p) => p.key === "system:saju");
    if (!page) throw new Error("등록표에 시험 대상이 없다");
    const { canonical, languages } = pageAlternates(page, "ko");
    const lines = (alternates: Metadata["alternates"]) => metadataAlternatesFromRegistry(page, "ko", { alternates });

    expect(lines(undefined).length).toBeGreaterThan(0);
    expect(lines({ canonical: "https://crossfate.app/other", languages })).toHaveLength(1);
    expect(lines({ canonical, languages: { ko: canonical } }).length).toBeGreaterThan(0);
    expect(lines({ canonical, languages: { ...languages, ja: "https://crossfate.app/ja" } })).toHaveLength(1);
    // 이 시험은 일본어를 켜지 않아 등록표에 일본어 경로가 없다.
    expect(metadataAlternatesFromRegistry(page, "ja", {})).toHaveLength(1);
  });
});
