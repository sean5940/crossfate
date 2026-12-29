import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import sitemap from "../../../app/sitemap";
import { NEWYEAR_CARD_LOCALES } from "../../../i18n/newyear-card-locales";
import { shelfPicture } from "../../../lib/newyear/card-shelf";
import { getGuideArticles } from "../../guides/guide-source";
import { DDI_SLUGS } from "../../newyear/constants";
import { ddiHubUpdated, DDI_STORY_UPDATED } from "../../newyear/ddi-story";
import { compareDepth } from "../../systems/compare-depth";
import { systemDepth } from "../../systems/system-depth";
import { buildSitemap } from "../sitemap-entries";

const ORIGIN = "https://crossfate.app";

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", ORIGIN);
  vi.stubEnv("ENABLED_LOCALES", "ko,en");
  vi.stubEnv("SEO_GEO_AEO_INDEXING", "on");
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("사이트맵 항목", () => {
  it("표지가 켜지고 ko·en 이 켜져 있으면 두 언어판 홈이 운영 주소로 들어간다", () => {
    const urls = buildSitemap().map((e) => e.url);
    expect(urls).toContain(`${ORIGIN}/`);
    expect(urls).toContain(`${ORIGIN}/en`);
  });

  it("화면에 고친 날을 적는 해설 글과 체계 해설과 비교와 띠별 운세만 lastModified 를 갖고 다른 항목에는 키 자체가 없다", () => {
    const articles = getGuideArticles().filter((a) => a.lang === "ko" || a.lang === "en");
    const entries = buildSitemap();
    const guideEntries = entries.filter((e) => /\/guides\/[^/]+$/.test(e.url));
    expect(guideEntries).toHaveLength(articles.length);
    for (const e of guideEntries) {
      const lang = e.url.startsWith(`${ORIGIN}/en/`) ? "en" : "ko";
      const slug = e.url.slice(e.url.lastIndexOf("/") + 1);
      expect(e.lastModified).toBe(articles.find((a) => a.slug === slug && a.lang === lang)?.dateModified);
    }
    const explained = entries.filter((e) => /\/(system|compare)\/[^/]+$/.test(e.url));
    expect(explained).toHaveLength(2 * (4 + 6));
    for (const e of explained) {
      const lang = e.url.startsWith(`${ORIGIN}/en/`) ? "en" : "ko";
      const depth = e.url.includes("/system/") ? systemDepth : compareDepth;
      expect(e.lastModified, e.url).toBe(depth(lang, e.url.slice(e.url.lastIndexOf("/") + 1))?.dateModified);
      expect(e.lastModified, e.url).toBeDefined();
    }
    // 두 언어 모두 띠 열두 쪽과 모음에 긴 글이 있다.
    const ddi = entries.filter((e) => /\/newyear\/ddi(\/|$)/.test(e.url));
    const dated = ddi.filter((e) => "lastModified" in e);
    expect(dated.map((e) => e.url)).toHaveLength(2 * (12 + 1));
    for (const e of dated) expect(e.lastModified, e.url).toBe(e.url.endsWith("/newyear/ddi") ? ddiHubUpdated("ko") : DDI_STORY_UPDATED.ko);
    const others = entries.filter((e) => ![...guideEntries, ...explained, ...dated].includes(e));
    expect(others.length).toBeGreaterThan(0);
    for (const e of others) expect("lastModified" in e, e.url).toBe(false);
  });

  it("항목의 대체 주소는 같은 페이지의 언어판 주소와 x-default 다", () => {
    const home = buildSitemap().find((e) => e.url === `${ORIGIN}/en`);
    expect(home?.alternates?.languages).toEqual({ ko: `${ORIGIN}/`, en: `${ORIGIN}/en`, "x-default": `${ORIGIN}/` });
  });

  it("유형 목록은 한국어와 영어 주소로 들어가고 두 항목의 대체 주소가 같다", () => {
    const entries = buildSitemap();
    const hubs = entries.filter((e) => /\/type$/.test(e.url));
    expect(hubs.map((e) => e.url)).toEqual([`${ORIGIN}/type`, `${ORIGIN}/en/type`]);
    for (const hub of hubs) {
      expect(hub.alternates?.languages).toEqual({ ko: `${ORIGIN}/type`, en: `${ORIGIN}/en/type`, "x-default": `${ORIGIN}/type` });
    }
  });

  it("뽑기 화면은 한국어와 영어 주소로 들어가고 두 항목의 대체 주소가 같다", () => {
    const draw = buildSitemap().filter((e) => /\/santong$/.test(e.url));
    expect(draw.map((e) => e.url)).toEqual([`${ORIGIN}/santong`, `${ORIGIN}/en/santong`]);
    for (const entry of draw) {
      expect(entry.alternates?.languages).toEqual({ ko: `${ORIGIN}/santong`, en: `${ORIGIN}/en/santong`, "x-default": `${ORIGIN}/santong` });
    }
  });

  it.each(["manse", "iljin", "taekil", "taekil/sonnal"])("%s 화면은 언어마다 한 번 들어가고 서로를 대체 주소로 가리킨다", (path) => {
    const entries = buildSitemap();
    const languages = { ko: `${ORIGIN}/${path}`, en: `${ORIGIN}/en/${path}`, "x-default": `${ORIGIN}/${path}` };
    for (const url of [languages.ko, languages.en]) {
      expect(entries.filter((e) => e.url === url)).toEqual([{ url, alternates: { languages } }]);
    }
  });

  it("연하장만 그림 주소를 함께 싣고 그 그림이 화면의 그림과 같다", () => {
    vi.stubEnv("ENABLED_LOCALES", "ko,en,ja,zh-hant,th");
    const pictured = buildSitemap().filter((e) => "images" in e);
    expect(pictured.map((e) => e.url)).toEqual(["", "/en", "/ja", "/zh-hant", "/th"].map((head) => `${ORIGIN}${head}/newyear/card`));
    for (const [index, lang] of NEWYEAR_CARD_LOCALES.entries()) {
      expect(pictured[index]?.images).toEqual(DDI_SLUGS.map((slug) => `${ORIGIN}${shelfPicture(lang, slug)}`));
    }
  });

  it("일본어가 켜지면 번역이 있는 화면만 일본어 주소가 더해진다", () => {
    vi.stubEnv("ENABLED_LOCALES", "ko,en,ja");
    const heads = new Set(
      buildSitemap()
        .filter((e) => e.url.startsWith(`${ORIGIN}/ja`))
        .map((e) => new URL(e.url).pathname.split("/")[2] ?? ""),
    );
    // 약관은 한국어와 영어에만 있다.
    expect([...heads].sort()).toEqual(["", "bell", "calendar", "careful-year", "compare", "guides", "iljin", "jesa", "korean-name", "lunar", "manse", "match", "method", "name-match", "newyear", "santong", "system", "taekil", "type", "what-to-call", "year", "zodiac", "zodiac-match"]);
    const hub = buildSitemap().find((e) => e.url === `${ORIGIN}/ja/type`);
    expect(hub?.alternates?.languages).toEqual({ ko: `${ORIGIN}/type`, en: `${ORIGIN}/en/type`, ja: `${ORIGIN}/ja/type`, "x-default": `${ORIGIN}/type` });
  });

  it("일본어가 꺼져 있으면 일본어 홈 주소가 없다", () => {
    expect(buildSitemap().filter((e) => e.url.startsWith(`${ORIGIN}/ja`))).toEqual([]);
  });

  it("표지가 꺼지면 사이트 주소 환경값이 없어도 빈 사이트맵을 낸다", () => {
    vi.stubEnv("SEO_GEO_AEO_INDEXING", "off");
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "");
    expect(sitemap()).toEqual([]);
  });

  it("표지가 꺼진 채로 등록표를 부르면 해설 글 항목이 없다", () => {
    vi.stubEnv("SEO_GEO_AEO_INDEXING", "off");
    expect(buildSitemap().filter((e) => e.url.includes("/guides"))).toEqual([]);
  });
});
