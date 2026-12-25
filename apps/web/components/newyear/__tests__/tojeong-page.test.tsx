/** 토정비결 조견표 쪽과 신년 첫 쪽의 읽을 글을 서버 HTML 로 본다. 표의 숫자는 엔진 시험이 지킨다. */
// @ts-expect-error jsdom 꾸러미에 형 선언이 없다. 화면을 그리는 도우미가 node 환경에서만 돌아 환경을 jsdom 으로 바꾸지 못한다.
import { JSDOM } from "jsdom";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import SamjaePage from "@/app/[locale]/samjae/page";
import YearInfoPage from "@/app/[locale]/year/[year]/page";
import { newyearCopy } from "@/components/newyear/newyear-copy";
import { tojeongCopy } from "@/content/tojeong";
import { I18nProvider } from "@/i18n/client";
import { koreanEnglishPage } from "@/i18n/korean-only";
import { getMessages, pickClientMessages } from "@/i18n/messages";
import { NEWYEAR_LOCALES, type NewyearLocale } from "@/i18n/newyear-locales";
import { TOJEONG_LOCALES } from "@/i18n/tojeong-locales";
import { findFormalEndings } from "@/lib/copy/haeyo";
import { firstSentences, newyearGuide, newyearSample } from "@/server/newyear/guide";
import { buildNewyearView } from "@/server/newyear/view";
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

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://newyear.example");
  vi.stubEnv("ENABLED_LOCALES", "ko,en,ja,zh-hant,th,vi");
  vi.stubEnv("GLOBAL_LAUNCH", "on");
  vi.stubEnv("SEO_GEO_AEO_INDEXING", "on");
});
afterEach(() => vi.unstubAllEnvs());

const at = (locale: string, path: string) => (locale === "ko" ? path : `/${locale}${path}`);
const documentOf = (html: string) => new JSDOM(html).window.document as Document;
async function open(path: string): Promise<Document> {
  const { status, html } = await fetchNewyearPageForTest(path);
  expect(status, path).toBe(200);
  return documentOf(html);
}
/** 화면에 글로 보이는 부분이다. */
function textOf(document: Document): string {
  for (const script of document.querySelectorAll("script, style")) script.remove();
  return document.body.textContent ?? "";
}
const strings = (value: unknown): string[] =>
  typeof value === "string" ? [value] : typeof value === "object" && value !== null ? Object.values(value).flatMap(strings) : [];

describe.each(TOJEONG_LOCALES)("토정비결 조견표 쪽(%s)", (locale) => {
  it("스크립트 없이 폼과 표와 글이 모두 있고 검색에 열려 있다", async () => {
    const document = await open(at(locale, "/newyear/tojeong"));
    expect(document.querySelectorAll("h1")).toHaveLength(1);
    expect(document.querySelector("h1")?.textContent).toBe(tojeongCopy(locale).heading);
    expect(document.querySelector('meta[name="robots"]')?.getAttribute("content") ?? "").not.toContain("noindex");
    // 생년월일이 주소에 실리지 않게 날짜 칸에는 name 이 없다.
    const fields = document.querySelectorAll('input[inputmode="numeric"]');
    expect(fields).toHaveLength(3);
    for (const field of fields) expect(field.hasAttribute("name")).toBe(false);
    // 첫째·둘째 자리 표, 달마다 접힌 표 열둘, 열두 달 한 표다.
    const tables = [...document.querySelectorAll("table")];
    expect(tables).toHaveLength(15);
    for (const table of tables) {
      expect(table.querySelector("caption")?.textContent).toBeTruthy();
      expect(table.querySelectorAll("th[scope]").length).toBeGreaterThan(0);
    }
    expect([...document.querySelectorAll("[data-print-area] details")].map((month) => month.hasAttribute("open"))).toEqual(
      Array.from({ length: 12 }, (_, index) => index === 2),
    );
    const text = textOf(document);
    expect(text).not.toMatch(/\{[a-zA-Z]+\}/);
    expect(text).toContain("313");
    for (const key of ["162", "533"]) expect(text).toContain(key);
  });

  it("종이에는 폼 이야기를 빼고 이 쪽의 주소를 적는다", async () => {
    const document = await open(at(locale, "/newyear/tojeong"));
    const area = document.querySelector("[data-print-area]");
    expect(area?.textContent).toContain(`newyear.example${at(locale, "/newyear/tojeong")}`);
    const formLine = [...(area?.querySelectorAll("p") ?? [])].find((line) => line.textContent === tojeongCopy(locale).table.splitForm);
    expect(formLine?.className).toContain("print:hidden");
  });

  it("구조화 데이터는 쪽과 길 안내뿐이다", async () => {
    const document = await open(at(locale, "/newyear/tojeong"));
    const types = [...document.querySelectorAll('script[type="application/ld+json"]')].map((script) => JSON.parse(script.textContent ?? "{}")["@type"]);
    expect(types.filter((type) => !["Organization", "WebSite"].includes(type)).sort()).toEqual(["BreadcrumbList", "WebPage"]);
  });
});

it("한국 밖 언어는 책 이야기가 표보다 먼저 온다", async () => {
  for (const locale of TOJEONG_LOCALES) {
    const { book, table } = tojeongCopy(locale);
    const text = textOf(await open(at(locale, "/newyear/tojeong")));
    expect(text.indexOf(book.title) < text.indexOf(table.title), locale).toBe(locale !== "ko");
  }
});

it("글이 없는 언어의 주소는 없고 그 언어로 온 방문자에게는 영어 화면을 보인다", async () => {
  for (const locale of ["zh-hant", "th", "vi"] as const) {
    expect((await fetchNewyearPageForTest(`/${locale}/newyear/tojeong`)).status, locale).toBe(404);
    expect(koreanEnglishPage("/newyear/tojeong", locale), locale).toBe(true);
  }
});

it("한국어 글은 해요체이고 연결어미 뒤에 쉼표를 찍지 않는다", () => {
  for (const text of [...strings(tojeongCopy("ko")), ...strings(newyearGuide("ko"))]) {
    expect(findFormalEndings(text), text).toEqual([]);
    expect(text).not.toMatch(/(?:하고|이고|하며|이며|으면|지만|어서|아서|니까), /);
  }
});

describe.each(NEWYEAR_LOCALES)("신년 첫 쪽의 예시와 안내(%s)", (locale: NewyearLocale) => {
  it("예시는 지어낸 생일로 셈한 결과 화면의 글과 같다", async () => {
    const sample = await newyearSample(locale);
    const result = buildNewyearView(locale, { mode: "date", calendar: "solar", year: "1992", month: "10", day: "5", leap: false });
    if (!result.ok || result.view.tojeong === null) throw new Error("예시 결과가 없다");
    expect(result.view.tojeong.overview.startsWith(sample.overview)).toBe(true);
    expect(sample.overview).toBe(firstSentences(result.view.tojeong.overview, 2));
    expect(sample.months).toEqual(result.view.tojeong.months.slice(0, 2));
    const text = textOf(await open(at(locale, "/newyear")));
    for (const shown of [sample.note, sample.overview, ...sample.months, ...newyearGuide(locale).faq.items.flatMap(({ q, a }) => [q, a])]) {
      expect(text).toContain(shown);
    }
    expect(text).not.toMatch(/\{[a-zA-Z]+\}/);
  });
});

it("신년 쪽들과 해 소개와 삼재 쪽 사이에 같은 문단이 없다", async () => {
  const page = async (locale: "ko" | "en" | "ja", element: Promise<React.JSX.Element>) =>
    documentOf(
      renderToStaticMarkup(
        <I18nProvider locale={locale} messages={pickClientMessages(getMessages(locale).ui)}>
          {await element}
        </I18nProvider>,
      ),
    );
  // 폼과 오락 안내는 두 쪽이 같은 것을 쓴다.
  const paragraphs = (document: Document, disclaimer: string) =>
    new Set(
      [...document.querySelectorAll("main p, main dd")]
        .filter((line) => line.closest("form, footer") === null)
        .map((line) => (line.textContent ?? "").trim())
        .filter((text) => text.length >= 24 && text !== disclaimer),
    );
  for (const locale of ["ko", "en", "ja"] as const) {
    const pages: [string, Document][] = [];
    for (const path of ["/newyear", "/newyear/tojeong", "/newyear/ddi"]) pages.push([path, await open(at(locale, path))]);
    pages.push(["/year/2027", await page(locale, YearInfoPage({ params: Promise.resolve({ locale, year: "2027" }) }))]);
    if (locale === "ko") pages.push(["/samjae", await page(locale, SamjaePage({ params: Promise.resolve({ locale }) }))]);
    const seen = new Map<string, string>();
    for (const [path, document] of pages) {
      const own = paragraphs(document, newyearCopy(locale).disclaimer);
      expect(own.size, `${locale} ${path}`).toBeGreaterThan(0);
      for (const text of own) {
        expect(seen.get(text), `${locale} ${path}: ${text}`).toBeUndefined();
        seen.set(text, path);
      }
    }
  }
});
