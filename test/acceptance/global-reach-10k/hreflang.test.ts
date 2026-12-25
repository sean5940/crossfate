// @vitest-environment node
/**
 * 대체 언어 링크가 서로 되가리키는지와 메타데이터가 등록표에서만 나오는지 본다. TC-global-reach-10k-003·004.
 * 응답은 `support/seo-site.ts` 가 앱 모듈을 불러 만든다.
 */

import { beforeAll, describe, expect, it, vi } from "vitest";

import type { Metadata } from "next";
import type { PublicPage } from "@/server/seo/public-pages";
import type { ResponseView } from "@/server/seo/indexability";

import { SEED_RESULT_ID, resetSeoStore } from "../../../integration_test/acceptance/seo-geo-aeo/fixtures/private-pages";
import { absoluteModulePath } from "../../../integration_test/acceptance/open-to-unlock/support/page-env";
import { attempt, errorText, stubEnvs } from "../../../integration_test/acceptance/seo-geo-aeo/support/tc-helpers";

import shareLinks from "./fixtures/share-links.json";
import { OPS_ENV, ORIGIN, absolute, altLinksIn, metadataAt, publicPages, responseOf, responsesOf, sameForm, sitemapUrls, withDocument } from "./support/seo-site";
import type { Lang } from "./support/seo-site";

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
vi.mock("@/node_modules/next/font/local/index.js", async () => (await import("../omikuji-draw-i4/support/modules")).nextFontModule);
vi.mock("@/lib/db", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../../../integration_test/acceptance/seo-geo-aeo/fixtures/private-pages")).seoStoreModule,
}));

const SHARED_DRAW_MODULE = "apps/web/app/[locale]/santong/s/[shareId]/page.tsx";

beforeAll(() => {
  stubEnvs(OPS_ENV);
  resetSeoStore();
});

function handView(url: string, status: number, alternates: Readonly<Record<string, string>>): ResponseView {
  const links = Object.entries(alternates).map(([lang, href]) => `<link rel="alternate" hreflang="${lang}" href="${href}"/>`);
  return { url, status, headers: {}, html: `<!doctype html><html><head>${links.join("")}</head><body></body></html>` };
}

describe("대체 언어 링크", () => {
  it("TC-global-reach-10k-003 hreflang 이 가리키는 주소가 모두 200 이고 되가리키며 한국어 전용 쪽에 영어 hreflang 이 없다", async () => {
    const { checkHreflangSet, hreflangLinksOf } = await import("@/server/seo/indexability");
    const { PAGE_KIND_LOCALES } = await import("@/server/seo/public-pages");
    const urls = await sitemapUrls();
    const views = new Map<string, ResponseView>();
    for (const view of await responsesOf(urls)) views.set(view.url, view);
    const targets = new Set([...views.values()].flatMap((view) => altLinksIn(view.html).map((link) => link.href)));
    expect(targets.size, "대체 언어 대상 수").toBeGreaterThan(0);
    for (const target of targets) if (!views.has(target)) views.set(target, await responseOf(target));

    // 제품 함수와 별개로 시험이 직접 센다.
    expect.soft([...targets].filter((target) => views.get(target)?.status !== 200), "200 이 아닌 대상").toEqual([]);
    const notReturned: string[] = [];
    for (const url of urls) {
      for (const { href } of altLinksIn(views.get(url)?.html ?? "")) {
        const back = altLinksIn(views.get(href)?.html ?? "").map((link) => sameForm(link.href));
        if (!back.includes(sameForm(url))) notReturned.push(`${url} -> ${href}`);
      }
    }
    expect.soft(notReturned, "되가리키지 않는 대상").toEqual([]);
    expect.soft(checkHreflangSet(views), "checkHreflangSet 문제 줄").toEqual([]);

    const differs = urls.filter((url) => {
      const html = views.get(url)?.html ?? "";
      return JSON.stringify(hreflangLinksOf(html)) !== JSON.stringify(altLinksIn(html));
    });
    expect.soft(differs.length, "hreflangLinksOf 가 직접 센 목록과 다른 응답 수").toBe(0);

    // 한국어 전용 종류는 모든 요소에서 영어 hreflang 이 없다.
    // 유형 쪽은 표가 한국어 전용으로 정할 때만 든다. 지금은 영어 판 32쪽이 있어 TC-seo-geo-aeo-006 이 영어 짝을 요구한다.
    const pages = await publicPages();
    const koreanOnly = pages.filter((page) => {
      const rule = PAGE_KIND_LOCALES[page.kind];
      return ["omikuji", "type_index"].includes(page.kind) || (rule !== "enabled" && rule.join() === "ko");
    });
    expect(koreanOnly.map((page) => page.kind), "한국어 전용 종류").toEqual(expect.arrayContaining(["omikuji", "type_index"]));
    const marked: string[] = [];
    const badChooser: string[] = [];
    for (const page of koreanOnly) {
      const path = page.paths.get("ko");
      expect(path, `${page.key} 한국어 경로`).toBeDefined();
      const view = await responseOf(absolute(path ?? "/"));
      expect.soft(view.status, `${page.key} 상태`).toBe(200);
      withDocument(view.html, (doc) => {
        // 언어 고르기 링크는 `<a href hreflang>` 이고 영어 첫 화면으로만 간다. 그 밖의 요소에는 영어 hreflang 이 없다.
        const english = [...doc.querySelectorAll("[hreflang]")].filter((node) => node.getAttribute("hreflang")?.toLowerCase() === "en");
        const inChooser = (node: Element) => node.matches("a") && node.closest("[data-language-links]") !== null;
        if (english.some((node) => !inChooser(node))) marked.push(page.key);
        for (const link of new Set([...english.filter(inChooser), ...doc.querySelectorAll('a[lang="en"]')])) {
          if (link.getAttribute("href") !== "/en") badChooser.push(`${page.key} ${link.outerHTML.slice(0, 120)}`);
        }
      });
    }
    expect.soft(marked, "영어 hreflang 이 있는 한국어 전용 쪽").toEqual([]);
    expect.soft(badChooser, "영어 첫 화면으로 가지 않는 언어 고르기 링크").toEqual([]);

    // 만세력·일진·택일 쪽은 켜진 언어마다 있고 서로를 대체 언어로 가리킨다.
    const dateTools = pages.filter((page) => page.kind === "date_tool");
    expect.soft(dateTools.flatMap((page) => [...page.paths.values()]).sort(), "날짜 도구의 쪽").toEqual(["/en/iljin", "/en/manse", "/en/taekil", "/iljin", "/manse", "/taekil"]);
    for (const path of dateTools.flatMap((page) => [...page.paths.values()])) {
      const langs = altLinksIn((await responseOf(absolute(path))).html).map((link) => link.hreflang.toLowerCase());
      expect.soft(langs.sort(), `${path} 의 대체 언어 링크`).toEqual(["en", "ko", "x-default"]);
    }

    // 모든 쪽에서 x-default 는 접두어 없는 한국어 주소다.
    const badDefault: string[] = [];
    for (const page of pages) {
      const korean = page.paths.get("ko");
      if (korean === undefined) continue;
      const expected = absolute(korean.replace(/^\/ko(?=\/|$)/, "") || "/");
      for (const path of page.paths.values()) {
        const found = altLinksIn((await responseOf(absolute(path))).html).filter((link) => link.hreflang.toLowerCase() === "x-default");
        if (found.length !== 1 || sameForm(found[0]?.href ?? "") !== expected) badDefault.push(`${path} -> ${found.map((link) => link.href).join(" ")}`);
      }
    }
    expect.soft(badDefault, "접두어 없는 한국어 주소가 아닌 x-default").toEqual([]);

    const homeEnglish = altLinksIn((await responseOf(absolute("/"))).html).filter((link) => link.hreflang.toLowerCase() === "en");
    expect.soft(homeEnglish, "한국어 첫 화면의 영어 hreflang").toHaveLength(1);
  });

  it("TC-global-reach-10k-003 되가리키지 않는 대상과 404 대상을 이유마다 한 줄로 잡는다", async () => {
    const { checkHreflangSet, hreflangLinksOf } = await import("@/server/seo/indexability");
    const a = `${ORIGIN}/a`;
    const b = `${ORIGIN}/en/b`;
    const c = `${ORIGIN}/en/c`;
    const reasons = (views: readonly ResponseView[]): string[] => checkHreflangSet(new Map(views.map((view) => [view.url, view]))).map((problem) => problem.reason);

    expect.soft(reasons([handView(a, 200, { en: b }), handView(b, 200, {})]), "B 가 A 를 가리키지 않음").toEqual(["hreflang_return"]);
    expect.soft(reasons([handView(a, 200, { en: c }), handView(c, 404, {})]), "C 가 404").toEqual(["hreflang_status"]);
    expect.soft(reasons([handView(a, 200, { ko: a, en: b }), handView(b, 200, { ko: a, en: b })]), "서로 가리킴").toEqual([]);
    expect.soft(hreflangLinksOf(handView(a, 200, { ko: a, en: b }).html), "문서 순서의 링크").toEqual([
      { hreflang: "ko", href: a },
      { hreflang: "en", href: b },
    ]);
  });
});

describe("메타데이터의 출처", () => {
  it("TC-global-reach-10k-004 공개 페이지의 언어 대응과 canonical 이 등록표에서만 나오고 등록표 밖 화면에는 언어 대응이 없다", async () => {
    const { metadataAlternatesFromRegistry } = await import("@/server/seo/metadata-alternates-check");
    const pages = await publicPages();
    expect(pages.length, "등록표 항목 수").toBeGreaterThan(0);

    const reasons: string[] = [];
    for (const page of pages) {
      for (const [locale, path] of page.paths) {
        const meta = await attempt(() => metadataAt(absolute(path)));
        if (!meta.ok) {
          reasons.push(`${path}: ${errorText(meta.error)}`);
          continue;
        }
        reasons.push(...metadataAlternatesFromRegistry(page, locale, meta.value as Metadata).map((reason) => `${path}: ${reason}`));
      }
    }
    expect.soft(reasons, "등록표와 다른 메타데이터").toEqual([]);

    // 등록표 밖 화면 셋. 결과·뽑기 결과 주소는 고정 파일의 받는 쪽 주소를 쓴다.
    const receive = (surface: string): string => shareLinks.find((row) => row.surface === surface)?.receivePath.ko ?? "";
    const resultPath = receive("result").replace("<id>", SEED_RESULT_ID);
    expect(resultPath).toBe(`/result/${SEED_RESULT_ID}`);
    expect(receive("omikuji")).toBe("/santong/s/<shareId>");
    const outside: [string, Metadata][] = [];
    for (const path of ["/ko/birth", "/en/birth", resultPath]) outside.push([path, (await metadataAt(absolute(path))) as Metadata]);
    const shared = (await import(/* @vite-ignore */ absoluteModulePath(SHARED_DRAW_MODULE))) as { generateMetadata: (props: unknown) => Promise<Metadata> };
    outside.push([
      receive("omikuji"),
      await shared.generateMetadata({ params: Promise.resolve({ locale: "ko", shareId: "share-id-for-metadata" }), searchParams: Promise.resolve({}) }),
    ]);
    for (const [path, meta] of outside) expect.soft(Object.keys(meta.alternates?.languages ?? {}), `${path} 의 언어 대응`).toEqual([]);

    // 등록표에 없는 언어를 더하면 이유가 나온다.
    const base = pages.find((page) => page.kind === "system" && page.paths.has("ko"));
    expect(base, "체계 해설 항목").toBeDefined();
    const system = base as PublicPage;
    const koPath = system.paths.get("ko" satisfies Lang) ?? "/";
    const koreanOnlyPage: PublicPage = { ...system, paths: new Map([["ko" as const, koPath]]) };
    const forged: Metadata = { alternates: { canonical: absolute(koPath), languages: { ko: absolute(koPath), "x-default": absolute(koPath), en: absolute(`/en${koPath}`) } } };
    expect.soft(metadataAlternatesFromRegistry(koreanOnlyPage, "ko", forged).length, "없는 영어 판을 더했을 때 이유 수").toBeGreaterThan(0);
  });
});
