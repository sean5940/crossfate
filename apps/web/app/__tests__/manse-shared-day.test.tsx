// @vitest-environment node
/** 일간 카드 주소로 연 만세력이 카드를 먼저 보이고 색인에는 만세력 한 쪽만 남기는지 본다. */
import { existsSync } from "node:fs";
import path from "node:path";

import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import MansePage, { generateMetadata } from "@/app/[locale]/manse/page";
import { STEM_IDS } from "@/content/date-tools/codes";
import { manseDayCopy } from "@/content/date-tools/manse/day";
import { manseGuideCopy } from "@/content/date-tools/manse/guide";

vi.mock("next/headers", () => ({ headers: async () => new Headers(), cookies: async () => ({ get: () => undefined }) }));
vi.mock("next/navigation", async (original) => ({
  ...(await original<typeof import("next/navigation")>()),
  usePathname: () => "/manse",
  useRouter: () => ({ push: () => undefined, replace: () => undefined }),
}));

const LOCALES = ["ko", "en", "ja", "zh-hant", "th", "vi"] as const;

const props = (locale: string, day?: string) => ({
  params: Promise.resolve({ locale }),
  searchParams: Promise.resolve(day === undefined ? {} : { day }),
});

beforeEach(() => {
  vi.stubEnv("ENABLED_LOCALES", LOCALES.join(","));
  vi.stubEnv("GLOBAL_LAUNCH", "on");
  vi.stubEnv("SEO_GEO_AEO_INDEXING", "on");
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://crossfate.app");
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe.each(LOCALES)("%s", (locale) => {
  const base = locale === "ko" ? "/manse" : `/${locale}/manse`;

  it("카드 주소는 색인하지 않고 대표 주소를 만세력으로 둔다", async () => {
    const meta = await generateMetadata(props(locale, "gap"));
    expect(meta.robots).toEqual({ index: false, follow: true });
    expect(meta.alternates?.canonical).toBe(`https://crossfate.app${base}`);
    const shown = JSON.stringify(meta.openGraph);
    expect(shown).toContain(`/og/${locale}/manse-gap.jpg`);
  });

  it("카드 주소로 열면 받은 카드와 보기 표, 입력칸이 함께 있다", async () => {
    const { stems, received } = manseDayCopy(locale);
    const html = renderToStaticMarkup(await MansePage(props(locale, "byeong")));
    expect(html).toContain(received.title);
    expect(html).toContain(stems.byeong.name);
    expect(html).toContain("<form");
  });

  it("그냥 열면 받은 카드가 없고 보기 표와 읽는 법이 HTML 에 있다", async () => {
    const html = renderToStaticMarkup(await MansePage(props(locale)));
    const { example, steps, cases } = manseGuideCopy(locale);
    expect(html).not.toContain('received_title"');
    for (const title of [example.title, steps.title, cases.title]) expect(html).toContain(title.replaceAll("'", "&#x27;"));
    expect(html.match(/"@type":"BreadcrumbList"/g)).toHaveLength(1);
  });

  it("카드 그림 열 장이 있다", () => {
    const missing = STEM_IDS.filter((id) => !existsSync(path.resolve(import.meta.dirname, `../../public/og/${locale}/manse-${id}.jpg`)));
    expect(missing).toEqual([]);
  });
});

it("일간 코드가 아니면 보통 만세력이다", async () => {
  expect((await generateMetadata(props("ko", "1990-05-16"))).robots).toBeUndefined();
  expect(renderToStaticMarkup(await MansePage(props("ko", "1990-05-16")))).not.toContain("1990-05-16");
});
