// @vitest-environment jsdom
/**
 * 신살 열세 쪽을 서버가 그린 HTML 로 본다. 여기 있는 것은 자바스크립트가 돌지 않아도 보인다.
 */
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import MeaningPage, { generateMetadata as meaningMetadata } from "@/app/[locale]/sinsal/[slug]/page";
import ToolPage, { generateMetadata as toolMetadata } from "@/app/[locale]/sinsal/page";
import { SINSAL_PAGES } from "@/content/sinsal/pages";
import { hasLocaleRoute } from "@/lib/i18n/language-links";
import { koreanOnlyPage } from "@/i18n/korean-only";
import { CARD_SLUGS } from "@/lib/sinsal/cards";

vi.mock("server-only", () => ({}));
vi.setConfig({ testTimeout: 60_000 });

const tool = (locale: string, p?: string) => ({ params: Promise.resolve({ locale }), searchParams: Promise.resolve(p === undefined ? {} : { p }) });
const meaning = (locale: string, slug: string) => ({ params: Promise.resolve({ locale, slug }) });
const parse = (element: Parameters<typeof renderToStaticMarkup>[0]) => new DOMParser().parseFromString(`<!doctype html><body>${renderToStaticMarkup(element)}</body>`, "text/html");
const text = (page: Document, selector: string) => [...page.querySelectorAll(selector)].map((e) => e.textContent?.trim());

beforeEach(() => {
  vi.stubEnv("ENABLED_LOCALES", "ko,en,ja,zh-hant,th,vi");
  vi.stubEnv("GLOBAL_LAUNCH", "on");
  vi.stubEnv("SEO_GEO_AEO_INDEXING", "on");
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://crossfate.app");
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("뜻 쪽", () => {
  it.each(CARD_SLUGS)("%s: 이름과 답과 규칙 표와 이웃 패와 출처가 서버 글에 있다", async (slug) => {
    const page = parse(await MeaningPage(meaning("ko", slug)));
    const { name, answer, near, sources } = SINSAL_PAGES[slug];
    expect(page.querySelectorAll("h1")).toHaveLength(1);
    expect(page.querySelector("h1")?.textContent).toContain(name);
    for (const line of answer) expect(page.body.textContent).toContain(line);
    expect(page.querySelectorAll('[data-ux-key="ux.sinsal.02.table"] tbody tr').length).toBeGreaterThanOrEqual(4);
    expect(page.querySelectorAll('[data-ux-key^="ux.sinsal.02.near."]')).toHaveLength(near.length);
    expect(page.querySelectorAll('[data-ux-key="ux.sinsal.02.sources"] a')).toHaveLength(sources.length);
    expect(text(page, '[data-ux-key="ux.sinsal.02.crumbs"] li:not([aria-hidden])')).toEqual(["처음으로", "신살 찾기", name]);
  });

  it("생년월일 칸에는 이름이 없어 폼이 나가도 주소에 실리지 않는다", async () => {
    const page = parse(await MeaningPage(meaning("ko", "dohwasal")));
    expect(page.querySelectorAll("form input, form select")).toHaveLength(5);
    expect(page.querySelectorAll("form [name]")).toHaveLength(0);
  });

  it("띠 둘 고르는 칸은 원진살에만 있다", async () => {
    for (const slug of CARD_SLUGS) {
      const page = parse(await MeaningPage(meaning("ko", slug)));
      expect(page.querySelectorAll('[data-ux-key^="ux.sinsal.02.sign_"]').length > 0).toBe(slug === "wonjinsal");
    }
  });

  it("구조화 데이터는 WebPage 와 세 칸짜리 BreadcrumbList 뿐이다", async () => {
    const page = parse(await MeaningPage(meaning("ko", "yanginsal")));
    const blocks = [...page.querySelectorAll('script[type="application/ld+json"]')].map((e) => JSON.parse(e.textContent ?? ""));
    expect(blocks.map((block) => block["@type"])).toEqual(["WebPage", "BreadcrumbList"]);
    expect(blocks[1].itemListElement.map((item: { name: string }) => item.name)).toEqual(["교차운세", "신살 찾기", "양인살"]);
  });

  it("대표 주소와 공유 그림이 쪽마다 다르다", async () => {
    const metas = await Promise.all(CARD_SLUGS.map((slug) => meaningMetadata(meaning("ko", slug))));
    expect(metas.map((meta) => String(meta.alternates?.canonical))).toEqual(CARD_SLUGS.map((slug) => `https://crossfate.app/sinsal/${slug}`));
    expect(new Set(metas.map((meta) => JSON.stringify(meta.openGraph?.images))).size).toBe(12);
  });

  it("없는 이름과 다른 언어는 404 다", async () => {
    await expect(MeaningPage(meaning("ko", "nosal"))).rejects.toThrow(/404|NOT_FOUND/);
    await expect(MeaningPage(meaning("en", "dohwasal"))).rejects.toThrow(/404|NOT_FOUND/);
    await expect(ToolPage(tool("ja"))).rejects.toThrow(/404|NOT_FOUND/);
    for (const locale of ["en", "ja", "zh-hant", "th", "vi"] as const) {
      expect(hasLocaleRoute(locale, "/sinsal")).toBe(false);
      expect(koreanOnlyPage("/sinsal/dohwasal", locale)).toBe(true);
    }
    expect(hasLocaleRoute("ko", "/sinsal/dohwasal")).toBe(true);
  });
});

describe("도구 쪽", () => {
  it("넣기 전에도 패 열두 장과 서른두 이름이 읽히고 열둘은 뜻 쪽으로 이어진다", async () => {
    const page = parse(await ToolPage(tool("ko")));
    expect(text(page, "h1")).toEqual(["신살 찾기"]);
    expect(page.querySelectorAll('[data-card-state="idle"]')).toHaveLength(12);
    expect(page.querySelectorAll("[data-kind]")).toHaveLength(32);
    expect([...page.querySelectorAll('[data-ux-key^="ux.sinsal.01.kind."]')].map((e) => e.getAttribute("href")).sort()).toEqual(CARD_SLUGS.map((slug) => `/sinsal/${slug}`).sort());
  });

  it("받은 주소는 보낸 사람의 패를 먼저 보이고 색인하지 않으며 대표 주소는 그대로다", async () => {
    const page = parse(await ToolPage(tool("ko", "1-5-77")));
    expect(page.querySelector('[data-ux-key="ux.sinsal.01.shared"]')?.textContent).toBe("보낸 사람의 사주에 든 패 둘도화살천을귀인");
    const meta = await toolMetadata(tool("ko", "1-5-77"));
    expect(meta.robots).toEqual({ index: false, follow: true });
    expect(String(meta.alternates?.canonical)).toBe("https://crossfate.app/sinsal");
    expect(meta.openGraph?.title).toBe("내 사주에 든 패 둘, 너는?");
    // 카드의 자기 주소는 읽은 번호로 다시 만든다. 모르는 번호는 빠진다.
    expect(String(meta.openGraph?.url)).toBe("https://crossfate.app/sinsal?p=1-5");
    expect(String((await toolMetadata(tool("ko"))).openGraph?.url)).toBe("/sinsal");
    expect((await toolMetadata(tool("ko", "77"))).robots).toBeUndefined();
  });
});
