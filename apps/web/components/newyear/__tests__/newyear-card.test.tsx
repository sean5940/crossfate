/** 새해 연하장을 서버 HTML 과 그림 목록으로 본다. */
// @ts-expect-error jsdom 꾸러미에 형 선언이 없다. 화면을 그리는 도우미가 node 환경에서만 돌아 환경을 jsdom 으로 바꾸지 못한다.
import { JSDOM } from "jsdom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import japaneseBreaks from "@/content/newyear/card-breaks/ja.json";
import kept from "@/content/newyear/card-breaks/kept.json";
import thaiBreaks from "@/content/newyear/card-breaks/th.json";
import chineseBreaks from "@/content/newyear/card-breaks/zh-hant.json";
import cardGreetings from "@/content/newyear/card-greetings.json";
import { koreanEnglishPage, koreanOnlyPage } from "@/i18n/korean-only";
import { NEWYEAR_CARD_LOCALES } from "@/i18n/newyear-card-locales";
import { helloAndText, markBreaks, withoutBreaks } from "@/lib/newyear/card-breaks";
import { cardHash, FIRST_CARD, GREETING_KINDS, readCardHash } from "@/lib/newyear/card-link";
import { BREAK, CARD_HEIGHT, CARD_LIMITS, CARD_STYLES, cardScene, fitCardText, LEANS_BACK, widthOf, type CardLine } from "@/lib/newyear/card-scene";
import { cardTextsOf } from "@/server/newyear/card-texts";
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
    ["느낌표를 길게 이은 글", `새해 복 많이 받아${"！".repeat(60)}`],
    ["느낌표를 길게 이은 일본어 글", `あけましておめでとう${"！".repeat(10)}`],
  ])("%s도 칸을 넘지 않는다", (_, text) => {
    const { size, lines } = fitCardText(text, 820, 318);
    expect(lines.length * size * 1.5).toBeLessThanOrEqual(318);
    // 줄 끝에 닫는 부호가 하나 더 붙은 때만 한 글자까지 넘친다.
    for (const line of lines) expect(widthOf(line) * size, line).toBeLessThanOrEqual(820 + size);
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

describe("낱말 사이를 띄지 않는 언어의 줄 나누기", () => {
  const BOX = { width: 820, height: 318 };
  const NOT_FIRST = /^[\p{Pe}\p{Pf}.,!?\u3001\u3002\uff01\uff0c\uff1a\uff1b\uff1f\u0e46\u0e2f\u0e30-\u0e3a\u0e45\u0e47-\u0e4e]/u;
  const NOT_LAST = /[\p{Ps}\p{Pi}\u0e40-\u0e44]$/u;
  const linesOf = (marked: string) => {
    const { size, lines } = fitCardText(marked, BOX.width, BOX.height);
    expect(lines.length * size * 1.5, marked).toBeLessThanOrEqual(BOX.height);
    expect(flat(lines.join("")), marked).toBe(flat(withoutBreaks(marked)));
    for (const line of lines) {
      expect(line, marked).not.toMatch(NOT_FIRST);
      expect(line, marked).not.toMatch(NOT_LAST);
      expect(line, marked).toBe(withoutBreaks(line));
      // 줄에 한 글자만 남지 않는다.
      expect(line.replace(/[\u0e31\u0e34-\u0e3a\u0e47-\u0e4e\p{P}\s]/gu, "").length, marked).toBeGreaterThan(1);
    }
    return lines;
  };

  it.each([
    ["zh-hant", chineseBreaks],
    ["th", thaiBreaks],
  ] as const)("나눌 자리를 적은 자료의 글이 띠 쪽의 인사말과 같고 카드에 들어간다(%s)", async (locale, marked) => {
    const stories = await loadDdiStories(locale);
    expect(Object.keys(marked)).toEqual([...DDI_SLUGS]);
    for (const slug of DDI_SLUGS) {
      for (const kind of GREETING_KINDS) {
        const written = marked[slug][kind];
        expect(written.replaceAll("|", ""), `${slug} ${kind}`).toBe(stories?.[slug].greetings[kind]);
        expect(written.length).toBeLessThanOrEqual(CARD_LIMITS[locale].text);
        const phrases = written.split(/[|\s]+/);
        const lines = linesOf(written.replaceAll("|", BREAK));
        // 줄의 첫머리는 늘 자료에 적은 구절의 첫머리다.
        for (const line of lines) expect(phrases.some((phrase) => line.startsWith(phrase)), line).toBe(true);
      }
    }
  });

  it("고쳐 쓴 글도 칸을 넘지 않고 부호와 모음을 앞 글자에서 떼지 않는다", () => {
    for (const [locale, book] of [["zh-hant", chineseBreaks], ["th", thaiBreaks]] as const) {
      const all = Object.values(book).flatMap((one) => Object.values(one)).join(locale === "th" ? " " : "").replaceAll("|", "");
      const { text: limit } = CARD_LIMITS[locale];
      for (let at = 0; at + limit < all.length; at += limit) linesOf(markBreaks(locale, all.slice(at, at + limit).replace(/^[\p{P}\s\u0e30-\u0e3a\u0e45-\u0e4e]+|[\p{Ps}\s\u0e40-\u0e44]+$/gu, "")));
    }
  });

  it("겹쳐 쓴 느낌표는 앞 문장과 한 줄에 있고 문장 사이에서만 줄을 바꾼다", () => {
    const linesIn = (locale: "zh-hant" | "ja", text: string) => fitCardText(markBreaks(locale, text), BOX.width, BOX.height).lines;
    expect(linesIn("zh-hant", "\u65b0\u5e74\u5feb\u6a02！！")).toHaveLength(1);
    expect(linesIn("zh-hant", "\u4f60\u9084\u597d\u55ce？！")).toHaveLength(1);
    expect(linesIn("zh-hant", "\u795d\u60a8\u65b0\u5e74\u5feb\u6a02！！\u8eab\u9ad4\u5065\u5eb7！")).toEqual(["\u795d\u60a8\u65b0\u5e74\u5feb\u6a02！！", "\u8eab\u9ad4\u5065\u5eb7！"]);
    expect(linesIn("ja", "おめでとう！！")).toHaveLength(1);
    // 길게 이어 쓰면 한 줄에 두지 않는다. 양 끝이 카드 밖에서 잘린다.
    for (const line of linesIn("zh-hant", `\u65b0\u5e74\u5feb\u6a02${"！".repeat(20)}`)) expect(widthOf(line), line).toBeLessThan(16);
  });

  it.each(NEWYEAR_CARD_LOCALES)("준비된 인사말이 모두 카드에 들어가고 한 줄에 묶기로 적은 말은 갈리지 않는다(%s)", async (locale) => {
    const stories = (await loadDdiStories(locale))!;
    const cards = DDI_SLUGS.flatMap((slug) => Object.values(cardTextsOf(locale, slug, stories[slug]))).map((text) => ({ text: withoutBreaks(text), lines: linesOf(markBreaks(locale, text)) }));
    for (const phrase of kept[locale]) {
      const written = cards.filter(({ text }) => text.includes(phrase));
      expect(written.length, `인사말에 없는 말 ${phrase}`).toBeGreaterThan(0);
      for (const { lines } of written) expect(lines.some((line) => line.includes(phrase.replace(/\s/g, " "))), `${phrase} / ${lines.join(" / ")}`).toBe(true);
    }
  });

  it("일본어의 긴 히라가나는 낱말 가운데에서 끊지 않고 마침표만 다음 줄에 남기지 않는다", async () => {
    const stories = (await loadDdiStories("ja"))!;
    for (const [slug, texts] of Object.entries(japaneseBreaks)) {
      for (const [kind, written] of Object.entries(texts)) {
        expect(written.replaceAll("|", ""), slug).toBe(stories[slug as "horse"].greetings[kind as "child"]);
        for (const line of linesOf(written.replaceAll("|", BREAK))) expect(written.split("|").some((phrase) => line.startsWith(phrase)), line).toBe(true);
      }
    }
    expect(fitCardText(`${"あ".repeat(14)}。`, 820, 318).lines).toEqual([`${"あ".repeat(14)}。`]);
  });

  it("태국어의 되풀이 부호를 붙여 써도 앞 낱말이 갈리지 않고 여는 부호는 뒤 낱말에 붙는다", () => {
    expect(markBreaks("th", "ขอให้มีความสุขมากๆสุขภาพแข็งแรง").split(BREAK)).toEqual(expect.arrayContaining(["สุข", "มากๆ", "สุขภาพ"]));
    expect(markBreaks("th", "แข็งแรงมากๆๆ").split(BREAK).at(-1)).toBe("มากๆๆ");
    for (const piece of markBreaks("th", "สุขภาพแข็งแรง(ทุกคน)").split(BREAK)) expect(piece).not.toMatch(NOT_LAST);
  });

  it("낱말 사전이 없는 브라우저에서도 태국어의 모음과 부호를 떼지 않는다", () => {
    vi.stubGlobal("Intl", { ...Intl, Segmenter: undefined });
    try {
      const marked = markBreaks("th", withoutBreaks(thaiBreaks.goat.parent.replaceAll("|", "")));
      for (const piece of marked.split(new RegExp(`[${BREAK}\\s]+`))) {
        expect(piece).not.toMatch(/^[\u0e30-\u0e3a\u0e45\u0e47-\u0e4e]/);
        expect(piece).not.toMatch(/[\u0e40-\u0e44]$/);
      }
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("번체의 숫자와 부호를 앞뒤 글자에 붙이고 다른 언어의 글에는 표시하지 않는다", () => {
    expect(markBreaks("zh-hant", "2027\u5e74\uff0c\u300c\u597d\u300d\u3002").split(BREAK)).toEqual(["2027\u5e74\uff0c", "\u300c\u597d\u300d\u3002"]);
    for (const locale of ["ko", "en", "ja"] as const) expect(markBreaks(locale, "새해 복 많이 받으세요.")).toBe("새해 복 많이 받으세요.");
  });

  it("그림 설명은 머리 인사와 글을 그 언어의 부호로 잇는다", () => {
    expect(["ko", "zh-hant", "th"].map((locale) => helloAndText(locale as "ko", "A", "B"))).toEqual(["A. B", "A\u3002B", "A B"]);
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

  it.each(NEWYEAR_CARD_LOCALES)("서버가 그린 첫 카드부터 표시한 자리에서 줄을 바꾸고 표시 글자를 내보내지 않는다(%s)", async (locale) => {
    vi.stubEnv("ENABLED_LOCALES", "ko,en,ja,zh-hant,th");
    const base = locale === "ko" ? "" : `/${locale}`;
    const { status, html } = await fetchNewyearPageForTest(`${base}/newyear/card`);
    expect(status).toBe(200);
    const document = new JSDOM(html).window.document as Document;
    const drawn = [...document.querySelectorAll("[data-newyear-card] svg text")].map((line) => line.textContent ?? "");
    const text = cardTextsOf(locale, "goat", (await loadDdiStories(locale))!.goat).parent;
    expect(drawn).toEqual(expect.arrayContaining(fitCardText(text, 820, 318).lines));
    expect(document.querySelector("textarea")?.textContent).toBe(withoutBreaks(text));
    const shown = document.querySelector("main")?.textContent ?? "";
    expect(shown).toBe(withoutBreaks(shown));
    expect(shown).not.toContain("|");
    expect(document.querySelector(`main a[href="${base}/newyear/ddi/goat"]`)).not.toBeNull();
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
