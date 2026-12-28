// @vitest-environment node
/**
 * 체계 해설·체계 비교 페이지의 본문이 서로 겹치지 않는지와 겹침 판정 규칙을 본다. TC-global-reach-10k-005·006.
 * 틀 문구 요소의 선택자는 `fixtures/template-selectors.json` 이다. 선택자가 null 이면 그 종류에 요소가 없다는 뜻이다.
 */

import { beforeAll, describe, expect, it, vi } from "vitest";

import type { BodyPage } from "@/server/seo/body-overlap";

import { attempt, errorText, stubEnvs } from "../../../integration_test/acceptance/seo-geo-aeo/support/tc-helpers";

import checkUrls from "./fixtures/check-urls.json";
import templateRows from "./fixtures/template-selectors.json";
import { LANGS, OPS_ENV, ORIGIN, publicPages, renderClusterPages, sameForm, sitemapUrls, withDocument } from "./support/seo-site";
import type { Lang } from "./support/seo-site";

vi.setConfig({ testTimeout: 120_000 }); // 해설 묶음 페이지를 두 언어로 모두 렌더한다
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/node_modules/next/headers.js", async () => (await import("../../../integration_test/acceptance/seo-geo-aeo/support/request-host")).nextHeadersHostModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).navigationHooks,
}));
vi.mock("@/node_modules/next/server.js", async (importOriginal) => ({ ...(await importOriginal<object>()), connection: async () => undefined }));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextCacheModule);

beforeAll(() => {
  stubEnvs(OPS_ENV);
});

const KEY = (name: string): string => `[data-ux-key="ux.seo_geo_aeo.01.${name}"]`;
/** 틀 표지 안에 들면 안 되는 본문 요소다. 체계·비교 쪽은 본문 Key 가 없어 요소 이름으로도 본다. */
const BODY_PARTS = [...["page_title", "short_answer", "body", "compare_block"].map(KEY), "[data-cf-body]", "h1", "table", "td"].join(", ");
/** 결과 안내(T04), 이어 읽기(T05), 쓴 날(T08)의 Key 다. 쓴 날은 2026-12-28 에 체계 해설에 더했다. */
const LISTED_KEYS = [KEY("start_lead"), KEY("start_link"), '[data-ux-key="ux.global_reach_10k.02.related_list"]', '[data-ux-key="ux.guides_depth.01.byline"]'].join(", ");
const CLUSTER_PATH = /^(\/(ko|en))?\/(system|compare|guides)\//;

/** T04·T05 이거나 다른 체계·비교로 가는 링크 목록(T07)인지 본다. T07 은 Key 가 없어 링크로 알아본다. */
function isListedTemplate(marked: Element): boolean {
  if (marked.closest(LISTED_KEYS) !== null || marked.querySelector(LISTED_KEYS) !== null) return true;
  const links = [...marked.querySelectorAll("a[href]")].map((link) => new URL(link.getAttribute("href") ?? "/", ORIGIN).pathname);
  return links.filter((path) => CLUSTER_PATH.test(path)).length >= 2;
}

describe("체계 해설·체계 비교 페이지의 본문", () => {
  it("TC-global-reach-10k-005 같은 언어의 두 쪽마다 틀 문구를 뺀 같은 본문 문단이 없다", async () => {
    const { bodyParagraphsOf, paragraphOverlaps } = await import("@/server/seo/body-overlap");
    const pages = await renderClusterPages(["system", "compare"]);

    const known = new Set((await sitemapUrls()).map(sameForm));
    const registered = (await publicPages()).filter((page) => page.kind === "system" || page.kind === "compare").flatMap((page) => [...page.paths.values()]);
    const inSitemap = [...known].filter((url) => /^\/(en\/)?(system|compare)\//.test(new URL(url).pathname));
    expect(pages.map((page) => page.url).sort(), "모은 주소와 사이트맵의 두 종류 주소").toEqual(inSitemap.sort());
    expect(registered).toHaveLength(pages.length);
    const drawn = new Set(pages.map((page) => page.url));
    expect(checkUrls.filter((row) => row.kind !== "home" && !drawn.has(row.url)).map((row) => row.row), "모으지 못한 확인 주소").toEqual([]);
    for (const lang of LANGS) expect(pages.filter((page) => page.locale === lang).length, `${lang} 페이지 수`).toBeGreaterThanOrEqual(4);

    const bodies: BodyPage[] = [];
    const thrown: string[] = [];
    for (const page of pages) {
      const paragraphs = await attempt(() => bodyParagraphsOf(page.html));
      if (paragraphs.ok) bodies.push({ locale: page.locale, url: page.url, paragraphs: paragraphs.value });
      else thrown.push(`${page.url}: ${errorText(paragraphs.error)}`);
    }
    expect.soft(thrown, "본문 영역이 없는 페이지").toEqual([]);
    expect.soft(pages.filter((page) => withDocument(page.html, (doc) => doc.querySelector("[data-cf-body]") === null)).map((page) => page.path), "본문 표지가 없는 페이지").toEqual([]);
    expect.soft(bodies.filter((body) => body.paragraphs.length === 0).map((body) => body.url), "문단이 없는 페이지").toEqual([]);
    const overlaps = paragraphOverlaps(bodies);
    expect.soft(overlaps, `겹친 문단 ${JSON.stringify(overlaps, null, 2)}`).toEqual([]);
  });

  it("TC-global-reach-10k-006 본문 문단 판정이 틀 문구와 본문 밖 문단과 다른 언어를 뺀다", async () => {
    const { bodyParagraphsOf, normalizeParagraphText, paragraphOverlaps } = await import("@/server/seo/body-overlap");
    const doc = (inside: string, outside = ""): string => `<!doctype html><html><body>${outside}<main><article data-cf-body="">${inside}</article></main></body></html>`;
    const same = "두 페이지에 똑같이 적은 문단이다.";
    const count = async (first: string, second: string | null, langs: [Lang, Lang] = ["ko", "ko"]): Promise<number | string> => {
      const pages = await attempt(() =>
        [first, second].flatMap((html, i) => (html === null ? [] : [{ locale: langs[i] ?? "ko", url: `${ORIGIN}/p${i}`, paragraphs: bodyParagraphsOf(html) }])),
      );
      return pages.ok ? paragraphOverlaps(pages.value).length : errorText(pages.error);
    };
    const own = (n: number): string => `<p>${n}번 페이지에만 있는 문단이다.</p>`;

    expect.soft(await count(doc(own(1) + `<p>${same}</p>`), doc(own(2) + `<p>${same}</p>`)), "(가) 본문의 같은 문단").toBe(1);
    const inTemplate = `<section data-cf-template=""><div><p>${same}</p></div></section>`;
    expect.soft(await count(doc(own(1) + inTemplate), doc(own(2) + inTemplate)), "(나) 틀 문구 안").toBe(0);
    expect.soft(await count(doc(own(1), `<p>${same}</p>`), doc(own(2), `<p>${same}</p>`)), "(다) 본문 영역 밖").toBe(0);
    expect.soft(await count(doc(own(1) + `<p>${same}</p>`), doc(own(2) + `<p>${same}</p>`), ["ko", "en"]), "(라) 다른 언어").toBe(0);
    expect.soft(await count(doc("<p>해와 달 &amp; 별을\n   함께  본다.</p>"), doc("<p> 해와  달 &#38; 별을 함께 본다. </p>")), "(마) 엔티티·줄바꿈·공백만 다름").toBe(1);
    expect.soft(await count(doc("<p>해를 보고, 달을 본다.</p>"), doc("<p>해를 보고 달을 본다.</p>")), "(바) 쉼표 하나가 다름").toBe(0);
    expect.soft(await count(doc(`<p>${same}</p><p>${same}</p>`), doc(own(2))), "(사) 한 페이지 안의 반복").toBe(0);
    expect.soft(await count(doc(`<h2>${same}</h2>${own(1)}`), doc(`<h2>${same}</h2>${own(2)}`)), "(아) 제목만 같음").toBe(0);

    const withoutBody = await attempt(() => bodyParagraphsOf(`<!doctype html><html><body><main><p>${same}</p></main></body></html>`));
    expect.soft(withoutBody.ok, "본문 영역이 없는 HTML 을 받아들였는지").toBe(false);
    expect.soft(normalizeParagraphText("  a&amp;b\n  c ")).toBe("a&b c");
  });

  it("TC-global-reach-10k-006 틀 문구 요소가 모두 표지 안에 있고 본문 요소는 표지 밖에 있다", async () => {
    const pages = await renderClusterPages(["system", "compare"]);
    expect(pages.length).toBeGreaterThan(0);
    const wrong: string[] = [];
    const missing: string[] = [];
    for (const page of pages) {
      withDocument(page.html, (doc) => {
        for (const row of templateRows) {
          const selector = row.selectors[page.kind];
          if (selector === null) continue;
          const nodes = [...doc.querySelectorAll(selector)];
          if (row.place === "template" && nodes.length === 0) missing.push(`${row.row} ${page.path}`);
          for (const node of nodes) {
            if (row.place === "outside_body" && node.closest("[data-cf-body]") !== null) wrong.push(`${row.row} ${page.path}: 본문 영역 안`);
            if (row.place === "template" && node.closest("[data-cf-template]") === null) wrong.push(`${row.row} ${page.path}: 틀 표지 없음`);
            if (row.row === "T05" && !node.hasAttribute("data-cf-template")) wrong.push(`${row.row} ${page.path}: 목록 자신에 표지 없음`);
          }
        }
        // 표지가 달린 요소는 목록에 있는 것뿐이다. 목록 밖 요소에 달면 겹친 본문이 판정에서 빠진다.
        for (const marked of doc.querySelectorAll("[data-cf-template]")) {
          const hidesBody = marked.matches(BODY_PARTS) || marked.querySelector(BODY_PARTS) !== null;
          if (hidesBody || !isListedTemplate(marked)) wrong.push(`${page.path}: 목록 밖 요소에 틀 표지 ${marked.outerHTML.slice(0, 120)}`);
        }
      });
    }
    expect.soft(missing, "틀 문구 요소가 없는 페이지").toEqual([]);
    expect.soft(wrong, "표지 자리가 어긋난 요소").toEqual([]);
  });
});
