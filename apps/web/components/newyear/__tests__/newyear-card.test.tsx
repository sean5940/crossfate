/** 새해 연하장을 서버 HTML 과 그림 목록으로 본다. */
// @ts-expect-error jsdom 꾸러미에 형 선언이 없다. 화면을 그리는 도우미가 node 환경에서만 돌아 환경을 jsdom 으로 바꾸지 못한다.
import { JSDOM } from "jsdom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { koreanOnlyPage } from "@/i18n/korean-only";
import { cardHash, FIRST_CARD, GREETING_KINDS, readCardHash } from "@/lib/newyear/card-link";
import { CARD_HEIGHT, CARD_STYLES, CARD_TEXT_MAX, cardScene, fitCardText, type CardLine } from "@/lib/newyear/card-scene";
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
  CARD_STYLES.map((style) => cardScene(style, { text, name: "", seal: ["2027", "정미년"], address: "" }).filter((item): item is CardLine => item.kind === "text"));

describe("연하장 그림", () => {
  it("준비된 인사말 서른여섯 개가 모두 여든 글자 안이고 카드에 빠짐없이 들어간다", async () => {
    const stories = await loadDdiStories("ko");
    const greetings = DDI_SLUGS.flatMap((slug) => GREETING_KINDS.map((kind) => stories?.[slug].greetings[kind] ?? ""));
    expect(new Set(greetings).size).toBe(36);
    for (const greeting of greetings) {
      expect(greeting.length, greeting).toBeLessThanOrEqual(CARD_TEXT_MAX);
      for (const lines of wordsOf(greeting)) {
        const written = lines.filter(({ weight, fill }) => weight === 500 && fill !== "kr-mosi-muted").map(({ text }) => text).join("");
        expect(flat(written)).toBe(flat(greeting));
      }
    }
  });

  it.each([
    ["띄어 쓰지 않은 글", "새".repeat(CARD_TEXT_MAX)],
    ["줄을 여러 번 바꾼 글", "복\n".repeat(CARD_TEXT_MAX / 2)],
    ["한 글자씩 띄운 글", "복 ".repeat(CARD_TEXT_MAX / 2)],
    ["넓은 영어 글자", "W".repeat(CARD_TEXT_MAX)],
  ])("%s도 칸을 넘지 않는다", (_, text) => {
    const { size, lines } = fitCardText(text, 800, 326);
    expect(lines.length * size * 1.5).toBeLessThanOrEqual(326);
    expect(flat(lines.join(""))).toBe(flat(text));
  });

  it("글을 비워도 그린다", () => {
    expect(fitCardText("  ", 800, 326).lines).toEqual([]);
  });

  it("이름은 적었을 때만 도장 옆에 온다", () => {
    for (const style of CARD_STYLES) {
      const texts = (name: string) => cardScene(style, { text: "복", name, seal: ["2027", "정미년"], address: "a" }).flatMap((item) => (item.kind === "text" ? [item.text] : []));
      expect(texts(" 지은 ")).toEqual(["복", "2027", "정미년", "지은", "a"]);
      expect(texts("  ")).toEqual(["복", "2027", "정미년", "a"]);
    }
  });

  it("모든 글이 그림 안에 있다", () => {
    for (const lines of wordsOf("새해 복 많이 받으세요.")) for (const { y } of lines) expect(y).toBeLessThan(CARD_HEIGHT);
  });
});

describe("띠 쪽에서 넘어오는 주소", () => {
  it("적은 띠와 받는 사람을 그대로 읽고 모르는 글자는 첫 카드로 연다", () => {
    for (const slug of DDI_SLUGS) for (const to of GREETING_KINDS) expect(readCardHash(cardHash({ slug, to }))).toEqual({ slug, to });
    for (const hash of ["", "#", "#cat-friend-x", "#<b>"]) expect(readCardHash(hash)).toMatchObject({ slug: FIRST_CARD.slug });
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
    expect(card?.textContent).toContain("newyear.example/newyear/card");
    // 스크립트가 붙기 전에 눌러도 글과 이름이 주소로 나가지 않게 폼과 name 을 두지 않는다.
    expect(document.querySelector("form")).toBeNull();
    for (const field of document.querySelectorAll('textarea, input[type="text"]')) expect(field.hasAttribute("name")).toBe(false);
  });

  it("영어 주소는 없고 영어로 온 방문자에게는 한국어 화면을 보인다", async () => {
    expect((await fetchNewyearPageForTest("/en/newyear/card")).status).toBe(404);
    expect(koreanOnlyPage("/newyear/card", "en")).toBe(true);
    expect(koreanOnlyPage("/newyear/card", "ko")).toBe(false);
  });

  it("띠 쪽의 인사 셋은 저마다 같은 카드로 이어지고 영어 띠 쪽에는 없다", async () => {
    const { html } = await fetchNewyearPageForTest("/newyear/ddi/tiger");
    for (const to of GREETING_KINDS) expect(html).toContain(`href="/newyear/card#tiger-${to}"`);
    expect((await fetchNewyearPageForTest("/en/newyear/ddi/tiger")).html).not.toContain("/newyear/card");
  });
});
