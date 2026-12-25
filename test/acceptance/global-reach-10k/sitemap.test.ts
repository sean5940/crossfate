// @vitest-environment node
/**
 * 사이트맵 주소의 응답과 한국어 전용 종류의 등록표를 본다. TC-global-reach-10k-001·002.
 * 응답은 `support/seo-site.ts` 가 앱 모듈을 불러 만든다.
 */

import { beforeAll, describe, expect, it, vi } from "vitest";

import type { PublicPageKind } from "@/server/seo/public-pages";

import { llmsBody, stubEnvs } from "../../../integration_test/acceptance/seo-geo-aeo/support/tc-helpers";

import checkUrls from "./fixtures/check-urls.json";
import { OPS_ENV, ORIGIN, absolute, langOfUrl, publicPages, responseOf, responsesOf, sameForm, sitemapUrls, withDocument } from "./support/seo-site";

vi.setConfig({ testTimeout: 240_000, hookTimeout: 240_000 }); // 사이트맵 주소 백여 개를 렌더한다
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/node_modules/next/headers.js", async () => (await import("../../../integration_test/acceptance/seo-geo-aeo/support/request-host")).nextHeadersHostModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).navigationHooks,
}));
vi.mock("@/node_modules/next/server.js", async (importOriginal) => ({ ...(await importOriginal<object>()), connection: async () => undefined }));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/node_modules/next/og.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextOgModule);

beforeAll(() => {
  stubEnvs(OPS_ENV);
});

describe("사이트맵 주소의 색인 조건", () => {
  it("TC-global-reach-10k-001 사이트맵 주소가 모두 200·색인 허용·자기 canonical 이고 영어 뽑기 주소가 없다", async () => {
    const { checkSitemapUrl, runIndexCheck } = await import("@/server/seo/indexability");
    const urls = await sitemapUrls();

    // 거짓 통과를 막는다: 두 언어 주소가 다 있고 확인 주소 스물이 모두 들어 있다.
    expect(urls.filter((url) => langOfUrl(url) === "ko").length, "한국어 주소 수").toBeGreaterThan(0);
    expect(urls.filter((url) => langOfUrl(url) === "en").length, "영어 주소 수").toBeGreaterThan(0);
    const known = new Set(urls.map(sameForm));
    expect(checkUrls).toHaveLength(20);
    expect(checkUrls.filter((row) => !known.has(sameForm(row.url))).map((row) => row.row), "사이트맵에 없는 확인 주소").toEqual([]);

    const views = await responsesOf(urls);
    expect
      .soft(views.filter((view) => view.status !== 200).map((view) => `${view.status} ${view.url} ${view.headers["x-test-error"] ?? ""}`.trim()), "200 이 아닌 주소")
      .toEqual([]);

    const drawn = views.filter((view) => view.status === 200);
    const facts = drawn.map((view) =>
      withDocument(view.html, (doc) => ({
        url: view.url,
        noindex: [...doc.querySelectorAll('meta[name="robots"]')].some((node) => /noindex/i.test(node.getAttribute("content") ?? "")),
        canonicals: [...doc.querySelectorAll('link[rel="canonical"]')].map((node) => node.getAttribute("href") ?? ""),
      })),
    );
    expect.soft(facts.filter((fact) => fact.noindex).map((fact) => fact.url), "noindex 응답").toEqual([]);
    expect.soft(drawn.filter((view) => /noindex/i.test(view.headers["x-robots-tag"] ?? "")).map((view) => view.url), "X-Robots-Tag noindex 응답").toEqual([]);
    expect
      .soft(
        facts.filter((fact) => fact.canonicals.length !== 1 || sameForm(fact.canonicals[0] ?? "") !== sameForm(fact.url)).map((fact) => `${fact.url} -> ${fact.canonicals.join(" ")}`),
        "canonical 이 자기 주소 하나가 아닌 응답",
      )
      .toEqual([]);

    expect.soft(urls.filter((url) => url.startsWith(`${ORIGIN}/en/santong`) || url.startsWith(`${ORIGIN}/en/omikuji`)), "영어 뽑기 주소").toEqual([`${ORIGIN}/en/santong`]);

    expect.soft(views.flatMap((view) => checkSitemapUrl(view)), "checkSitemapUrl 문제 줄").toEqual([]);
    expect.soft(await runIndexCheck({ sitemapUrls: urls, fetcher: responseOf }), "runIndexCheck 문제 줄").toEqual([]);

    const textAt = async (path: string): Promise<string> => withDocument((await responseOf(absolute(path))).html, (doc) => doc.body.textContent ?? "");
    expect.soft(await textAt("/ko"), "/ko 본문").toContain("교차운세");
    expect.soft(await textAt("/en"), "/en 본문").toContain("Crossfate");
  });

  it("TC-global-reach-10k-001 문제가 있는 응답은 이유마다 한 줄로 잡힌다", async () => {
    const { checkSitemapUrl } = await import("@/server/seo/indexability");
    const url = `${ORIGIN}/system/saju`;
    const page = (head: string): string => `<!doctype html><html lang="ko"><head>${head}</head><body><p>글</p></body></html>`;
    const own = `<link rel="canonical" href="${url}"/>`;
    const reasons = (view: { status?: number; headers?: Record<string, string>; html: string }): string[] =>
      checkSitemapUrl({ url, status: view.status ?? 200, headers: view.headers ?? {}, html: view.html }).map((problem) => problem.reason);

    expect.soft(reasons({ html: page(own) }), "문제 없는 응답").toEqual([]);
    expect.soft(reasons({ html: page(`${own}<meta name="robots" content="noindex"/>`) }), "robots 메타").toEqual(["noindex"]);
    expect.soft(reasons({ html: page(own), headers: { "x-robots-tag": "noindex" } }), "X-Robots-Tag").toEqual(["noindex"]);
    expect.soft(reasons({ html: page("") }), "canonical 없음").toEqual(["canonical"]);
    expect.soft(reasons({ html: page(own + own) }), "canonical 둘").toEqual(["canonical"]);
    expect.soft(reasons({ html: page(`<link rel="canonical" href="${ORIGIN}/"/>`) }), "다른 주소 canonical").toEqual(["canonical"]);
    expect.soft(reasons({ status: 404, html: page(own) }), "404").toContain("status");
  });
});

describe("한국어 전용 종류", () => {
  it("TC-global-reach-10k-002 한국어 전용 종류의 등록표 paths 와 사이트맵·llms.txt 에 영어 짝이 없다", async () => {
    const { PAGE_KIND_LOCALES } = await import("@/server/seo/public-pages");
    const { enabledLocales } = await import("@/i18n/config");
    const pages = await publicPages();

    expect.soft(PAGE_KIND_LOCALES.omikuji, "뽑기 종류의 언어").toEqual(["ko", "en", "ja", "zh-hant", "th", "vi"]);
    expect.soft(PAGE_KIND_LOCALES.type_index, "유형 허브 종류의 언어").toEqual(["ko", "en", "ja", "zh-hant", "th", "vi"]);

    const koreanOnly = (kind: PublicPageKind): boolean => {
      const rule = PAGE_KIND_LOCALES[kind];
      return rule !== "enabled" && rule.length === 1 && rule[0] === "ko";
    };
    const gathered = pages.filter((page) => koreanOnly(page.kind));
    // 지금은 한국어에만 있는 종류가 없다. 날짜 도구와 손 없는 날도 영어 쪽이 있다. 표가 한국어 전용을 다시 정하면 아래 검사가 든다.
    const dateKinds: readonly PublicPageKind[] = ["date_tool", "sonnal"];
    expect.soft(pages.filter((page) => dateKinds.includes(page.kind) && !page.paths.has("en")).map((page) => page.key), "영어 쪽이 없는 날짜 화면").toEqual([]);
    expect.soft(gathered.filter((page) => page.paths.has("en")).map((page) => page.key), "영어 경로가 있는 항목").toEqual([]);

    const urls = (await sitemapUrls()).map(sameForm);
    const llms = await llmsBody();
    expect(llms.length, "llms.txt 길이").toBeGreaterThan(0);
    const llmsUrls = [...llms.matchAll(/https:\/\/crossfate\.app[^\s)]*/g)].map((match) => sameForm(match[0]));
    expect(llmsUrls.length, "llms.txt 주소 수").toBeGreaterThan(0);
    const englishTwins = gathered.map((page) => absolute(`/en${(page.paths.get("ko") ?? "").replace(/^\/ko(?=\/|$)/, "")}`));
    expect.soft(englishTwins.filter((url) => urls.includes(url)), "사이트맵의 영어 짝").toEqual([]);
    expect.soft(englishTwins.filter((url) => llmsUrls.includes(url)), "llms.txt 의 영어 짝").toEqual([]);

    const open = new Set<string>(enabledLocales(OPS_ENV));
    expect([...open].sort()).toEqual(["en", "ko"]);
    expect.soft(pages.filter((page) => [...page.paths.keys()].some((locale) => !open.has(locale))).map((page) => page.key), "열리지 않은 언어 경로").toEqual([]);
    expect(
      pages.some((page) => PAGE_KIND_LOCALES[page.kind] === "enabled" && page.paths.has("ko") && page.paths.has("en")),
      "두 언어가 모두 있는 종류",
    ).toBe(true);
  });
});
