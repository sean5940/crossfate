// 나중에 연 번체와 태국어 쪽의 고친 날이 글을 쓴 날보다 앞서지 않고 다른 언어의 날짜는 그대로인지 본다.
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { MatchSources } from "@/components/zodiac-match/MatchSources";
import { JIBANG_LOCALES } from "@/i18n/jesa-locales";
import { ZODIAC_MATCH_LOCALES } from "@/i18n/zodiac-match-locales";

import { jesaJsonLd } from "../jesa-head";
import { zodiacMatchJsonLd } from "../zodiac-match-head";

vi.mock("server-only", () => ({}));
vi.mock("../release", async (original) => ({ ...(await original<typeof import("../release")>()), isIndexingReleased: () => true }));

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://crossfate.app");
  vi.stubEnv("ENABLED_LOCALES", "ko,en,ja,zh-hant,th");
  vi.stubEnv("GLOBAL_LAUNCH", "on");
});
afterEach(() => {
  vi.unstubAllEnvs();
});

const NEW = { "zh-hant": "2026-12-28", th: "2026-12-28" };
const modified = (blocks: readonly string[]) => blocks.map((block) => (JSON.parse(block) as { dateModified?: string }).dateModified).filter(Boolean);

it("지방 쓰는 법", () => {
  const dates = Object.fromEntries(JIBANG_LOCALES.map((locale) => [locale, modified(jesaJsonLd("jesa_jibang", locale))]));
  expect(dates).toEqual({ ko: ["2026-12-26"], en: ["2026-12-26"], ja: ["2026-12-26"], "zh-hant": [NEW["zh-hant"]], th: [NEW.th] });
});

it("띠 궁합은 화면의 날짜와 구조화 데이터가 같다", async () => {
  for (const locale of ZODIAC_MATCH_LOCALES) {
    const date = { ko: "2026-12-25", en: "2026-12-25", ja: "2026-12-25", ...NEW }[locale];
    for (const slug of [null, "ox"] as const) expect(modified(await zodiacMatchJsonLd(slug, locale)), locale).toEqual([date]);
    expect(renderToStaticMarkup(<MatchSources locale={locale} uxKey="x" />), locale).toContain(`dateTime="${date}"`);
  }
});
