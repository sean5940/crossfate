import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { languageLinksFor } from "@/lib/i18n/language-links";
import { RELEASE_BUILD_DEFAULTS } from "@/scripts/release/build-env.mjs";

import { pageAlternates } from "../alternates";
import { findPublicPage } from "../public-pages";
import { privateDisallowPaths } from "../robots-rules";
import { buildSitemap } from "../sitemap-entries";

const ORIGIN = "https://crossfate.app";

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", ORIGIN);
  for (const [key, value] of Object.entries(RELEASE_BUILD_DEFAULTS)) vi.stubEnv(key, value);
});

afterEach(() => {
  vi.unstubAllEnvs();
});

// 글만 넣고 닫아 둔 베트남어가 운영 목록에 섞이면 여기서 걸린다.
describe("운영 빌드가 여는 언어", () => {
  it("사이트맵에 다섯 언어의 첫 화면과 제야의 종이 들어가고 베트남어 주소는 없다", () => {
    const urls = buildSitemap().map((e) => e.url);
    for (const path of ["/", "/en", "/ja", "/zh-hant", "/th"]) expect(urls, path).toContain(`${ORIGIN}${path}`);
    for (const path of ["/bell", "/en/bell", "/ja/bell", "/zh-hant/bell", "/th/bell"]) expect(urls, path).toContain(`${ORIGIN}${path}`);
    expect(urls.filter((url) => /\/vi(\/|$)/.test(new URL(url).pathname))).toEqual([]);
  });

  it("번체와 태국어의 약관 주소는 사이트맵에 없다", () => {
    expect(buildSitemap().filter((e) => /\/(zh-hant|th)\/legal\//.test(e.url))).toEqual([]);
  });

  it("첫 화면의 대체 주소는 다섯 언어와 x-default 다", () => {
    const home = findPublicPage("home");
    expect(home && pageAlternates(home, "th")).toEqual({
      canonical: `${ORIGIN}/th`,
      languages: {
        ko: `${ORIGIN}/`,
        en: `${ORIGIN}/en`,
        ja: `${ORIGIN}/ja`,
        "zh-Hant": `${ORIGIN}/zh-hant`,
        th: `${ORIGIN}/th`,
        "x-default": `${ORIGIN}/`,
      },
    });
  });

  it("태국어 첫 화면의 언어 이동은 나머지 네 언어로 간다", () => {
    expect(languageLinksFor("/th").map(({ href }) => href)).toEqual(["/", "/en", "/ja", "/zh-hant"]);
  });

  it("robots 는 번체와 태국어의 결과·궁합·초대 주소도 막는다", () => {
    const paths = privateDisallowPaths();
    expect(paths).toHaveLength(15);
    for (const locale of ["zh-hant", "th"]) {
      expect(paths).toEqual(expect.arrayContaining([`/${locale}/result/`, `/${locale}/match/`, `/${locale}/invite/`]));
    }
  });
});
