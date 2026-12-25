// @vitest-environment node
/**
 * 해설 글 목록·홈 링크·결과 만들기 링크·없는 글 404 인수 테스트: 목록과 홈 링크(028), 글 아래 생년월일 입력 링크(030), 없는 글 이름(031).
 */

import { JSDOM } from "jsdom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { getGuideArticles } from "@/server/guides/guide-source";
import type { GuideLang } from "@/server/guides/guide-types";

import { ENV_GUIDES, GUIDE_LANGS, ENV_JA, ENV_OPS, PROD_ORIGIN } from "./support/constants";
import { pathOf } from "./support/paths";
import { pp } from "./support/public-urls";
import { resetRequestHost, setRequestHost } from "./support/request-host";
import { attempt, errorText, llmsBody, mdLinks, renderOutcome, sitemapLocs, stubEnvs } from "./support/tc-helpers";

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
  vi.unstubAllEnvs();
  resetRequestHost();
});

const KEY = (name: string) => `ux.seo_geo_aeo.${name}`;
/** 첫 화면의 해설 버튼 Key 다. 첫 화면 배치를 바꾼 crossfate-s3-design-md 레지스트리 값이다. */
const HOME_GUIDES_LINK = "ux.crossfate_s3_design_md.01.guides_link";

function parse(html: string): Document {
  return new JSDOM(html).window.document;
}

describe("해설 글 목록과 홈 링크", () => {
  it("TC-seo-geo-aeo-028 해설 글 목록이 그 언어 글 전부로 잇고 언어마다 홈에서 목록으로 간다", async () => {
    const copy = await attempt(() => import("@/server/guides/guide-ui-copy"));
    const routing = await attempt(() => import("@/server/guides/guide-routing"));
    expect(copy.ok, copy.ok ? "" : errorText(copy.error)).toBe(true);
    expect(routing.ok, routing.ok ? "" : errorText(routing.error)).toBe(true);
    const articles = getGuideArticles();
    expect(articles.length, "글 출처 글 수").toBe(GUIDE_LANGS.length * 8);

    stubEnvs({ ...ENV_GUIDES });
    for (const lang of GUIDE_LANGS) {
      const uiCopy = copy.ok ? copy.value.GUIDE_UI_COPY[lang] : null;
      const listed = await renderOutcome(PROD_ORIGIN + pp(lang, "/guides"));
      expect(listed.state, `${lang} 목록 렌더 ${listed.error}`).toBe("ok");
      const doc = parse(listed.html);
      expect(doc.querySelector(`[data-ux-key="${KEY("02.page_title")}"]`)?.textContent?.trim(), `${lang} 목록 제목`).toBe(uiCopy?.indexTitle);

      const own = (routing.ok ? routing.value.guidesOf(articles, lang) : []).map((a) => ({ href: pp(lang, `/guides/${a.slug}`), title: a.title }));
      // 같은 물음에 답하던 두 글의 자리에는 합친 페이지로 가는 링크가 있다.
      for (const [index, path] of ["/system/saju", "/compare/saju-vs-western"].entries()) {
        const merged = await renderOutcome(PROD_ORIGIN + pp(lang, path));
        const h1 = parse(merged.html).querySelector("h1")?.textContent ?? "";
        own.splice(index + 1, 0, { href: pp(lang, path), title: h1 });
      }
      const links = [...doc.querySelectorAll(`[data-ux-key="${KEY("02.article_list")}"] [data-ux-key="${KEY("02.article_link")}"]`)];
      expect(links.length, `${lang} 목록 링크 수`).toBe(10);
      expect(links.map((a) => a.getAttribute("href")), `${lang} 링크 href 차례`).toEqual(own.map((a) => a.href));
      // h1 은 두 줄로 나뉘어 빈칸이 다를 수 있다.
      const bare = (text: string | null) => (text ?? "").replace(/\s/g, "");
      expect(links.map((a) => bare(a.textContent)), `${lang} 링크 글`).toEqual(own.map((a) => bare(a.title)));

      const home = await renderOutcome(PROD_ORIGIN + pp(lang, ""));
      expect(home.state, `${lang} 홈 렌더 ${home.error}`).toBe("ok");
      const homeLinks = [...parse(home.html).querySelectorAll(`[data-ux-key="${HOME_GUIDES_LINK}"]`)];
      expect(homeLinks.length, `${lang} 홈 목록 링크 수`).toBe(1);
      expect(homeLinks[0]?.getAttribute("href"), `${lang} 홈 링크 href`).toBe(lang === "ko" ? "/guides" : `/${lang}/guides`);
      expect(homeLinks[0]?.textContent?.trim(), `${lang} 홈 링크 글`).toBe(uiCopy?.homeLink);
    }

    // 해설 글이 없는 중국어 간체 홈에는 링크가 없다.
    stubEnvs({ ENABLED_LOCALES: "ko,en,ja,zh-hans" });
    const plainHome = await renderOutcome(`${PROD_ORIGIN}/zh-hans`);
    expect(plainHome.state, `zh-hans 홈 렌더 ${plainHome.error}`).toBe("ok");
    expect(parse(plainHome.html).querySelectorAll(`[data-ux-key="${HOME_GUIDES_LINK}"]`).length, "zh-hans 홈 목록 링크 수").toBe(0);
  }, 300_000);
});

describe("글 아래 결과 만들기 링크", () => {
  it("TC-seo-geo-aeo-030 해설 글 전부 아래에 그 언어 생년월일 입력으로 가는 링크가 있다", async () => {
    // 모든 언어의 글을 보려고 글이 있는 언어를 다 켠다.
    stubEnvs({ ...ENV_GUIDES });
    const articles = getGuideArticles();
    expect(articles.length, "검사할 글 수").toBeGreaterThan(0);
    const routing = await attempt(() => import("@/server/guides/guide-routing"));
    expect(routing.ok, routing.ok ? "" : errorText(routing.error)).toBe(true);
    const paths = Object.fromEntries(GUIDE_LANGS.map((lang) => [lang, routing.ok ? routing.value.birthInputPath(lang) : ""])) as Record<GuideLang, string>;

    const problems: string[] = [];
    for (const article of articles) {
      const label = `${article.lang}/${article.slug}`;
      const rendered = await renderOutcome(PROD_ORIGIN + pp(article.lang, `/guides/${article.slug}`));
      if (rendered.state !== "ok") {
        problems.push(`${label}: 렌더 ${rendered.state} ${rendered.error}`);
        continue;
      }
      const doc = parse(rendered.html);
      const body = doc.querySelector(`[data-ux-key="${KEY("01.body")}"]`);
      const paragraphs = body === null ? [] : [...body.querySelectorAll("p")];
      const lastParagraph = paragraphs[paragraphs.length - 1];
      const expectedHref = paths[article.lang];
      const after = [...doc.querySelectorAll("a")].filter(
        (a) =>
          a.getAttribute("href") === expectedHref &&
          lastParagraph !== undefined &&
          Boolean(lastParagraph.compareDocumentPosition(a) & 4 /* DOCUMENT_POSITION_FOLLOWING */),
      );
      if (after.length < 1) problems.push(`${label}: 본문 마지막 p 뒤에 ${expectedHref} 링크 없음`);
    }
    expect(problems.slice(0, 10), `링크 어긋남 ${problems.length}건 (앞 10건)`).toEqual([]);

    for (const lang of GUIDE_LANGS) {
      const path = paths[lang];
      expect(path.startsWith(lang === "ko" ? "/birth" : `/${lang}/`), `birthInputPath('${lang}') 모양 ${path}`).toBe(true);
      const page = await renderOutcome(PROD_ORIGIN + path);
      expect(page.state, `${lang} 생년월일 입력 렌더 ${page.error}`).toBe("ok");
    }
  }, 300_000);
});

describe("없는 해설 글 이름", () => {
  it("TC-seo-geo-aeo-031 어느 언어판으로도 없는 해설 글 이름은 404 이고 사이트맵·llms.txt 에 없다", async () => {
    const articles = getGuideArticles();
    expect(articles.length, "글 출처 글 수").toBeGreaterThan(0);
    expect(articles.some((a) => a.slug === "no-such-guide"), "no-such-guide 가 글 출처에 없음").toBe(false);

    const redirects = await attempt(() => import("@/server/guides/guide-redirects"));
    expect(redirects.ok, redirects.ok ? "" : errorText(redirects.error)).toBe(true);
    const cases = [
      ["/guides/no-such-guide", ENV_OPS],
      ["/en/guides/no-such-guide", ENV_OPS],
      ["/ja/guides/no-such-guide", ENV_JA],
    ] as const;
    for (const [path, env] of cases) {
      expect(redirects.ok && redirects.value.guideRedirectFor(path, env), `guideRedirectFor(${path})`).toBeNull();
    }

    for (const lang of ["ko", "en"] as const) {
      const rendered = await renderOutcome(PROD_ORIGIN + pp(lang, "/guides/no-such-guide"));
      expect(rendered.state, `${lang} 없는 글 페이지 ${rendered.error}`).toBe("not_found");
    }

    const locs = await sitemapLocs();
    expect(locs.length, "사이트맵 항목 수").toBeGreaterThan(0);
    const missing = ["/guides/no-such-guide", "/en/guides/no-such-guide"];
    expect(locs.map(pathOf).filter((p) => missing.includes(p)), "사이트맵 안 없는 글 경로").toEqual([]);
    const llms = await llmsBody();
    expect(llms.length, "llms.txt 본문 길이").toBeGreaterThan(0);
    expect(mdLinks(llms).map((l) => pathOf(l.url)).filter((p) => missing.includes(p)), "llms.txt 안 없는 글 경로").toEqual([]);
  }, 120_000);
});
