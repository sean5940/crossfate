// @vitest-environment jsdom
/** 띠 순서와 12간지 표(`/zodiac`)다. 날짜와 간지는 바깥 자료의 값과 견준다. */
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { JSX } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import ZodiacRoute, { generateMetadata } from "@/app/[locale]/zodiac/page";
import { BRANCH_GLYPHS } from "@/content/date-tools/codes";
import { zodiacCopy } from "@/content/zodiac";
import { I18nProvider } from "@/i18n/client";
import { koreanEnglishPage, koreanOnlyPage } from "@/i18n/korean-only";
import { getMessages, pickClientMessages } from "@/i18n/messages";
import { ZODIAC_LOCALES, type ZodiacLocale } from "@/i18n/zodiac-locales";
import { hasLocaleRoute, languageAlternateHref } from "@/lib/i18n/language-links";
import { finderYear, zodiacView } from "@/server/zodiac/view";

import { wheelAnimalCenter, ZodiacWheel } from "../ZodiacWheel";

vi.mock("server-only", () => ({}));
vi.mock("next/font/local", () => ({ default: () => ({ className: "", variable: "", style: {} }) }));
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

const NOW = new Date("2026-12-25T03:00:00Z");
/** 한국어를 뺀 언어다. */
const ABROAD = ZODIAC_LOCALES.filter((locale) => locale !== "ko");
const KO_NAMES = ["쥐", "소", "호랑이", "토끼", "용", "뱀", "말", "양", "원숭이", "닭", "개", "돼지"];

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(NOW);
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://zodiac.example");
  vi.stubEnv("ENABLED_LOCALES", "ko,en,ja,zh-hant,th,vi");
  vi.stubEnv("GLOBAL_LAUNCH", "on");
  vi.stubEnv("SEO_GEO_AEO_INDEXING", "on");
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

const props = (locale: string) => ({ params: Promise.resolve({ locale }) });

const wrap = (locale: ZodiacLocale, element: JSX.Element) => (
  <I18nProvider locale={locale} messages={pickClientMessages(getMessages(locale).ui)}>
    {element}
  </I18nProvider>
);

/** 스크립트가 돌기 전에 서버가 보내는 화면이다. */
async function serverPage(locale: ZodiacLocale): Promise<Document> {
  const html = renderToStaticMarkup(wrap(locale, await ZodiacRoute(props(locale))));
  return new DOMParser().parseFromString(html, "text/html");
}

const textsOf = (root: ParentNode, selector: string): string[] => [...root.querySelectorAll(selector)].map((node) => node.textContent?.trim() ?? "");

describe("태어난 해의 띠와 날짜", () => {
  /** 설날과 입춘은 한국천문연구원 음양력·24절기의 값이다. */
  it.each([
    [1994, "갑술", "푸른 개", "2월 10일", "2월 4일", "ipchunFirst"],
    [2007, "정해", "붉은 돼지", "2월 18일", "2월 4일", "ipchunFirst"],
    [2019, "기해", "누런 돼지", "2월 5일", "2월 4일", "ipchunFirst"],
    [2020, "경자", "흰 쥐", "1월 25일", "2월 4일", "newYearFirst"],
    [2026, "병오", "붉은 말", "2월 17일", "2월 4일", "ipchunFirst"],
    [2027, "정미", "붉은 양", "2월 7일", "2월 4일", "ipchunFirst"],
  ])("%i년은 %s, %s, 설날 %s", (year, ganji, color, newYear, ipchun, order) => {
    const found = finderYear("ko", year);
    expect(found).toMatchObject({ ganji, color, newYear, order });
    expect(found.ipchun.startsWith(`${ipchun} `)).toBe(true);
  });

  it("고를 수 있는 해는 1930년부터 내년까지다", () => {
    const years = zodiacView("ko", NOW).finder.map(({ year }) => year);
    expect([years[0], years.at(-1), years.length]).toEqual([1930, 2027, 98]);
  });

  it("글에 적은 백말띠와 황금돼지띠의 해가 셈과 같다", () => {
    for (const year of [1930, 1990, 2050]) expect(finderYear("ko", year).color, String(year)).toBe("흰 말");
    expect(finderYear("ko", 2019).color).toBe("누런 돼지");
    expect(finderYear("ko", 2007).color).toBe("붉은 돼지");
  });
});

describe("서버가 보내는 화면", () => {
  it("첫 구획의 번호 목록에 열두 띠가 차례로 있고 앞에 다른 글이 없다", async () => {
    const header = (await serverPage("ko")).querySelector("main header:has(h1)");
    expect(header?.children[0]?.tagName).toBe("H1");
    expect(header?.children[0]?.textContent).toBe("띠 순서");
    expect(header?.children[1]?.tagName).toBe("OL");
    expect(textsOf(header ?? document, "ol > li").map((text) => text.replace(/^\d+./, ""))).toEqual(KO_NAMES);
  });

  it("열두 띠 표와 색이 붙은 띠가 모두 있다", async () => {
    for (const locale of ZODIAC_LOCALES) {
      const page = await serverPage(locale);
      expect(page.querySelectorAll("[data-ux-key='ux.zodiac.01.table'] tbody tr"), locale).toHaveLength(12);
      expect(page.querySelectorAll("[data-ux-key='ux.zodiac.01.colors'] tbody tr"), locale).toHaveLength(14);
      expect(page.querySelectorAll("noscript"), locale).toHaveLength(1);
      expect(page.querySelectorAll("#zodiac-sixty"), locale).toHaveLength(1);
    }
  });

  it("태국어 색 표의 한자에는 한자라고 언어를 단다", async () => {
    const cells = (await serverPage("th")).querySelectorAll("[data-ux-key='ux.zodiac.01.colors'] tbody td:nth-child(2)");
    expect(cells).toHaveLength(14);
    for (const cell of cells) expect(cell.querySelector("[lang='zh-Hant']")?.textContent, cell.textContent ?? "").toMatch(/^[\u4e00-\u9fff]{2}$/);
    for (const cell of cells) expect(cell.textContent?.replace(cell.querySelector("[lang]")?.textContent ?? "", "")).not.toMatch(/[\u4e00-\u9fff]/);
  });

  it("한국 밖 언어에는 육십갑자 예순 칸이 있고 올해와 내년에만 표시가 있다", async () => {
    for (const locale of ABROAD) {
      const page = await serverPage(locale);
      expect(page.querySelectorAll("[data-ux-key='ux.zodiac.01.sixty'] tbody td"), locale).toHaveLength(60);
      expect([...page.querySelectorAll("[data-year-mark]")].map((node) => node.getAttribute("data-year-mark")), locale).toEqual(["2026", "2027"]);
      expect(page.querySelector("noscript a")?.getAttribute("href") ?? page.querySelector("noscript")?.innerHTML, locale).toContain("#zodiac-sixty");
      expect(page.querySelector('main a[href*="/ganji"]'), locale).toBeNull();
    }
  });

  it("육십갑자 첫 칸을 위에서 아래로 읽으면 갑자부터 계유까지다", async () => {
    const rows = [...(await serverPage("en")).querySelectorAll("[data-ux-key='ux.zodiac.01.sixty'] tbody tr")];
    expect(rows.map((row) => row.querySelector("td [lang='ko']")?.textContent)).toEqual(["갑자", "을축", "병인", "정묘", "무진", "기사", "경오", "신미", "임신", "계유"]);
  });

  it("한국어의 예순 칸 자리에는 육십갑자 쪽으로 가는 글만 있고 적은 해가 셈과 같다", async () => {
    const page = await serverPage("ko");
    expect(page.querySelector("[data-ux-key='ux.zodiac.01.sixty']")).toBeNull();
    const section = page.querySelector("section[aria-labelledby='zodiac-sixty']");
    expect([...(section?.querySelectorAll("a") ?? [])].map((a) => [a.textContent, a.getAttribute("href")])).toEqual([["육십갑자 표에서 해 이름 찾기", "/ganji"]]);
    expect(page.querySelector("noscript a")?.getAttribute("href") ?? page.querySelector("noscript")?.innerHTML).toContain("/ganji#years");
    const text = section?.textContent ?? "";
    for (const [, year, name] of text.matchAll(/(\d{4})년은 ([가-힣]{2})년/g)) expect(finderYear("ko", Number(year)).ganji, year).toBe(name);
    expect([...text.matchAll(/(\d{4})년은/g)]).toHaveLength(2);
  });

  it("빈 자리와 겹친 문단이 없고 채운 단추는 하나다", async () => {
    for (const locale of ZODIAC_LOCALES) {
      const main = (await serverPage(locale)).querySelector("main");
      if (main === null) throw new Error("본문이 없다");
      expect(textsOf(main, "h1, h2, h3, p, dt, dd, th, td, a, li").filter((text) => /[{}]|undefined|null|NaN/.test(text)), locale).toEqual([]);
      const paragraphs = textsOf(main, "p").filter((text) => text.length > 20);
      expect(new Set(paragraphs).size, locale).toBe(paragraphs.length);
      expect(main.querySelectorAll('[data-ui="button-primary"]'), locale).toHaveLength(1);
    }
  });

  it("이어지는 길은 모두 그 언어에 있는 화면이다", async () => {
    for (const locale of ZODIAC_LOCALES) {
      const hrefs = [...(await serverPage(locale)).querySelectorAll('nav[aria-labelledby="birth-year-more"] a')].map((a) => a.getAttribute("href") ?? "");
      expect(hrefs, locale).toHaveLength({ ko: 6, en: 4, ja: 4, "zh-hant": 4, th: 4 }[locale]);
      for (const href of hrefs) expect(hasLocaleRoute(locale, locale === "ko" ? href : href.replace(`/${locale}`, "")), href).toBe(true);
    }
  });

  it("한국 밖 언어는 나라마다 다른 점을 해 찾기 바로 뒤에 둔다", async () => {
    for (const locale of ABROAD) {
      const copy = zodiacCopy(locale);
      expect(textsOf(await serverPage(locale), "main h2").slice(0, 2)).toEqual([copy.finder.title, copy.abroad.title]);
    }
  });
});

describe("해 고르기", () => {
  it.each([
    ["ko", "1994년생은 개띠예요", "설날인 2월 10일 전에 태어났으면 닭띠예요."],
    ["en", "Born in 1994: Dog", "The sign changed on Seollal, February 10. If you were born before that day, your animal is the Rooster."],
    ["ja", "1994年生まれはいぬ年", "韓国では旧正月の2月10日に干支が変わりました。それより前に生まれた人は、韓国ではとり年です。"],
  ] as const)("%s 는 1994년에 %s", async (locale, answer, before) => {
    const { container } = render(wrap(locale, await ZodiacRoute(props(locale))));
    const status = screen.getByRole("status");
    expect(status.textContent).toBe("");
    fireEvent.change(screen.getByRole("combobox", { name: zodiacCopy(locale).finder.label }), { target: { value: "1994" } });
    expect(status.textContent).toContain(answer);
    expect(status.textContent).toContain(before);
    expect(container.querySelectorAll('a[href="/age/1994"]')).toHaveLength(locale === "ko" ? 1 : 0);
    expect(window.location.search + window.location.hash).toBe("");
  });

  it("해마다의 쪽이 없는 해에는 그 길을 두지 않는다", async () => {
    const { container } = render(wrap("ko", await ZodiacRoute(props("ko"))));
    fireEvent.change(screen.getByRole("combobox", { name: "태어난 해" }), { target: { value: "2027" } });
    expect(screen.getByRole("status").textContent).toContain("2027년생은 양띠예요");
    expect(container.querySelector('a[href="/age/2027"]')).toBeNull();
  });
});

describe("둥근 판", () => {
  it("자가 맨 위이고 묘가 오른쪽, 오가 아래, 유가 왼쪽이다", () => {
    const [top, right, bottom, left] = [0, 3, 6, 9].map(wheelAnimalCenter);
    expect([top?.x, right?.y, bottom?.x, left?.y]).toEqual([200, 200, 200, 200]);
    expect((top?.y ?? 0) < 200 && (bottom?.y ?? 0) > 200 && (right?.x ?? 0) > 200 && (left?.x ?? 0) < 200).toBe(true);
  });

  it("시각·달·방위 세 층이 있고 처음은 시각이다", async () => {
    const page = await serverPage("ko");
    const layer = (id: string) => textsOf(page, `[data-wheel-layer='${id}'] text`);
    expect(layer("hours")).toEqual(["23~1", "1~3", "3~5", "5~7", "7~9", "9~11", "11~13", "13~15", "15~17", "17~19", "19~21", "21~23"]);
    expect(layer("months")).toEqual(["11월", "12월", "1월", "2월", "3월", "4월", "5월", "6월", "7월", "8월", "9월", "10월"]);
    expect(layer("compass")).toEqual(["북", "30도", "60도", "동", "120도", "150도", "남", "210도", "240도", "서", "300도", "330도"]);
    expect([...page.querySelectorAll("input[data-wheel-view]")].map((input) => input.hasAttribute("checked"))).toEqual([true, false, false]);
  });

  it("칸의 글이 한 가지면 고르는 단추 없이 그리고 덧그림을 받는다", () => {
    const cells = [...BRANCH_GLYPHS];
    const { container } = render(<ZodiacWheel name="one" alt="판" legend="" uxKey={(name) => name} views={[{ id: "one", label: "", cells }]} overlay={<line data-testid="tie" />} />);
    expect(container.querySelectorAll("input")).toHaveLength(0);
    expect(screen.getByTestId("tie").closest("svg")).not.toBeNull();
  });
});

describe("주소와 색인", () => {
  it("글이 없는 언어는 404 이고 방문자에게 영어 화면을 보인다", async () => {
    await expect(ZodiacRoute(props("vi"))).rejects.toThrow(/404/);
    expect([koreanOnlyPage("/zodiac", "vi"), koreanEnglishPage("/zodiac", "vi"), koreanEnglishPage("/zodiac", "th")]).toEqual([false, true, false]);
    expect(languageAlternateHref("/zodiac", "ko", "ja")).toBe("/ja/zodiac");
  });

  it("다섯 언어가 서로를 대체 언어로 알리고 제목이 저마다 다르다", async () => {
    const heads = await Promise.all(ZODIAC_LOCALES.map((locale) => generateMetadata(props(locale))));
    for (const { alternates, robots } of heads) {
      expect(Object.keys(alternates?.languages ?? {}).filter((lang) => lang !== "x-default").sort()).toEqual(["en", "ja", "ko", "th", "zh-Hant"]);
      expect(robots).toBeUndefined();
    }
    expect(String(heads[0]?.title)).toMatch(/^띠 순서와 12간지 표/);
    expect(String(heads[1]?.title)).toMatch(/^Korean Zodiac Animals in Order/);
    expect(new Set(heads.map(({ title }) => String(title))).size).toBe(5);
  });

  it("구조화 데이터는 WebPage 와 BreadcrumbList 뿐이다", async () => {
    for (const locale of ZODIAC_LOCALES) {
      const types = textsOf(await serverPage(locale), 'script[type="application/ld+json"]').map((text) => (JSON.parse(text) as { "@type"?: string })["@type"]);
      expect(types.sort(), locale).toEqual(["BreadcrumbList", "WebPage"]);
    }
  });
});
