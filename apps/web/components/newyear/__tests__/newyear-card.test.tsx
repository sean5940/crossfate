/** 새해 연하장을 서버 HTML 과 그림 목록으로 본다. */
// @ts-expect-error jsdom 꾸러미에 형 선언이 없다. 화면을 그리는 도우미가 node 환경에서만 돌아 환경을 jsdom 으로 바꾸지 못한다.
import { JSDOM } from "jsdom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import cardGreetings from "@/content/newyear/card-greetings.json";
import { koreanEnglishPage, koreanOnlyPage } from "@/i18n/korean-only";
import { cardHash, FIRST_CARD, GREETING_KINDS, readCardHash } from "@/lib/newyear/card-link";
import { CARD_HEIGHT, CARD_LIMITS, CARD_STYLES, cardScene, fitCardText, LEANS_BACK, type CardLine } from "@/lib/newyear/card-scene";
import { DDI_SLUGS } from "@/server/newyear/constants";
import { loadDdiStories } from "@/server/newyear/ddi-story";
import { fetchNewyearPageForTest } from "@/test-support/newyear-screens";

vi.mock("server-only", () => ({}));
vi.mock("next/font/local", () => ({ default: () => ({ className: "", variable: "", style: {} }) }));
vi.mock("next/headers", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureHeadersModule);
vi.mock("@/lib/db", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureDbModule);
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

const flat = (text: string) => text.replace(/\s/g, "");
const wordsOf = (text: string) =>
  CARD_STYLES.map((style) => cardScene(style, { hello: "새해 복", text, name: "", seal: ["2027", "정미년"], address: "" }).filter((item): item is CardLine => item.kind === "text"));

describe("연하장 그림", () => {
  it("준비된 인사말 서른여섯 개가 모두 여든 글자 안이고 카드에 빠짐없이 들어간다", async () => {
    const stories = await loadDdiStories("ko");
    const greetings = DDI_SLUGS.flatMap((slug) => GREETING_KINDS.map((kind) => stories?.[slug].greetings[kind] ?? ""));
    expect(new Set(greetings).size).toBe(36);
    for (const greeting of greetings) {
      expect(greeting.length, greeting).toBeLessThanOrEqual(CARD_LIMITS.ko.text);
      for (const lines of wordsOf(greeting)) {
        const written = lines.filter(({ weight, fill }) => weight === 500 && fill !== "kr-mosi-muted").map(({ text }) => text).join("");
        expect(flat(written)).toBe(flat(greeting));
        for (const { text } of lines) expect(text, greeting).not.toMatch(new RegExp(`${LEANS_BACK.source.slice(0, -1)}(?: |$)`));
      }
    }
  });

  it.each([
    ["띄어 쓰지 않은 글", "새".repeat(CARD_LIMITS.ko.text)],
    ["줄을 여러 번 바꾼 글", "복\n".repeat(CARD_LIMITS.ko.text / 2)],
    ["한 글자씩 띄운 글", "복 ".repeat(CARD_LIMITS.ko.text / 2)],
    ["넓은 영어 글자", "W".repeat(CARD_LIMITS.ko.text)],
  ])("%s도 칸을 넘지 않는다", (_, text) => {
    const { size, lines } = fitCardText(text, 820, 318);
    expect(lines.length * size * 1.5).toBeLessThanOrEqual(318);
    expect(flat(lines.join(""))).toBe(flat(text));
  });

  it("글을 비워도 그린다", () => {
    expect(fitCardText("  ", 820, 318).lines).toEqual([]);
  });

  it("이름은 적었을 때만 도장 옆에 온다", () => {
    for (const style of CARD_STYLES) {
      const texts = (name: string) => cardScene(style, { hello: "새해 복", text: "복", name, seal: ["2027", "정미년"], address: "a" }).flatMap((item) => (item.kind === "text" ? [item.text] : []));
      expect(texts(" 지은 ")).toEqual(["새해 복", "복", "2027", "정미년", "지은", "a"]);
      expect(texts("  ")).toEqual(["새해 복", "복", "2027", "정미년", "a"]);
    }
  });

  it("모든 글이 그림 안에 있다", () => {
    for (const lines of wordsOf("새해 복 많이 받으세요.")) for (const { y } of lines) expect(y).toBeLessThan(CARD_HEIGHT);
  });
});

describe("띠 쪽에서 넘어오는 주소", () => {
  it("적은 띠와 받는 사람을 그대로 읽고 모르는 글자는 띠를 고르지 않은 첫 카드로 연다", () => {
    for (const slug of DDI_SLUGS) for (const to of GREETING_KINDS) expect(readCardHash(cardHash({ slug, to }))).toEqual({ slug, to });
    for (const hash of ["", "#", "#cat-friend-x", "#<b>"]) expect(readCardHash(hash)).toMatchObject({ slug: FIRST_CARD.slug, anyone: true });
  });
});

describe("연하장 쪽", () => {
  it("스크립트 없이도 양띠 카드가 보이고 검색에 열려 있다", async () => {
    const { status, html } = await fetchNewyearPageForTest("/newyear/card");
    expect(status).toBe(200);
    const document = new JSDOM(html).window.document as Document;
    expect(document.querySelectorAll("h1")).toHaveLength(1);
    expect(document.querySelector("title")?.textContent).toMatch(/^연하장 만들기/);
    expect(document.querySelector('meta[name="robots"]')?.getAttribute("content") ?? "").not.toContain("noindex");
    const card = document.querySelector("[data-newyear-card] svg");
    expect(card?.getAttribute("aria-label")).toContain("양띠 인형");
    expect(card?.querySelector("image")?.getAttribute("href")).toContain("zodiac-sheep-720.webp");
    expect(card?.textContent).toContain("새해 복 많이 받으세요");
    expect(card?.textContent).toContain("newyear.example/newyear/card");
    // 스크립트가 붙기 전에 눌러도 글과 이름이 주소로 나가지 않게 폼과 name 을 두지 않는다.
    expect(document.querySelector("form")).toBeNull();
    for (const field of document.querySelectorAll('textarea, input[type="text"]')) expect(field.hasAttribute("name")).toBe(false);
  });

  it("신년 화면의 채운 단추는 두 판 모두 대비가 서는 조각에만 놓인다", async () => {
    for (const path of ["/newyear/card", "/newyear/ddi", "/newyear/ddi/goat", "/newyear/r/811-goat"]) {
      const { status, html } = await fetchNewyearPageForTest(path);
      expect(status, path).toBe(200);
      const document = new JSDOM(html).window.document as Document;
      const sheets = [...document.querySelectorAll('.min-h-14[class*="bg-(--kr-hongwha)"]')].map(
        (button) => /bg-\(--kr-piece-\w+\)/.exec(button.closest('[class*="bg-(--kr-piece-"]')?.className ?? "")?.[0],
      );
      expect(sheets.length, path).toBeGreaterThan(0);
      expect(sheets.filter((sheet) => sheet !== "bg-(--kr-piece-1)" && sheet !== "bg-(--kr-piece-4)"), path).toEqual([]);
    }
  });

  it("한국어에서 띠를 고르는 칸은 세 글자를 넘지 않는다", async () => {
    const { html } = await fetchNewyearPageForTest("/newyear/card");
    const document = new JSDOM(html).window.document as Document;
    const tiles = [...document.querySelectorAll('input[type="radio"][name$="-ddi"]')].map((input) => input.closest("label")?.lastChild?.textContent ?? "");
    expect(tiles).toHaveLength(12);
    expect(tiles).toContain("호랑이");
    expect(tiles.filter((name) => name.length > 3)).toEqual([]);
  });

  it("영어와 일본어 카드에는 그 언어의 새해 인사가 한 번만 있다", async () => {
    vi.stubEnv("ENABLED_LOCALES", "ko,en,ja,vi");
    for (const [path, hello] of [["/en/newyear/card", "Happy New Year"], ["/ja/newyear/card", "おめでとう"]] as const) {
      const { status, html } = await fetchNewyearPageForTest(path);
      expect(status, path).toBe(200);
      expect(html.split(hello).length, path).toBeGreaterThan(1);
    }
    const spoken = (locale: "en" | "ja", hello: RegExp) =>
      loadDdiStories(locale).then((stories) => DDI_SLUGS.flatMap((slug) => GREETING_KINDS.flatMap((kind) => {
        const own = (cardGreetings[locale] as Record<string, Record<string, string>>)[slug]?.[kind];
        const text = own ?? stories?.[slug].greetings[kind] ?? "";
        expect(text.length, text).toBeLessThanOrEqual(CARD_LIMITS[locale].text);
        return hello.test(text) ? [text] : [];
      })));
    expect(await spoken("en", /happy new year/i)).toEqual([]);
    expect(await spoken("ja", /おめでとう/)).toEqual([]);
  });

  it("글이 없는 언어의 주소는 없고 그 언어로 온 방문자에게는 영어 화면을 보인다", async () => {
    vi.stubEnv("ENABLED_LOCALES", "ko,en,ja,vi");
    expect((await fetchNewyearPageForTest("/vi/newyear/card")).status).toBe(404);
    expect(koreanEnglishPage("/newyear/card", "vi")).toBe(true);
    expect(koreanEnglishPage("/newyear/card", "ja")).toBe(false);
    expect(koreanOnlyPage("/newyear/card", "vi")).toBe(false);
  });

  it("띠 쪽의 인사 셋은 저마다 같은 카드로 이어지고 연하장이 없는 언어의 띠 쪽에는 없다", async () => {
    const { html } = await fetchNewyearPageForTest("/newyear/ddi/tiger");
    for (const to of GREETING_KINDS) expect(html).toContain(`href="/newyear/card#tiger-${to}"`);
    vi.stubEnv("ENABLED_LOCALES", "ko,en,vi");
    expect((await fetchNewyearPageForTest("/en/newyear/ddi/tiger")).html).toContain(`href="/en/newyear/card#tiger-friend"`);
    expect((await fetchNewyearPageForTest("/vi/newyear/ddi/tiger")).html).not.toContain("/newyear/card");
  });
});
