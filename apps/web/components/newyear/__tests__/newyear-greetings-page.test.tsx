/** 연말·새해 인사말 쪽을 서버 HTML 로 보고 글의 규칙을 자료에서 본다. */
// @ts-expect-error jsdom 꾸러미에 형 선언이 없다. 화면을 그리는 도우미가 node 환경에서만 돌아 환경을 jsdom 으로 바꾸지 못한다.
import { JSDOM } from "jsdom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { KO_GREETINGS, type GreetingLine } from "@/content/newyear-greetings";
import cardGreetingsByLocale from "@/content/newyear/card-greetings.json";
import { koreanEnglishPage, koreanOnlyPage } from "@/i18n/korean-only";
import { NEWYEAR_GREETINGS_LOCALES } from "@/i18n/newyear-greetings-locales";
import { findFormalEndings } from "@/lib/copy/haeyo";
import { cardHash, GREETING_KINDS, lineHash, readCardHash } from "@/lib/newyear/card-link";
import { CARD_LIMITS, fitCardText } from "@/lib/newyear/card-scene";
import { DDI_SLUGS } from "@/server/newyear/constants";
import { loadDdiStories } from "@/server/newyear/ddi-story";
import { greetingTime } from "@/server/newyear/greeting-season";
import { cardGreetings, cardTextOf, linesInSeason } from "@/server/newyear/greetings";
import { publicPageListName, publicPageTitle } from "@/server/seo/page-seo";
import { findPublicPage } from "@/server/seo/public-pages";
import { fetchNewyearPageForTest } from "@/test-support/newyear-screens";

vi.mock("server-only", () => ({}));
vi.mock("next/font/local", () => ({ default: () => ({ className: "", variable: "", style: {} }) }));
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

const PATH = "/newyear/greetings";
/** 한국 시각 2026년의 마지막 1초와 2027년의 첫 순간이다. */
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

async function open(path = PATH): Promise<Document> {
  const { status, html } = await fetchNewyearPageForTest(path);
  expect(status, path).toBe(200);
  return new JSDOM(html).window.document as Document;
}

const ko = KO_GREETINGS;
const groupLines = ko.groups.flatMap(({ lines }) => lines);
const all: readonly GreetingLine[] = [...ko.hero, ...groupLines, ...ko.seollal.lines, ...ko.care.lines];
const textIn = (document: Document, id: string) => document.getElementById(id)?.textContent ?? null;
const strings = (value: unknown): string[] =>
  typeof value === "string" ? [value] : typeof value === "object" && value !== null ? Object.values(value).flatMap(strings) : [];

describe("인사말 쪽", () => {
  it("스크립트 없이도 제목 하나와 그때의 글이 모두 있고 검색에 열려 있다", async () => {
    const document = await open();
    expect([...document.querySelectorAll("h1")].map((h1) => h1.textContent)).toEqual([ko.heading]);
    expect(document.querySelector('meta[name="robots"]')?.getAttribute("content") ?? "").not.toContain("noindex");
    expect(document.querySelector("title")?.textContent).toContain("2027년 새해 인사말·연말 인사말 모음");
    for (const { id, text } of [ko.hero[0]!, ...groupLines, ...ko.seollal.lines, ...ko.care.lines]) expect(textIn(document, id), id).toBe(text);
    expect(document.body.textContent).toContain("2027년 설날은 2월 7일 일요일이에요. 1월에");
    expect(document.querySelector("main")?.textContent).not.toMatch(/\{[a-zA-Z]+\}/);
  });

  it("열두 칸은 있는 구획으로 가고 구획마다 다시 고르는 길이 있다", async () => {
    const document = await open();
    const tiles = [...document.querySelectorAll("#who a")].map((link) => link.getAttribute("href"));
    expect(tiles).toEqual(["boss", "client", "group", "parents", "inlaws", "teacher", "coworker", "friend", "partner", "child", "long", "reply"].map((id) => `#${id}`));
    for (const href of [...tiles, "#seollal", "#care"]) {
      expect(document.querySelector(`section${href} a[href="#who"]`), String(href)).not.toBeNull();
    }
  });

  it("글마다 단추가 자기 글을 가리키고 알림 자리는 하나다", async () => {
    const document = await open();
    expect(document.querySelectorAll('main [role="status"]')).toHaveLength(1);
    const buttons = [...document.querySelectorAll("main button[aria-describedby]")];
    expect(buttons).toHaveLength(1 + groupLines.length + ko.seollal.lines.length + ko.care.lines.length);
    for (const target of document.querySelectorAll("main [aria-describedby]")) {
      expect(document.getElementById(target.getAttribute("aria-describedby") ?? "")).not.toBeNull();
    }
  });

  it("연하장 링크는 글이 아니라 번호만 싣고 상을 당한 분께 보내는 글에는 없다", async () => {
    const document = await open();
    const links = [...document.querySelectorAll('main a[href*="/newyear/card#"]')].map((link) => link.getAttribute("href"));
    for (const href of links) expect(href).toMatch(/^\/newyear\/card#any-(?:parent|friend|child)-[a-z]+\d+$/);
    expect(links).toContain("/newyear/card#any-parent-boss4");
    expect(document.querySelector('#care a[href*="/newyear/card"]')).toBeNull();
    // 카드가 여는 글과 이 쪽이 내는 링크가 같다. 1월과 설의 첫 글(all2, all3)만 12월 화면에 없다.
    const known = cardGreetings("ko").filter(({ id }) => id !== "all2" && id !== "all3");
    expect([...links].sort()).toEqual(known.map(({ id, to }) => `/newyear/card${lineHash(to, id)}`).sort());
  });

  it("구조화 데이터는 쪽과 길 안내뿐이다", async () => {
    const document = await open();
    const types = [...document.querySelectorAll('script[type="application/ld+json"]')].map((script) => JSON.parse(script.textContent ?? "{}")["@type"]);
    expect(types.filter((type) => !["Organization", "WebSite"].includes(type)).sort()).toEqual(["BreadcrumbList", "WebPage"]);
  });

  it("다른 신년 쪽들과 같은 문단이 없다", async () => {
    const paragraphs = (document: Document) =>
      [...document.querySelectorAll("main p, main dd")]
        .filter((line) => line.closest("form, footer") === null)
        .map((line) => (line.textContent ?? "").trim())
        .filter((text) => text.length >= 24);
    const own = new Set(paragraphs(await open()));
    expect(own.size).toBeGreaterThan(50);
    for (const path of ["/newyear", "/newyear/card", "/newyear/ddi", "/newyear/tojeong"]) {
      expect(paragraphs(await open(path)).filter((text) => own.has(text)), path).toEqual([]);
    }
  });

  it("글이 없는 언어의 주소는 404 이고 그 언어로 온 방문자를 없는 주소로 보내지 않는다", async () => {
    for (const locale of ["en", "ja", "zh-hant", "th", "vi"] as const) {
      const has = (NEWYEAR_GREETINGS_LOCALES as readonly string[]).includes(locale);
      expect((await fetchNewyearPageForTest(`/${locale}${PATH}`)).status, locale).toBe(has ? 200 : 404);
      const english = (NEWYEAR_GREETINGS_LOCALES as readonly string[]).includes("en");
      expect(koreanOnlyPage(PATH, locale), locale).toBe(!has && !english);
      expect(koreanEnglishPage(PATH, locale), locale).toBe(!has && english);
    }
  });

  it("바닥글 밖에서는 연하장, 신년 첫 쪽, 띠별 모음이 이 쪽으로 잇는다", async () => {
    for (const path of ["/newyear/card", "/newyear", "/newyear/ddi"]) {
      expect((await open(path)).querySelector(`main a[href="${PATH}"]`), path).not.toBeNull();
    }
    expect((await open("/vi/newyear")).querySelector(`main a[href*="${PATH}"]`)).toBeNull();
  });
});

describe("때", () => {
  it("한국 시각 1월 1일 0시에 해와 때가 바뀐다", () => {
    expect(greetingTime(LAST_OF_2026)).toMatchObject({ season: "yearend", year: 2027, seollal: { year: 2027, month: 2, day: 7 } });
    expect(greetingTime(FIRST_OF_2027)).toMatchObject({ season: "newyear", year: 2027, seollal: { year: 2027, month: 2, day: 7 } });
    const page = findPublicPage("newyear_greetings")!;
    expect(publicPageTitle(page, "ko", LAST_OF_2026)).toBe(publicPageTitle(page, "ko", FIRST_OF_2027));
    // 빌드 때 굳는 목록에는 해가 든 제목 대신 화면 제목을 쓴다.
    expect(publicPageListName(page, "ko")).toBe(ko.heading);
  });

  it("때는 한국 0시에 바뀌고 설 무렵은 설 이레 전부터 설 다음 날까지다", () => {
    const starts = [
      ["2027-01-01", "newyear", "2027-02-07", true],
      ["2027-01-31", "seollal", "2027-02-07", true],
      ["2027-02-09", "off", "2028-01-27", false],
      // 카드에는 2027년이 적혀 있어 2028년을 맞는 때부터는 잇지 않는다.
      ["2027-12-01", "yearend", "2028-01-27", false],
      ["2028-01-01", "newyear", "2028-01-27", false],
      ["2028-01-20", "seollal", "2028-01-27", false],
      ["2028-01-29", "off", "2029-02-13", false],
      ["2028-12-01", "yearend", "2029-02-13", false],
    ] as const;
    let before = greetingTime(LAST_OF_2026).season;
    for (const [date, season, seollal, card] of starts) {
      const midnight = Date.parse(`${date}T00:00:00+09:00`);
      expect(greetingTime(new Date(midnight - 1000)).season, `${date} 직전`).toBe(before);
      const time = greetingTime(new Date(midnight));
      const { year, month, day } = time.seollal;
      const shown = new Date(Date.UTC(year, month - 1, day)).toISOString().slice(0, 10);
      expect([time.season, shown, time.card], date).toEqual([season, seollal, card]);
      before = season;
    }
    // 설 다음 날까지는 막 지난 설날을 적는다.
    expect(greetingTime(new Date("2027-02-08T23:59:59+09:00"))).toMatchObject({ season: "seollal", seollal: { year: 2027 } });
  });

  it("설 무렵에는 설 인사가 첫 글과 첫 구획에 오고 같은 말을 하는 문답이 빠진다", async () => {
    vi.setSystemTime(new Date("2027-02-08T23:59:59+09:00"));
    const document = await open();
    expect(document.querySelector('[data-ux-key="ux.newyear_greetings.01.hero"] p')?.id).toBe("all3");
    const sections = [...document.querySelectorAll("main section[id]")].map(({ id }) => id);
    expect(sections.slice(0, 2)).toEqual(["seollal", "boss"]);
    expect(sections.filter((id) => id === "seollal")).toHaveLength(1);
    expect(document.getElementById("seollal-title")?.textContent).toBe(ko.seollal.now.title);
    expect(document.getElementById("seollal")?.textContent).toContain("올해 설날은 2월 7일 일요일이에요.");
    expect(document.querySelector('[data-ux-key="ux.newyear_greetings.01.faq"]')?.textContent).not.toContain("설날에 또 보내도");
    for (const { id, when, text } of [...groupLines, ...ko.seollal.lines]) expect(textIn(document, id), id).toBe(when === "dec" ? null : text);
    expect(document.querySelector('main a[href="/newyear/card#any-parent-all3"]')).not.toBeNull();
    expect(document.querySelector("title")?.textContent).toContain("2027년 새해 인사말");
    expect(document.querySelector("main")?.textContent).not.toMatch(/\{[a-zA-Z]+\}/);
  });

  it("설 무렵의 설명은 다른 때의 화면에 없다", async () => {
    const lead = "1월 1일에 「새해 복 많이 받으세요」라고 보낸 분께도";
    for (const [now, shown] of [[LAST_OF_2026, false], [FIRST_OF_2027, false], [new Date("2027-01-31T00:00:00+09:00"), true], [new Date("2027-02-09T00:00:00+09:00"), false]] as const) {
      vi.setSystemTime(now);
      expect((await open()).body.textContent?.includes(lead), now.toISOString()).toBe(shown);
    }
  });

  it("설 연휴 뒤에는 모든 글을 두고 제목의 해와 연하장 링크를 뺀다", async () => {
    vi.setSystemTime(new Date("2027-02-09T00:00:00+09:00"));
    const document = await open();
    expect(document.querySelector("title")?.textContent).toContain(ko.seo.offTitle);
    expect(document.querySelector("title")?.textContent).not.toMatch(/\d{4}/);
    expect(document.querySelector('meta[name="robots"]')?.getAttribute("content") ?? "").not.toContain("noindex");
    expect(document.querySelector('[data-ux-key="ux.newyear_greetings.01.hero"]')?.textContent).toContain(ko.ui.eldersOff);
    expect(document.querySelector('main a[href*="/newyear/card"]')).toBeNull();
    for (const { id, when, text } of [ko.hero[0]!, ...groupLines, ...ko.seollal.lines]) {
      expect(textIn(document, id), id).toBe(text);
      if (id !== "all1") expect(document.getElementById(id)?.closest("li")?.textContent?.includes(ko.ui.fromJan), id).toBe(when === "jan");
    }
    expect(document.body.textContent).toContain("2028년 설날은 1월 27일 목요일이에요.");
  });

  it("11월 30일까지는 연말 글이라고 알리고 12월 1일 0시에 원래 화면으로 돌아간다", async () => {
    vi.setSystemTime(new Date("2027-11-30T23:59:59+09:00"));
    const november = await open();
    vi.setSystemTime(new Date("2027-12-01T00:00:00+09:00"));
    const december = await open();
    const hero = (document: Document) => document.querySelector('[data-ux-key="ux.newyear_greetings.01.hero"]')?.textContent ?? "";
    expect([hero(november).includes(ko.ui.eldersOff), hero(december).includes(ko.ui.eldersOff)]).toEqual([true, false]);
    expect(hero(december)).toContain(ko.ui.elders);
    expect(november.querySelector("title")?.textContent).not.toMatch(/\d{4}/);
    expect(december.querySelector("title")?.textContent).toContain("2028년 새해 인사말");
  });

  it("이 쪽으로 잇는 줄은 설 다음 날까지만 있고 12월에 돌아온다", async () => {
    const linked = async (path: string, now: string) => {
      vi.setSystemTime(new Date(now));
      return (await open(path)).querySelector(`main a[href$="${PATH}"]`) !== null;
    };
    for (const path of ["/newyear", "/newyear/ddi", "/newyear/card", "/en/newyear", "/en/newyear/card"]) {
      expect(await linked(path, "2027-02-08T23:59:59+09:00"), path).toBe(true);
      expect(await linked(path, "2027-02-09T00:00:00+09:00"), path).toBe(false);
      expect(await linked(path, "2027-11-30T23:59:59+09:00"), path).toBe(false);
      // 연하장은 카드의 해를 다음 해로 바꾼 뒤에 다시 잇는다.
      expect(await linked(path, "2027-12-01T00:00:00+09:00"), path).toBe(!path.endsWith("/card"));
    }
  });

  it("12월에는 1월 글을 맨 뒤에 표와 함께 두고 1월에는 12월 글이 하나도 없다", async () => {
    const december = await open();
    vi.setSystemTime(FIRST_OF_2027);
    const january = await open();
    expect(textIn(december, "all1")).not.toBeNull();
    expect(textIn(december, "all2")).toBeNull();
    expect(textIn(january, "all1")).toBeNull();
    expect(textIn(january, "all2")).not.toBeNull();
    for (const { id, when, text } of groupLines) {
      const tag = december.getElementById(id)?.closest("li")?.textContent?.includes(ko.ui.fromJan);
      expect(tag, id).toBe(when === "jan");
      expect(textIn(january, id), id).toBe(when === "dec" ? null : text);
    }
    expect(january.body.textContent).not.toContain(ko.ui.fromJan);
    for (const { text } of all.filter(({ when }) => when === "dec")) expect(january.documentElement.innerHTML).not.toContain(text);
    expect(december.querySelector('main a[href="/bell"]')).not.toBeNull();
    expect(january.querySelector('main section a[href="/bell"]')).toBeNull();
  });

  it("1월 글은 12월에 구획 끝, 1월에 구획 앞이다", () => {
    for (const { lines, id } of ko.groups) {
      const isJan = (line: GreetingLine) => line.when === "jan";
      const december = linesInSeason(lines, "yearend").map(isJan);
      expect(december, id).toEqual([...december].sort((a, b) => Number(a) - Number(b)));
      const january = linesInSeason(lines, "newyear").map(isJan);
      expect(january, id).toEqual([...january].sort((a, b) => Number(b) - Number(a)));
      expect(december).toHaveLength(lines.length);
    }
  });
});

describe("글", () => {
  it("번호가 겹치지 않고 구획마다 다섯 편 이상이며 같은 글이 없다", () => {
    for (const { id } of all) expect(id).toMatch(/^[a-z]+\d+$/);
    expect(new Set(all.map(({ id }) => id)).size).toBe(all.length);
    expect(new Set(all.map(({ text }) => text)).size).toBe(all.length);
    expect(all).toHaveLength(96);
    for (const { id, lines } of ko.groups) expect(lines.length, id).toBeGreaterThanOrEqual(5);
  });

  it("쓰지 않기로 한 말이 없다", () => {
    const having = (word: string) => all.filter(({ text }) => text.includes(word)).map(({ id }) => id);
    expect(having("수고")).toEqual(["coworker1"]);
    expect(having("○")).toEqual(["teacher3", "long1"]);
    for (const word of ["오래오래", "만수무강", "다만", "대신"]) expect(having(word), word).toEqual([]);
    for (const { text } of all) expect(text).not.toMatch(/\p{Extended_Pictographic}/u);
  });

  it("띠별 인사 서른여섯 편과 같은 글이 없다", async () => {
    const stories = await loadDdiStories("ko");
    const animal = new Set([...DDI_SLUGS.flatMap((slug) => Object.values(stories?.[slug].greetings ?? {})), ...strings(cardGreetingsByLocale)]);
    expect(animal.size).toBeGreaterThanOrEqual(36);
    expect([...all, ...cardGreetings("ko")].filter(({ text }) => animal.has(text))).toEqual([]);
  });

  it("인사말 밖의 화면 글은 해요체이고 연결어미 뒤에 쉼표를 찍지 않는다", () => {
    const { ui, words, faq, more, seo } = ko;
    // 「」 안은 보기로 든 인사말이라 뺀다.
    for (const text of strings([ui, words, faq, more, seo.description, ko.care.lead, ko.seollal.now, ko.swaps.items.map(({ why }) => why)])) {
      const own = text.replace(/「[^」]*」/g, "");
      expect(findFormalEndings(own), text).toEqual([]);
      expect(own).not.toMatch(/(?:하고|이고|하며|이며|으면|지만|어서|아서|니까), /);
    }
  });
});

describe("연하장에 싣는 글", () => {
  it("카드 머리와 겹치는 인사가 없고 카드 칸에 들어간다", () => {
    const lines = cardGreetings("ko");
    expect(lines.length).toBeGreaterThan(70);
    for (const { id, text } of lines) {
      expect(text, id).not.toContain("새해 복 많이 받");
      expect(text.length, id).toBeGreaterThanOrEqual(10);
      expect(text.length, id).toBeLessThanOrEqual(CARD_LIMITS.ko.text);
      const fitted = fitCardText(text, 820, 318);
      expect(fitted.lines.length * fitted.size * 1.5, id).toBeLessThanOrEqual(318);
    }
  });

  it("카드에 실을 수 없는 글은 자료에도 받는 사람을 적지 않았다", () => {
    for (const { id, card, text } of all) if (cardTextOf("ko", text) === null) expect(card, id).toBeNull();
    expect(cardTextOf("ko", "늘 고마워요. 새해 복 많이 받으세요.")).toBeNull();
  });

  it("글 번호와 받는 사람을 주소에서 그대로 읽고 띠를 단정하지 않는다", () => {
    for (const { id, to } of cardGreetings("ko")) expect(readCardHash(lineHash(to, id))).toEqual({ slug: "goat", to, line: id, anyone: true });
    expect(readCardHash("#any-xxx-boss1")).toEqual({ slug: "goat", to: "parent", line: "boss1", anyone: true });
    for (const slug of DDI_SLUGS) for (const to of GREETING_KINDS) expect(readCardHash(cardHash({ slug, to }))).toEqual({ slug, to });
  });
});
