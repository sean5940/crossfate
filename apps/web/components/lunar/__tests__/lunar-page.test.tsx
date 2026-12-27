// @vitest-environment jsdom
// 음력 쪽의 화면이다. 이름과 날짜가 요청, 주소, 분석 이벤트에 실리지 않는지도 여기서 본다. 개인정보처리방침의 「서버로 보내지 않는다」 가 기대는 시험이다.
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { lunarCopy } from "@/content/lunar";
import { I18nProvider } from "@/i18n/client";
import { LUNAR_LOCALES, type LunarLocale } from "@/i18n/lunar-locales";
import { getMessages, pickClientMessages } from "@/i18n/messages";
import { FAMILY_KEY } from "@/lib/lunar/family";
import { lunarJsonLd, lunarMetadata } from "@/server/seo/lunar-head";

import { LunarPage } from "../LunarPage";

vi.mock("server-only", () => ({}));
vi.mock("next/font/local", () => ({ default: () => ({ className: "", variable: "", style: {} }) }));
vi.mock("next/navigation", async (original) => ({
  ...(await original<typeof import("next/navigation")>()),
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => "/lunar",
}));

vi.setConfig({ testTimeout: 60_000 });

const NOW = new Date("2026-12-25T03:00:00Z");
/** 화면 어디에도 없는 말이라 새어 나가면 바로 보인다. */
const NAME = "비밀이모";
const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)";

const files: Blob[] = [];
const sent = vi.fn();

const page = (locale: LunarLocale = "ko") => (
  <I18nProvider locale={locale} messages={pickClientMessages(getMessages(locale).ui)}>
    <LunarPage locale={locale} now={NOW} />
  </I18nProvider>
);
const byKey = (name: string): HTMLElement => {
  const found = document.querySelector<HTMLElement>(`[data-ux-key="ux.lunar.01.${name}"]`);
  if (found === null) throw new Error(`${name} 이 화면에 없다`);
  return found;
};
const missing = (name: string): boolean => document.querySelector(`[data-ux-key="ux.lunar.01.${name}"]`) === null;
const type = (name: string, value: string) => fireEvent.change(byKey(name), { target: { value } });

function addOne(name: string, month: string, day: string) {
  if (missing("name_field")) fireEvent.click(byKey(missing("open_form") ? "open_form_again" : "open_form"));
  type("name_field", name);
  type("home_month", month);
  type("home_day", day);
  fireEvent.click(byKey("add"));
}

beforeEach(() => {
  files.length = 0;
  sent.mockReset();
  localStorage.clear();
  sessionStorage.clear();
  window.history.replaceState(null, "", "/lunar");
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://crossfate.app");
  vi.stubEnv("ENABLED_LOCALES", "ko,en,ja,zh-hant,th");
  vi.stubEnv("GLOBAL_LAUNCH", "on");
  vi.stubEnv("SEO_GEO_AEO_INDEXING", "on");
  URL.createObjectURL = (blob) => {
    files.push(blob as Blob);
    return "blob:lunar";
  };
  URL.revokeObjectURL = () => undefined;
  // jsdom 은 내려받는 링크를 따라가지 못한다.
  vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => undefined);
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("이름과 날짜는 브라우저를 떠나지 않는다", () => {
  /** 바깥으로 나가는 길을 모두 엿듣는다. */
  function listen() {
    const heard = (way: string) => (...args: unknown[]) => void sent(way, JSON.stringify(args));
    const push = heard("dataLayer");
    vi.stubGlobal("fetch", async (...args: unknown[]) => {
      heard("fetch")(...args);
      return new Response("{}");
    });
    vi.stubGlobal("gtag", heard("gtag"));
    vi.stubGlobal("dataLayer", { push });
    vi.stubGlobal("navigator", { userAgent: window.navigator.userAgent, maxTouchPoints: 0, sendBeacon: heard("beacon"), clipboard: { writeText: async () => undefined } });
    vi.spyOn(XMLHttpRequest.prototype, "open").mockImplementation(heard("xhr") as never);
    vi.spyOn(XMLHttpRequest.prototype, "send").mockImplementation(heard("xhr") as never);
    vi.spyOn(window.history, "pushState").mockImplementation(heard("pushState"));
    vi.spyOn(window.history, "replaceState").mockImplementation(heard("replaceState"));
    for (const way of ["log", "info", "warn", "error"] as const) vi.spyOn(console, way).mockImplementation(heard(way));
  }

  it("변환, 더하기, 파일, 복사, 남겨 두기, 빼기, 모두 지우기까지 해도 요청·주소·분석·로그가 하나도 없다", async () => {
    render(page());
    listen();
    type("year_field", "1957");
    type("month_field", "8");
    type("day_field", "15");
    addOne(NAME, "12", "3");
    addOne("민아", "6", "10");
    fireEvent.click(byKey("phone_file"));
    fireEvent.click(byKey("year.copy"));
    await screen.findByText(lunarCopy("ko").tool.send.words.copied);
    fireEvent.click(byKey("keep"));
    expect(document.body.textContent).toContain(NAME);
    expect(await files[0]?.text()).toContain(NAME);
    // 나가는 주소에도 넣은 값이 없다.
    for (const link of document.querySelectorAll("a[href]")) expect(decodeURIComponent(link.getAttribute("href") ?? "")).not.toMatch(/비밀이모|1957|\?/);
    for (const keyed of document.querySelectorAll("[data-ux-key]")) expect(keyed.getAttribute("data-ux-key")).not.toMatch(/비밀이모|민아|1957/);
    fireEvent.click(byKey("remove"));
    fireEvent.click(byKey("clear"));
    expect(sent.mock.calls).toEqual([]);
    // 엿듣는 길이 살아 있는지 확인한다.
    await fetch("/check");
    expect(sent).toHaveBeenCalledTimes(1);
    expect(window.location.href).toMatch(/\/lunar$/);
    expect(document.cookie).not.toContain(NAME);
  });

  it("칸에 name 이 없어 폼이 그대로 제출돼도 값이 주소에 실리지 않는다", () => {
    render(page());
    fireEvent.click(byKey("open_form"));
    for (const field of ["year_field", "month_field", "day_field", "name_field", "home_month", "home_day"]) expect(byKey(field).hasAttribute("name"), field).toBe(false);
  });
});

describe("명단", () => {
  it("켜기 전에는 localStorage 에 쓰지 않고 모두 지우면 두 저장소가 빈다", () => {
    render(page());
    addOne(NAME, "12", "3");
    expect(localStorage.length).toBe(0);
    expect(sessionStorage.getItem(FAMILY_KEY)).toContain(NAME);
    fireEvent.click(byKey("keep"));
    expect(localStorage.getItem(FAMILY_KEY)).toContain(NAME);
    fireEvent.click(byKey("clear"));
    expect([localStorage.length, sessionStorage.length]).toEqual([0, 0]);
    expect(document.body.textContent).not.toContain(NAME);
  });

  it("위에서 고른 날짜를 폼이 받고 더하면 칸을 비운다", () => {
    render(page());
    type("month_field", "8");
    type("day_field", "15");
    fireEvent.click(byKey("open_form"));
    expect([(byKey("home_month") as HTMLInputElement).value, (byKey("home_day") as HTMLInputElement).value]).toEqual(["8", "15"]);
    addOne(NAME, "8", "15");
    expect((byKey("name_field") as HTMLInputElement).value).toBe("");
    expect(within(byKey("home_list")).getAllByRole("listitem")).toHaveLength(1);
  });

  it("열두 줄이 차면 폼을 거두고 한 사람 몫의 단추가 하나만 있다", () => {
    render(page());
    for (let i = 1; i <= 12; i += 1) addOne(`사람${i}`, String(i), "3");
    expect(missing("add")).toBe(true);
    expect(screen.getByText(lunarCopy("ko").tool.family.full)).toBeTruthy();
    expect(document.querySelectorAll('[data-ux-key="ux.lunar.01.phone_file"]')).toHaveLength(1);
  });
});

describe("앱 안 브라우저", () => {
  it.each([`${IPHONE} KAKAOTALK 25.1.0`, `${IPHONE} NAVER(inapp; search; 1000; 12.0.0)`])("%s: 파일 단추 대신 명단 위에 안내를 둔다", (agent) => {
    vi.spyOn(window.navigator, "userAgent", "get").mockReturnValue(agent);
    render(page());
    expect(missing("phone_file")).toBe(true);
    const family = document.getElementById("lunar-family");
    expect(byKey("in_app").compareDocumentPosition(family!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    addOne(NAME, "12", "3");
    expect(missing("phone_file")).toBe(true);
    expect(missing("print")).toBe(true);
  });
});

describe.each(LUNAR_LOCALES)("%s 쪽", (locale) => {
  it("스크립트가 없어도 오늘의 음력, 추석 10년치, 이번 달 달력, 묻고 답하기가 있다", () => {
    const html = renderToStaticMarkup(page(locale));
    const copy = lunarCopy(locale);
    expect(html).toContain(copy.heading);
    expect(html).toContain(copy.tool.ten.chuseok);
    expect(html.match(/<h1/g)).toHaveLength(1);
    expect(html).toContain('id="lunar-month"');
    expect(html.replace(/<[^>]*>/g, "")).not.toMatch(/\{\w+\}/);
  });

  it("머리말의 제목과 대표 주소가 있고 구조화 자료는 두 가지다", () => {
    const head = lunarMetadata(locale);
    expect(head.robots).toBeUndefined();
    expect(String(head.alternates?.canonical)).toBe(`https://crossfate.app${locale === "ko" ? "" : `/${locale}`}/lunar`);
    expect(lunarJsonLd(locale).map((block) => (JSON.parse(block) as Record<string, unknown>)["@type"])).toEqual(["WebPage", "BreadcrumbList"]);
  });
});
