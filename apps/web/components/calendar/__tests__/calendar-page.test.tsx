// @vitest-environment jsdom
/** 2027년 한국 달력 쪽(`/calendar/2027`)과 그리로 가는 길이다. */
import { cleanup, render, within } from "@testing-library/react";
import type { JSX } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import CalendarPage, { generateMetadata } from "@/app/[locale]/calendar/2027/page";
import SonnalPage from "@/app/[locale]/taekil/sonnal/page";
import YearInfoPage from "@/app/[locale]/year/[year]/page";
import { frameCopy } from "@/components/ui/frame-copy";
import { CALENDAR_2027, calendarCopy } from "@/content/calendar";
import type { AppLocale } from "@/i18n/config";
import { I18nProvider } from "@/i18n/client";
import { getMessages, pickClientMessages } from "@/i18n/messages";
import { calendarRedirects } from "@/lib/calendar/redirects";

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

const OPEN = ["ko", "en", "ja"] as const;

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-12-25T03:00:00Z"));
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://calendar.example");
  vi.stubEnv("ENABLED_LOCALES", OPEN.join());
  vi.stubEnv("GLOBAL_LAUNCH", "on");
  vi.stubEnv("SEO_GEO_AEO_INDEXING", "on");
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

const props = (locale: AppLocale) => ({ params: Promise.resolve({ locale }) });
const wrap = (locale: AppLocale, element: JSX.Element) => (
  <I18nProvider locale={locale} messages={pickClientMessages(getMessages(locale).ui)}>
    {element}
  </I18nProvider>
);
const prefix = (locale: AppLocale) => (locale === "ko" ? "" : `/${locale}`);

describe.each(OPEN)("%s", (locale) => {
  const copy = calendarCopy(locale);
  const page = async () => render(wrap(locale, await CalendarPage(props(locale)))).container;

  it("인쇄 단추 둘과 휴대폰 단추가 이 언어의 파일을 연다", async () => {
    const links = [...(await page()).querySelectorAll("a")].map((link) => link.getAttribute("href"));
    expect(links).toContain(`/calendar/2027/2027-calendar-${locale}.pdf`);
    expect(links).toContain(`/calendar/2027/2027-calendar-monthly-${locale}.pdf`);
    for (const feed of ["holidays", "lunar", "sonnal"]) {
      expect(links).toContain(`/calendar/2027/${feed}-${locale}.ics`);
      expect(links).toContain(`webcal://crossfate.app/calendar/2027/${feed}-${locale}.ics`);
    }
  });

  it("맨 위에는 2027년이 되기 전이라 1월이 보이고 아래에 열두 달이 있다", async () => {
    const container = await page();
    expect(container.querySelectorAll("table caption")).toHaveLength(13);
    for (let month = 1; month <= 12; month += 1) expect(container.querySelector(`#m${month} table`), `${month}월`).not.toBeNull();
    expect(container.querySelector("table caption")?.textContent).toMatch(/January|1월|1月/);
  });

  it("맨 위 달 아래에도 그달 이름을 다 적는다", async () => {
    const first = (await page()).querySelector("table")?.nextElementSibling;
    expect(first?.tagName).toBe("UL");
    expect([...(first?.querySelectorAll("li") ?? [])].map((item) => item.textContent)).toEqual([
      `1${copy.holidayNames.new_year.name}`,
      `5${copy.termNames.sohan.name}`,
      `20${copy.termNames.daehan.name}`,
    ]);
  });

  it("음력 명절과 절기는 겹친 날을 한 번만 세어 33일이고 빠진 명절이 어디 있는지 적는다", async () => {
    const text = (await page()).querySelector("#phone")?.textContent;
    expect(text).toContain(copy.phone.sets.lunar.about.replace("{count}", "33"));
  });

  it("휴대폰 달력 링크 아홉 개의 이름이 모두 다르다", async () => {
    const names = [...(await page()).querySelectorAll("#phone a")].map((link) => link.textContent);
    expect(names).toHaveLength(9);
    expect(new Set(names).size).toBe(9);
  });

  it("공휴일 칸마다 색 말고 이름이 보인다", async () => {
    const cells = [...(await page()).querySelectorAll('[id^="m"] td[data-holiday]')];
    expect(cells).toHaveLength(CALENDAR_2027.holidays.length);
    for (const cell of cells) {
      const key = cell.getAttribute("data-holiday") as keyof typeof copy.holidayNames;
      expect(cell.textContent, key).toContain(copy.holidayNames[key].short);
      expect(cell.querySelector(".sr-only")?.textContent, key).toContain(copy.holidayNames[key].name);
    }
  });

  it("공휴일 표에 스물네 날, 절기에 스물네 줄이 있다", async () => {
    const container = await page();
    const table = container.querySelector<HTMLElement>('[data-ux-key="ux.calendar.01.holidays"]');
    if (table === null) throw new Error("공휴일 표가 없다");
    expect(within(table).getAllByRole("rowheader")).toHaveLength(24);
    expect(container.querySelectorAll('[data-ux-key="ux.calendar.01.terms"] li')).toHaveLength(24);
  });

  it("다른 나라 음력과 다른 점은 한국 밖 언어에만 적는다", async () => {
    const html = renderToStaticMarkup(wrap(locale, await CalendarPage(props(locale))));
    if (locale === "ko") expect(copy.lunarNote).toBe("");
    else expect(html).toContain(copy.lunarNote);
    expect(html).toContain('"@type":"WebPage"');
    expect(html).toContain('"@type":"BreadcrumbList"');
    expect(html).toContain(`"position":1,"name":"${frameCopy(locale).brand}"`);
    expect(html).not.toMatch(/"@type":"(Event|FAQPage)"/);
  });

  it("검색에 열고 켜진 세 언어를 서로 잇는다", async () => {
    const { alternates, robots } = await generateMetadata(props(locale));
    expect(alternates?.canonical).toBe(`https://calendar.example${prefix(locale)}/calendar/2027`);
    expect(Object.keys(alternates?.languages ?? {}).sort()).toEqual(["en", "ja", "ko", "x-default"]);
    expect(JSON.stringify(robots ?? "")).not.toContain("noindex");
  });

  it("손 없는 날 쪽과 2027년 쪽에서 달력으로 간다", async () => {
    const sonnal = renderToStaticMarkup(wrap(locale, await SonnalPage(props(locale))));
    expect(sonnal).toContain(`href="${prefix(locale)}/calendar/2027"`);
    expect(sonnal).toContain(`/calendar/2027/sonnal-${locale}.ics`);
    expect(sonnal).toContain(copy.phone.sonnalRange);
    const year = renderToStaticMarkup(wrap(locale, await YearInfoPage({ params: Promise.resolve({ locale, year: "2027" }) })));
    expect(year).toContain(`href="${prefix(locale)}/calendar/2027"`);
  });
});

it("해를 적지 않은 주소는 켜진 언어마다 2027년 달력으로 잠시 넘긴다", () => {
  expect(calendarRedirects({ ENABLED_LOCALES: "ko,en", GLOBAL_LAUNCH: "on" })).toEqual([
    { source: "/calendar", destination: "/calendar/2027", permanent: false },
    { source: "/en/calendar", destination: "/en/calendar/2027", permanent: false },
  ]);
});
