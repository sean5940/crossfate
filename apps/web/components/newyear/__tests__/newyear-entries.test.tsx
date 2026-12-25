/** 신년 화면끼리 잇는 입구를 서버 HTML 로 본다. 입력 화면·결과·공유로 연 결과·가족 띠 화면이다. */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { newyearFamilyCopy } from "@/components/newyear/newyear-copy";
import { newyearFamilyPath, newyearInputPath } from "@/server/newyear/paths";
import { newyearResultTitle, newyearSharedNote } from "@/server/newyear/share";
import type { NewyearLocale } from "@/server/newyear/texts";
import { buildSharedNewyearView } from "@/server/newyear/view";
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

async function htmlOf(path: string): Promise<string> {
  const page = await fetchNewyearPageForTest(path);
  expect(page.status, path).toBe(200);
  return page.html;
}

const hrefOf = (html: string, uxKey: string) => {
  const tag = (html.match(/<a [^>]*>/g) ?? []).find((anchor) => anchor.includes(`data-ux-key="${uxKey}"`));
  return tag === undefined ? null : /href="([^"]*)"/.exec(tag)?.[1];
};
/** 채운 주 버튼의 수다. 한 화면에 하나만 둔다. */
const filled = (html: string) => (html.match(/<(?:a|button) [^>]*bg-\(--kr-hongwha\)[^>]*>/g) ?? []).length;

describe.each(LOCALES)("%s 신년 화면의 입구", (locale) => {
  it("입력 화면에서 가족 띠 화면으로 간다", async () => {
    expect(hrefOf(await htmlOf(newyearInputPath(locale)), "ux.newyear_screens.01.family")).toBe(newyearFamilyPath(locale));
  });

  it("공유로 연 결과는 총평보다 먼저 내 운세 입구를 두고 채운 버튼은 그것 하나다", async () => {
    const html = await htmlOf(`${newyearInputPath(locale)}/r/811-goat`);
    expect(hrefOf(html, "ux.newyear_screens.02.my_reading")).toBe(newyearInputPath(locale));
    expect(html.indexOf("ux.newyear_screens.02.my_reading")).toBeLessThan(html.indexOf("ux.newyear_screens.02.summary"));
    // 첫 글과 미리보기 카드의 설명이 같은 글이다.
    const view = buildSharedNewyearView(locale, "811-goat")!;
    expect(html).toContain(`>${newyearSharedNote(view)}</p>`);
    expect(html).toContain(`<meta name="description" content="${newyearSharedNote(view)}"/>`);
    expect(html).toContain(`<title>${newyearResultTitle(view)}</title>`);
    expect(html).toContain('<meta name="robots" content="noindex');
    expect(filled(html)).toBe(1);
    expect(hrefOf(html, "ux.newyear_screens.02.family")).toBe(newyearFamilyPath(locale));
  });

  it("가족 띠 화면은 제목 하나와 입춘 안내, 내 신년 운세 입구를 두고 색인을 막지 않는다", async () => {
    const page = await fetchNewyearPageForTest(newyearFamilyPath(locale));
    expect(page.status).toBe(200);
    expect(page.html.match(/<h1[ >]/g)).toHaveLength(1);
    expect(page.html).toContain(newyearFamilyCopy(locale).title);
    expect(page.html).toContain('data-ux-key="ux.newyear_screens.04.birth_note"');
    expect(hrefOf(page.html, "ux.newyear_screens.04.my_reading")).toBe(newyearInputPath(locale));
    expect(filled(page.html)).toBe(1);
    expect(page.html).not.toContain("noindex");
  });
});
