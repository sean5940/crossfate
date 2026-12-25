/**
 * 띠별 공개 쪽의 구조와 첫 화면 신년 입구를 서버 HTML 로 본다.
 * 이벤트와 그림 실패, 주소와 색인은 인수 시험이 본다.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { DDI_SLUGS } from "@/server/newyear/constants";
import { newyearDdiPagePath } from "@/server/newyear/paths";
import type { NewyearLocale } from "@/server/newyear/texts";
import { fetchNewyearPageForTest } from "@/test-support/newyear-screens";

vi.mock("server-only", () => ({}));
vi.mock("next/font/local", () => ({ default: () => ({ className: "", variable: "", style: {} }) }));
vi.mock("next/headers", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureHeadersModule);
vi.mock("@/lib/db", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureDbModule);
vi.mock("next/server", async (original) => ({
  ...(await original<typeof import("next/server")>()),
  connection: async () => undefined,
}));
vi.mock("next/navigation", async (original) => ({
  ...(await original<typeof import("next/navigation")>()),
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => "/",
}));

vi.setConfig({ testTimeout: 60_000 });

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://newyear.example");
  vi.stubEnv("ENABLED_LOCALES", "ko,en");
  vi.stubEnv("GLOBAL_LAUNCH", "on");
  vi.stubEnv("SEO_GEO_AEO_INDEXING", "on");
});
afterEach(() => vi.unstubAllEnvs());

const LOCALES: readonly NewyearLocale[] = ["ko", "en"];
const count = (html: string, word: string) => html.split(word).length - 1;

async function htmlOf(path: string): Promise<string> {
  const page = await fetchNewyearPageForTest(path);
  expect(page.status, path).toBe(200);
  return page.html;
}

/** 여는 꼬리표만 뽑는다. */
const anchors = (html: string) => html.match(/<a [^>]*>/g) ?? [];

describe("띠별 공개 쪽", () => {
  it("다른 띠 목록은 열두 쪽을 잇고 지금 띠 하나만 지금 쪽이라고 알린다", async () => {
    for (const locale of LOCALES) {
      const html = await htmlOf(newyearDdiPagePath(locale, "goat"));
      const grid = /<ul[^>]*data-ux-key="ux\.newyear_screens\.03\.ddi_grid"[\s\S]*?<\/ul>/.exec(html)?.[0] ?? "";
      const links = anchors(grid);
      expect(links.map((tag) => /href="([^"]*)"/.exec(tag)?.[1])).toEqual(
        DDI_SLUGS.map((slug) => newyearDdiPagePath(locale, slug)),
      );
      expect(links.filter((tag) => tag.includes('aria-current="page"'))).toEqual([links[7]]);
      expect(count(html, 'aria-current="page"')).toBe(1);
    }
  });

  it("채운 주 버튼은 하나이고 검색용 자료는 쪽 하나를 말하는 WebPage 와 홈·모음을 거치는 길이다", async () => {
    const html = await htmlOf(newyearDdiPagePath("ko", "rat"));
    const buttons = anchors(html).filter((tag) => /min-h-14[^"]*bg-\(--kr-hongwha\)/.test(tag));
    expect(buttons).toHaveLength(1);
    expect(buttons[0]).toContain('data-ux-key="ux.newyear_screens.03.my_reading"');
    expect(count(html, "application/ld+json")).toBe(2);
    expect(count(html, '"@type":"ListItem"')).toBe(3);
    expect(html).toContain('"@type":"WebPage"');
  });

  it("주 버튼은 머리 바로 뒤, 첫 풀이보다 앞에 있다", async () => {
    vi.stubEnv("ENABLED_LOCALES", "ko,en,ja,vi");
    for (const locale of ["ko", "en", "ja", "vi"] as const) {
      const html = await htmlOf(newyearDdiPagePath(locale, "monkey"));
      const [title, button, reading] = ["<h1", 'data-ux-key="ux.newyear_screens.03.my_reading"', "<h2"].map((word) => html.indexOf(word));
      expect(title, locale).toBeGreaterThan(-1);
      expect(button, locale).toBeGreaterThan(title!);
      expect(reading, locale).toBeGreaterThan(button!);
      expect(count(html.slice(0, button), "ux.newyear_ddi.01.lead"), locale).toBe(0);
    }
  });

  it("첫 풀이 끝의 연하장 링크는 띠를 붙이지 않고 연하장이 있는 언어에만 있다", async () => {
    vi.stubEnv("ENABLED_LOCALES", "ko,en,ja,zh-hant,th,vi");
    const linkOf = async (locale: NewyearLocale) =>
      anchors(await htmlOf(newyearDdiPagePath(locale, "goat"))).filter((tag) => tag.includes('data-ux-key="ux.newyear_ddi.01.card"')).map((tag) => /href="([^"]*)"/.exec(tag)?.[1]);
    expect(await linkOf("ko")).toEqual(["/newyear/card"]);
    expect(await linkOf("en")).toEqual(["/en/newyear/card"]);
    expect(await linkOf("ja")).toEqual(["/ja/newyear/card"]);
    for (const locale of ["zh-hant", "th", "vi"] as const) expect(await linkOf(locale), locale).toEqual([]);
  });

  it("영어 소제목은 괄호 없는 띠 이름을 쓴다", async () => {
    const html = await htmlOf(newyearDdiPagePath("en", "rat"));
    for (const title of ["The Rat in 2027", "Rat ages in 2027"]) expect(html).toContain(`>${title}</h2>`);
  });
});

describe("첫 화면 신년 입구", () => {
  const ENTRY_KEY = 'data-ux-key="ux.crossfate_s3_design_md.01.feature_newyear"';

  it("진입 조각 목록 뒤에 하나만 있고 신년 첫 화면으로 간다", async () => {
    for (const [path, target] of [["/", "/newyear"], ["/en", "/en/newyear"]] as const) {
      const html = await htmlOf(path);
      const main = html.slice(html.indexOf("<main"));
      expect(count(html, ENTRY_KEY), path).toBe(1);
      expect(main.indexOf("<h1"), path).toBeGreaterThan(-1);
      expect(main.indexOf('data-ux-key="ux.epic_20261102.01.card_list"'), path).toBeGreaterThan(main.indexOf("<h1"));
      expect(main.indexOf(ENTRY_KEY), path).toBeGreaterThan(main.indexOf('data-ux-key="ux.epic_20261102.01.card_list"'));
      const links = anchors(html).filter((tag) => tag.includes('/newyear"'));
      expect(links, path).toHaveLength(1);
      expect(links[0], path).toContain(ENTRY_KEY);
      expect(links[0], path).toContain(`href="${target}"`);
    }
  });

  it("입구 색은 기기의 판을 따르고 색 값을 스스로 정하지 않는다", async () => {
    const tag = anchors(await htmlOf("/")).find((anchor) => anchor.includes(ENTRY_KEY)) ?? "";
    expect(tag).toContain("bg-(--kr-yeonssuk)");
    expect(tag).toContain("dark:bg-(--kr-ssuk-night)");
    expect(tag).toContain("text-(--kr-text)");
    expect(tag).not.toMatch(/style=|#[0-9a-f]{3,8}\b/i);
  });
});
