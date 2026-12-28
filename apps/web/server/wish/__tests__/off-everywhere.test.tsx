// @vitest-environment node
/** 1,000원 소원지를 팔지 않는 동안 종 화면과 사이트맵과 검색용 글에 그 말이 새지 않는지, 파는 동안에는 한국어에만 나오는지 본다. */
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import BellPage, { generateMetadata } from "@/app/[locale]/bell/page";
import sitemap from "@/app/sitemap";

vi.mock("server-only", () => ({}));
vi.mock("next/server", async (original) => ({ ...(await original<typeof import("next/server")>()), connection: async () => {} }));
vi.mock("next/navigation", async (original) => ({ ...(await original<typeof import("next/navigation")>()), useRouter: () => ({ push: () => {} }) }));
vi.setConfig({ testTimeout: 60_000 });

const ENV = {
  ENABLED_LOCALES: "ko,en,ja",
  GLOBAL_LAUNCH: "on",
  SEO_GEO_AEO_INDEXING: "on",
  NEXT_PUBLIC_SITE_URL: "https://crossfate.app",
  BELL_TOGETHER: "on",
  BELL_WISH_LINE: "on",
  PORTONE_API_SECRET: "a",
  PORTONE_WEBHOOK_SECRET: "w",
  PORTONE_STORE_ID: "s",
  PORTONE_CHANNEL_KEY: "c",
  PORTONE_CHANNEL_TYPE: "LIVE",
};

beforeEach(() => {
  for (const [name, value] of Object.entries(ENV)) vi.stubEnv(name, value);
  vi.useFakeTimers({ toFake: ["Date"] });
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

it.each([
  ["파는 날 전에 켜 두었을 때", "2026-12-27T23:59:59+09:00", "on"],
  ["파는 때인데 껐을 때", "2027-01-20T12:00:00+09:00", "off"],
  ["운영에 시험 값을 넣었을 때", "2027-01-20T12:00:00+09:00", "test"],
  ["파는 때가 지났을 때", "2027-02-15T12:00:00+09:00", "on"],
])("%s", async (_, now, sales) => {
  vi.setSystemTime(new Date(now));
  vi.stubEnv("WISH_SALES", sales);
  for (const locale of ["ko", "en", "ja"]) {
    const props = () => ({ params: Promise.resolve({ locale }), searchParams: Promise.resolve({}) });
    const shown = renderToStaticMarkup(await BellPage(props())) + JSON.stringify(await generateMetadata(props()));
    expect(shown).not.toMatch(/1,000원|같이 비는 소원지|\/bell\/wish|\/wish\//);
  }
  expect(JSON.stringify(await sitemap())).not.toMatch(/\/bell\/wish|\/wish\//);
});

it.each(["2026-12-28T00:00:00+09:00", "2027-01-20T12:00:00+09:00"])("파는 동안에는 한국어 종 화면에만 물음과 답이 있고 사이트맵에는 없다(%s)", async (now) => {
  vi.setSystemTime(new Date(now));
  vi.stubEnv("WISH_SALES", "on");
  const shown = async (locale: string) => renderToStaticMarkup(await BellPage({ params: Promise.resolve({ locale }), searchParams: Promise.resolve({}) }));
  const korean = await shown("ko");
  expect(korean).toContain("1,000원 소원지는 무엇이 다른가요?");
  expect(korean).toMatch(/<button[^>]*>1,000원 소원지 쓰기<\/button>/);
  for (const locale of ["en", "ja"]) expect(await shown(locale)).not.toMatch(/1,000원|\/bell\/wish/);
  expect(JSON.stringify(await sitemap())).not.toMatch(/\/bell\/wish|\/wish\//);
});
