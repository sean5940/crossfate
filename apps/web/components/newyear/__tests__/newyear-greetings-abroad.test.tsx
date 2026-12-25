/** 영어·일본어 인사말 쪽을 서버 HTML 로 본다. */
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";

// @ts-expect-error jsdom 꾸러미에 형 선언이 없다. 화면을 그리는 도우미가 node 환경에서만 돌아 환경을 jsdom 으로 바꾸지 못한다.
import { JSDOM } from "jsdom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { abroadGreetings, type KoreanLine } from "@/content/newyear-greetings";
import { NEWYEAR_GREETINGS_LOCALES } from "@/i18n/newyear-greetings-locales";
import { lineHash } from "@/lib/newyear/card-link";
import { fitCardText } from "@/lib/newyear/card-scene";
import { lunarNewYear } from "@/server/bell/season";
import { cardGreetings, newYearElsewhere } from "@/server/newyear/greetings";
import { fetchNewyearPageForTest } from "@/test-support/newyear-screens";

vi.mock("server-only", () => ({}));
vi.mock("next/font/local", () => ({ default: ({ variable }: { variable: string }) => ({ className: "", variable: `font${variable}`, style: {} }) }));
vi.mock("next/server", async (original) => ({
  ...(await original<typeof import("next/server")>()),
  connection: async () => undefined,
}));
vi.mock("next/headers", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureHeadersModule);
vi.mock("@/lib/db", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureDbModule);
vi.mock("next/navigation", async (original) => ({
  ...(await original<typeof import("next/navigation")>()),
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => "/",
}));

vi.setConfig({ testTimeout: 60_000 });

const ABROAD = ["en", "ja"] as const;
const LAST_OF_2026 = new Date("2026-12-31T23:59:59+09:00");
const FIRST_OF_2027 = new Date("2027-01-01T00:00:00+09:00");

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"], now: LAST_OF_2026 });
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://newyear.example");
  vi.stubEnv("ENABLED_LOCALES", "ko,en,ja,zh-hant,th,vi");
  vi.stubEnv("GLOBAL_LAUNCH", "on");
  vi.stubEnv("SEO_GEO_AEO_INDEXING", "on");
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

async function open(path: string): Promise<Document> {
  const { status, html } = await fetchNewyearPageForTest(path);
  expect(status, path).toBe(200);
  return new JSDOM(html).window.document as Document;
}

const linesOf = (locale: (typeof ABROAD)[number]): readonly KoreanLine[] => {
  const { hero, blocks } = abroadGreetings(locale);
  return [hero, ...blocks.flatMap(({ lines }) => lines ?? [])];
};
const strings = (value: unknown): string[] =>
  typeof value === "string" ? [value] : typeof value === "object" && value !== null ? Object.values(value).flatMap(strings) : [];

it("시험이 모든 해외 언어를 본다", () => {
  expect(NEWYEAR_GREETINGS_LOCALES.filter((locale) => locale !== "ko")).toEqual([...ABROAD]);
});

describe.each(ABROAD)("해외 인사말 쪽(%s)", (locale) => {
  const copy = abroadGreetings(locale);
  const path = `/${locale}/newyear/greetings`;

  it("제목 하나와 한글, 소리, 뜻이 스크립트 없이 있고 한글에는 언어를 달았다", async () => {
    const document = await open(path);
    expect([...document.querySelectorAll("h1")].map((h1) => h1.textContent)).toEqual([copy.heading]);
    expect(document.querySelector('meta[name="robots"]')?.getAttribute("content") ?? "").not.toContain("noindex");
    const main = document.querySelector("main")?.textContent ?? "";
    for (const { id, text, roman, sound, meaning, who } of linesOf(locale)) {
      expect(document.getElementById(id)?.textContent, id).toBe(text);
      expect(document.getElementById(id)?.getAttribute("lang"), id).toBe("ko");
      for (const shown of [roman, sound, meaning, who]) if (shown !== undefined) expect(main, id).toContain(shown);
    }
    expect(main).not.toMatch(/\{[a-zA-Z]+\}/);
    expect(document.querySelectorAll('main [role="status"]')).toHaveLength(1);
    const types = [...document.querySelectorAll('script[type="application/ld+json"]')].map((script) => JSON.parse(script.textContent ?? "{}")["@type"]);
    expect(types.filter((type) => !["Organization", "WebSite"].includes(type)).sort()).toEqual(["BreadcrumbList", "WebPage"]);
  });

  it("네 칸은 있는 구획으로 간다", async () => {
    const document = await open(path);
    const tiles = [...document.querySelectorAll("#who a")].map((link) => link.getAttribute("href"));
    expect(tiles).toEqual(["#polite", "#casual", "#artist", "#reply"]);
    for (const href of tiles) expect(document.querySelector(`section${href} a[href="#who"]`), String(href)).not.toBeNull();
  });

  it("한국 시각 1월 1일 0시부터 연말 글이 빠지고 그 구획의 제목이 바뀐다", async () => {
    const turn = copy.blocks.find(({ id }) => id === "turn")!;
    const december = await open(path);
    vi.setSystemTime(FIRST_OF_2027);
    const january = await open(path);
    const title = (document: Document) => document.getElementById("turn-title")?.textContent;
    expect([title(december), title(january)]).toEqual([turn.title, turn.january?.title]);
    for (const { id, when } of linesOf(locale)) {
      expect(december.getElementById(id), id).not.toBeNull();
      expect(january.getElementById(id) === null, id).toBe(when === "dec");
    }
  });

  it("설 무렵에는 설날과 세배가 앞에 오고 첫 글은 그대로이며 설 연휴 뒤에는 연하장으로 잇지 않는다", async () => {
    const usual = copy.blocks.map(({ id }) => id);
    const shown = (document: Document) => [...document.querySelectorAll("main section[id]")].map(({ id }) => id).filter((id) => usual.includes(id));
    expect(shown(await open(path))).toEqual(usual);

    vi.setSystemTime(new Date("2027-01-31T00:00:00+09:00"));
    const seollal = await open(path);
    expect(shown(seollal)).toEqual(["seollal", "bow", ...usual.filter((id) => id !== "seollal" && id !== "bow")]);
    expect(seollal.getElementById(copy.hero.id)?.textContent).toBe(copy.hero.text);
    expect(seollal.querySelector('main a[href*="/newyear/card"]') !== null).toBe(locale === "en");
    for (const { id, when } of linesOf(locale)) expect(seollal.getElementById(id) === null, id).toBe(when === "dec");

    vi.setSystemTime(new Date("2027-02-09T00:00:00+09:00"));
    const off = await open(path);
    expect(shown(off)).toEqual(usual);
    expect(off.querySelector('main a[href*="/newyear/card"]')).toBeNull();
    for (const { id } of linesOf(locale)) expect(off.getElementById(id), id).not.toBeNull();
    // 다음 해 설날(2028년 1월 27일 목요일)로 넘어간다.
    const next = locale === "en" ? "In 2028, Seollal is Thursday, January 27." : "2028\u5e74\u306e\u30bd\u30eb\u30e9\u30eb\u306f1\u670827\u65e5\uff08\u6728\u66dc\u65e5\uff09\u3067\u3059\u3002";
    expect(off.getElementById("seollal")?.textContent).toContain(next);
  });

  it("설날과 하루 이른 중국·베트남의 날짜를 적는다", async () => {
    const text = (await open(path)).getElementById("seollal")?.textContent ?? "";
    for (const shown of locale === "en" ? ["In 2027, Seollal is Sunday, February 7.", "China and Vietnam celebrate a day earlier, on February 6."] : ["2027年のソルラルは2月7日（日曜日）です。", "中国の春節とベトナムのテトは1日早い2月6日です。"]) {
      expect(text).toContain(shown);
    }
  });

  it("번호가 겹치지 않고 이모지가 없다", () => {
    const ids = linesOf(locale).map(({ id }) => id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const text of strings(copy)) expect(text).not.toMatch(/\p{Extended_Pictographic}/u);
  });
});

it("두 언어가 같은 한국말을 가르친다", () => {
  const korean = (locale: (typeof ABROAD)[number]) => linesOf(locale).map(({ id, when, text }) => ({ id, when, text }));
  expect(korean("ja")).toEqual(korean("en"));
});

it("영어 쪽의 연하장 링크는 카드가 아는 글이고 카드 칸에 들어간다", async () => {
  const lines = cardGreetings("en");
  const links = [...(await open("/en/newyear/greetings")).querySelectorAll('main a[href*="/newyear/card#"]')].map((link) => link.getAttribute("href"));
  expect([...links].sort()).toEqual(lines.map(({ id, to }) => `/en/newyear/card${lineHash(to, id)}`).sort());
  expect(lines.map(({ id }) => id)).not.toContain("reply1");
  for (const { id, text } of lines) {
    const { lines: rows, size } = fitCardText(text, 820, 318);
    expect(rows.length * size * 1.5, id).toBeLessThanOrEqual(318);
  }
  expect((await open("/en/newyear/card")).querySelector('main a[href="/en/newyear/greetings"]')).not.toBeNull();
});

it("일본어 쪽과 일본어 연하장은 서로 잇지 않는다", async () => {
  expect(cardGreetings("ja")).toEqual([]);
  expect((await open("/ja/newyear/greetings")).querySelector('main a[href*="/newyear/card"]')).toBeNull();
  expect((await open("/ja/newyear/card")).querySelector('main a[href*="/newyear/greetings"]')).toBeNull();
});

it("일본어 쪽에만 한글 글꼴을 걸고 그 글꼴에 쪽의 한글이 모두 있다", async () => {
  const fontOf = async (locale: string) => (await open(`/${locale}/newyear/greetings`)).querySelector('main [class*="font--kr-font-hangul"]');
  expect(await fontOf("ja")).not.toBeNull();
  expect(await fontOf("en")).toBeNull();

  const opentype = createRequire(createRequire(import.meta.url).resolve("satori"))("@shuding/opentype.js") as {
    parse(data: ArrayBuffer): { charToGlyphIndex(char: string): number };
  };
  const bytes = readFileSync(new URL("../../../assets/fonts/hahmlet-400-greetings.ttf", import.meta.url));
  const font = opentype.parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length) as ArrayBuffer);
  const written = new Set(strings(abroadGreetings("ja")).join("").match(/[\u3131-\u318e\uac00-\ud7a3]/g));
  for (const { text } of linesOf("ja")) for (const char of text) written.add(char);
  expect(written.size).toBeGreaterThan(60);
  expect([...written].filter((char) => font.charToGlyphIndex(char) === 0)).toEqual([]);
  expect(font.charToGlyphIndex("\ud7a3")).toBe(0);
});

it("설날이 한국과 다른 나라만 적고 다른 해에는 늘 하루 이르다", () => {
  const seen = new Set<string>();
  for (let year = 2027; year <= 2050; year++) {
    const korea = lunarNewYear("korean", year);
    const other = newYearElsewhere(korea);
    seen.add(other?.where ?? "none");
    if (other === null) continue;
    const time = ({ month, day }: { month: number; day: number }) => Date.UTC(year, month - 1, day);
    expect((time(korea) - time(other.date)) / 86_400_000, String(year)).toBe(1);
  }
  expect(newYearElsewhere(lunarNewYear("korean", 2027))?.where).toBe("both");
  expect(seen).toContain("none");
});
