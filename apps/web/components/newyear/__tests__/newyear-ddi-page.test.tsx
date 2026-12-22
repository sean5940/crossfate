/**
 * 띠별 공개 쪽의 구조와 첫 화면 입구 줄을 서버 HTML 로 본다.
 * 이벤트와 그림 실패, 주소와 색인은 인수 시험이 본다.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { krCssVariables, krThemeCss } from "@/lib/newyear/kr-tokens";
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

  it("채운 주 버튼은 하나이고 검색용 자료는 쪽 하나를 말하는 WebPage 뿐이다", async () => {
    const html = await htmlOf(newyearDdiPagePath("ko", "rat"));
    const buttons = anchors(html).filter((tag) => /min-h-14[^"]*bg-\(--kr-hongwha\)/.test(tag));
    expect(buttons).toHaveLength(1);
    expect(buttons[0]).toContain('data-ux-key="ux.newyear_screens.03.my_reading"');
    expect(count(html, "application/ld+json")).toBe(1);
    expect(html).toContain('"@type":"WebPage"');
  });

  it("영어 소제목은 괄호 없는 띠 이름을 쓴다", async () => {
    const html = await htmlOf(newyearDdiPagePath("en", "rat"));
    for (const title of ["The Rat in 2027", "Rat years"]) expect(html).toContain(`>${title}</h2>`);
  });
});

describe("첫 화면 입구 줄", () => {
  it("서비스 이름 뒤, 첫 화면 제목 앞에 한 줄로 놓인다", async () => {
    for (const [path, brand] of [["/", "교차운세"], ["/en", "Crossfate"]] as const) {
      const html = await htmlOf(path);
      const main = html.slice(html.indexOf("<main"));
      const entry = main.search(/<[a-z]+ [^>]*data-newyear-entry=/);
      expect(entry, path).toBeGreaterThan(main.indexOf(brand));
      expect(entry, path).toBeLessThan(main.indexOf("<h1"));
    }
  });

  it("첫 화면은 늘 밝은 판이라 기기가 어두운 설정이어도 입구 줄 색을 바꾸지 않는다", async () => {
    const html = await htmlOf("/");
    const tag = /<[a-z]+ [^>]*data-newyear-entry=[^>]*>/.exec(html)?.[0] ?? "";
    for (const [name, value] of Object.entries(krCssVariables())) expect(tag).toContain(`${name}:${value}`);
    expect(tag).toContain("bg-(--kr-yeonjjok)");
    expect(tag).toContain("text-(--kr-ottchil)");
    expect(html).not.toContain(krThemeCss("[data-newyear-entry]"));
  });
});
