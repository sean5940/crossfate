// @vitest-environment jsdom
/** 네 나라의 조심하는 해(`/careful-year`)다. 스크립트 없이도 읽히는지와 고른 해가 화면 밖으로 새지 않는지 본다. */
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import type { JSX } from "react";
import { renderToStaticMarkup, renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import CarefulYearRoute, { generateMetadata } from "@/app/[locale]/careful-year/page";
import { carefulYearCopy } from "@/content/careful-year";
import { CAREFUL_YEAR_LOCALES, type CarefulYearLocale } from "@/i18n/careful-year-locales";
import { I18nProvider } from "@/i18n/client";
import { koreanEnglishPage, koreanOnlyPage } from "@/i18n/korean-only";
import { getMessages, pickClientMessages } from "@/i18n/messages";
import { finderCopy } from "@/lib/careful-year/answer";
import { hasLocaleRoute, languageAlternateHref } from "@/lib/i18n/language-links";
import { carefulYearView } from "@/server/careful-year/view";
import { DDI_SLUGS } from "@/server/newyear/constants";
import { newyearDdiPagePath } from "@/server/newyear/paths";

import { CarefulYearFinder } from "../CarefulYearFinder";
import { CarefulYearPage } from "../CarefulYearPage";

vi.mock("server-only", () => ({}));
vi.mock("next/font/local", () => ({ default: () => ({ className: "", variable: "", style: {} }) }));
vi.mock("next/server", async (original) => ({ ...(await original<typeof import("next/server")>()), connection: async () => undefined }));
vi.mock("next/navigation", async (original) => ({
  ...(await original<typeof import("next/navigation")>()),
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), prefetch: vi.fn() }),
  usePathname: () => "/",
}));

vi.setConfig({ testTimeout: 60_000 });

const NOW = new Date("2026-12-29T03:00:00Z");

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(NOW);
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://careful.example");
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
const wrap = (locale: CarefulYearLocale, element: JSX.Element) => (
  <I18nProvider locale={locale} messages={pickClientMessages(getMessages(locale).ui)}>
    {element}
  </I18nProvider>
);
const pageOf = (locale: CarefulYearLocale, now = NOW) => renderToStaticMarkup(wrap(locale, <CarefulYearPage locale={locale} now={now} />));
const EMPTY = /\{\w+\}|undefined|NaN/;
/** 줄 바꿈 자리를 나누는 조각과 HTML 부호를 걷은 글이다. */
const words = (html: string) =>
  html
    .replace(/<[^>]+>/g, "")
    .replaceAll("&#x27;", "'")
    .replaceAll("&quot;", '"')
    .replaceAll("&amp;", "&");

describe.each(CAREFUL_YEAR_LOCALES)("%s 쪽", (locale) => {
  it("서버가 그린 글에 네 나라의 답과 띠의 표와 출처가 다 있다", () => {
    const html = pageOf(locale);
    const text = words(html);
    const { copy, view } = { copy: carefulYearCopy(locale), view: carefulYearView(locale, NOW) };
    expect(html.match(/<h1/g)).toHaveLength(1);
    expect(text).toContain(view.say(copy.title));
    for (const { answer } of Object.values(copy.pieces)) expect(text).toContain(view.say(answer));
    for (const { q, a } of view.faq) expect([text.includes(q), text.includes(a)], q).toEqual([true, true]);
    for (const { url } of copy.sources.items) expect(html).toContain(`href="${url.replaceAll("&", "&amp;")}"`);
    expect(text).not.toMatch(EMPTY);
  });

  it("대만의 명단이 갈리거나 같은 다른 해에도 빈자리가 없다", () => {
    for (const year of [2028, 2029, 2030, 2031]) {
      const text = words(pageOf(locale, new Date(`${year - 1}-12-29T03:00:00Z`)));
      expect(text.match(EMPTY)?.[0], String(year)).toBeUndefined();
      expect(text, String(year)).toContain(String(carefulYearView(locale, new Date(`${year - 1}-12-29T03:00:00Z`)).say("{year}")));
    }
  });

  it("띠별 운세로 가는 길에는 그 쪽이 다루는 해를 적는다", () => {
    // 2027년 12월에 이 쪽은 2028년을 보이지만 띠별 운세는 아직 2027년이다.
    const { container } = render(wrap(locale, <CarefulYearPage locale={locale} now={new Date("2027-12-29T03:00:00Z")} />));
    const said = container.querySelector('[data-ux-key="ux.careful_year.01.to_home"]')?.textContent;
    if (locale === "ko") expect(said).toBe("삼재띠 열두 해 표 보기");
    else expect(said).toContain(locale === "th" ? "2570" : "2027");
  });

  it("표의 옅은 글자를 읽는 글로도 남긴다", () => {
    const { container } = render(wrap(locale, <CarefulYearPage locale={locale} now={NOW} />));
    const { part } = carefulYearCopy(locale).table;
    // 2027년에는 대만의 쥐띠와 용띠, 태국의 쥐띠다. 나머지는 줄표에 붙인 「아님」 이다.
    const said = [...container.querySelectorAll("td .sr-only")].map(({ textContent }) => textContent ?? "");
    expect(said.filter((text) => text.startsWith(" ("))).toEqual([` (${part})`, ` (${part})`, ` (${part})`]);
  });

  it("아이디가 겹치지 않고 표마다 이름이 있다", () => {
    const html = pageOf(locale);
    const ids = [...html.matchAll(/ id="([^"]+)"/g)].map(([, id]) => id);
    expect(ids.filter((id, at) => ids.indexOf(id) !== at)).toEqual([]);
    const { container } = render(wrap(locale, <CarefulYearPage locale={locale} now={NOW} />));
    for (const table of container.querySelectorAll("table")) {
      const name = table.getAttribute("aria-labelledby") ?? table.closest("section")?.getAttribute("aria-labelledby");
      expect(container.querySelector(`#${name}`)?.textContent, table.outerHTML.slice(0, 80)).toBeTruthy();
    }
  });

  it("머리말의 제목과 설명이 그 언어의 글이고 구조화 데이터가 있다", async () => {
    const metadata = await generateMetadata(props(locale));
    const copy = carefulYearCopy(locale);
    const { say } = carefulYearView(locale, NOW);
    expect(String(metadata.title)).toContain(say(copy.seo.title));
    expect(metadata.description).toBe(say(copy.seo.description));
    const html = renderToStaticMarkup(wrap(locale, await CarefulYearRoute(props(locale))));
    expect(html).toContain("BreadcrumbList");
  });
});

it("일본어 큰 제목은 연호가 갈리지 않게 붙들고 번체의 물음은 쉼표에서만 줄을 바꾼다", () => {
  expect(pageOf("ja")).toContain('<span class="inline-block">2027\u5e74\uff08\u4ee4\u548c9\u5e74\uff09</span>');
  expect(pageOf("zh-hant")).toContain('<span class="inline-block">\u70ba\u4ec0\u9ebc\u6709\u7684\u540d\u55ae\u5217\u9f20\uff0c</span>');
});

it("글이 없는 언어는 404 이고 그 언어의 방문자에게는 영어 화면을 보인다", async () => {
  await expect(CarefulYearRoute(props("vi"))).rejects.toThrow();
  expect(koreanOnlyPage("/careful-year", "vi")).toBe(false);
  expect(koreanEnglishPage("/careful-year", "vi")).toBe(true);
  for (const locale of CAREFUL_YEAR_LOCALES) {
    expect(hasLocaleRoute(locale, "/careful-year"), locale).toBe(true);
    if (locale !== "ko") expect(languageAlternateHref("/careful-year", "ko", locale), locale).toBe(`/${locale}/careful-year`);
  }
  expect(hasLocaleRoute("vi", "/careful-year")).toBe(false);
});

describe("태어난 해 고르기", () => {
  function open(locale: CarefulYearLocale) {
    const { eves } = carefulYearView(locale, NOW);
    const signHrefs = DDI_SLUGS.map((slug) => newyearDdiPagePath(locale, slug));
    render(wrap(locale, <CarefulYearFinder locale={locale} year={2027} copy={finderCopy(carefulYearCopy(locale))} eves={eves} signHrefs={signHrefs} />));
    const summary = screen.getByRole("status");
    return { select: screen.getByRole("combobox"), summary, answer: summary.parentElement! };
  }

  it("고르기 전에는 답이 비어 있고 고르면 네 나라의 답과 열두 해가 나온다", () => {
    const { select, summary, answer } = open("ko");
    expect(answer.textContent).toBe("");
    fireEvent.change(select, { target: { value: "1991" } });
    // 고를 때마다 읽어 주는 자리에는 요약만 있다.
    expect(summary.textContent).toBe("1991년생 양띠2027년을 조심하는 해로 꼽는 나라남자 세 곳여자 네 곳 모두");
    expect(within(summary).queryByRole("table")).toBeNull();
    expect(within(answer).getAllByRole("listitem").length).toBeGreaterThanOrEqual(5);
    const strip = within(answer).getByRole("table", { name: "앞으로 열두 해" });
    expect(within(strip).getAllByRole("columnheader")).toHaveLength(12);
    expect(within(strip).getAllByRole("row")).toHaveLength(7);
    const link = within(answer).getByRole("link");
    expect([link.textContent, link.getAttribute("href")]).toEqual(["양띠의 2027년 운세 보기", "/newyear/ddi/goat"]);
  });

  it("화면 코드가 붙기 전에 고른 해를 버리지 않는다", () => {
    const { eves } = carefulYearView("ko", NOW);
    const element = wrap("ko", <CarefulYearFinder locale="ko" year={2027} copy={finderCopy(carefulYearCopy("ko"))} eves={eves} signHrefs={DDI_SLUGS.map((slug) => newyearDdiPagePath("ko", slug))} />);
    const container = document.createElement("div");
    document.body.append(container);
    container.innerHTML = renderToString(element);
    container.querySelector("select")!.value = "1991";
    render(element, { container, hydrate: true });
    expect(screen.getByRole("status").textContent).toContain("1991년생 양띠");
    container.remove();
  });

  it("설 전 표시는 띠를 앞 해로 바꾸고 다른 해를 고르면 풀린다", () => {
    const { select, answer } = open("ko");
    fireEvent.change(select, { target: { value: "1991" } });
    const early = screen.getByRole("checkbox", { name: "1월 1일부터 2월 14일 사이에 태어났어요" });
    fireEvent.click(early);
    expect(answer.textContent).toContain("말띠로 셌어요");
    expect(within(answer).getByRole("link").getAttribute("href")).toBe("/newyear/ddi/horse");
    fireEvent.change(select, { target: { value: "1990" } });
    expect((screen.getByRole("checkbox") as HTMLInputElement).checked).toBe(false);
  });

  it("고른 해를 주소에 싣지 않는다", () => {
    const before = window.location.href;
    const { select } = open("ja");
    fireEvent.change(select, { target: { value: "1985" } });
    expect(window.location.href).toBe(before);
    expect(select.getAttribute("name")).toBeNull();
  });
});
