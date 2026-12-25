// @vitest-environment jsdom
// 정월대보름 쪽의 화면이다. 고른 지역이 요청, 주소, 저장소, 쿠키, 분석 이벤트에 실리지 않는지도 여기서 본다.
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { JSX } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { CalendarSheet } from "@/components/calendar/CalendarSheet";
import { JeolgiPage } from "@/components/jeolgi/JeolgiPage";
import { jeolgiKey } from "@/components/jeolgi/parts";
import { PLACE_GROUPS } from "@/content/daeboreum";
import { I18nProvider } from "@/i18n/client";
import type { AppLocale } from "@/i18n/config";
import { koreanOnlyPage } from "@/i18n/korean-only";
import { getMessages, pickClientMessages } from "@/i18n/messages";
import { findFormalEndings } from "@/lib/copy/haeyo";
import { shortTime } from "@/lib/daeboreum/time";
import { parseConventionsWords } from "@/server/guides/guide-copy";
import { daeboreumJsonLd, daeboreumMetadata } from "@/server/seo/daeboreum-head";

import { DaeboreumPage } from "../DaeboreumPage";

vi.mock("server-only", () => ({}));
vi.mock("next/font/local", () => ({ default: () => ({ className: "", variable: "", style: {} }) }));
vi.mock("next/navigation", async (original) => ({
  ...(await original<typeof import("next/navigation")>()),
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => "/daeboreum",
}));

vi.setConfig({ testTimeout: 60_000 });

const at = (kst: string): Date => new Date(`${kst}+09:00`);
const NOW = at("2026-12-25T12:00:00");
const MOMENTS = [NOW, at("2027-02-21T05:00:00"), at("2027-02-21T20:00:00"), at("2027-02-22T00:00:00"), at("2028-01-15T00:00:00")];

const wrap = (element: JSX.Element, locale: AppLocale = "ko") => (
  <I18nProvider locale={locale} messages={pickClientMessages(getMessages(locale).ui)}>
    {element}
  </I18nProvider>
);
const page = (now = NOW) => wrap(<DaeboreumPage locale="ko" now={now} />);
const documentOf = (element: JSX.Element): Document => new DOMParser().parseFromString(renderToStaticMarkup(element), "text/html");
const documentAt = (now = NOW): Document => documentOf(page(now));
const keyed = (root: ParentNode, name: string): HTMLElement | null => root.querySelector<HTMLElement>(`[data-ux-key="ux.daeboreum.01.${name}"]`);
const byKey = (name: string): HTMLElement => {
  const found = keyed(document, name);
  if (found === null) throw new Error(`${name} 이 화면에 없다`);
  return found;
};
const choose = (id: number) => fireEvent.change(byKey("region"), { target: { value: String(id) } });

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  window.history.replaceState(null, "", "/daeboreum");
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://crossfate.app");
  vi.stubEnv("ENABLED_LOCALES", "ko,en,ja");
  vi.stubEnv("GLOBAL_LAUNCH", "on");
  vi.stubEnv("SEO_GEO_AEO_INDEXING", "on");
  vi.stubEnv("KAKAO_JS_KEY", "");
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("스크립트가 없어도", () => {
  it("첫 화면의 답과 167곳의 이름과 네 시각이 모두 있다", () => {
    const doc = documentAt();
    expect([...doc.querySelectorAll("h1")].map((h1) => h1.textContent)).toEqual(["2027년 정월대보름은 2월 21일 일요일이에요"]);
    expect(keyed(doc, "answer")?.textContent).toBe("서울 2월 21일 저녁6시 45분");
    expect(keyed(doc, "hero")?.textContent).toContain("동쪽 하늘에서 떠요.");
    const rows = new Set([...doc.querySelectorAll("main tbody tr")].map((row) => [...row.children].map((cell) => cell.textContent).join(" ")));
    for (const { name, places } of PLACE_GROUPS) {
      for (const { name: place, moonrise, sunset, moonset, sunrise } of places) {
        expect(rows, `${name} ${place}`).toContain([place, ...[moonrise, sunset, moonset, sunrise].map(shortTime)].join(" "));
      }
    }
  });

  it("id 가 겹치지 않고 제목을 가리키는 id 가 모두 있다", () => {
    const doc = documentAt();
    const ids = [...doc.querySelectorAll("[id]")].map(({ id }) => id);
    expect(ids.filter((id, index) => ids.indexOf(id) !== index)).toEqual([]);
    for (const node of doc.querySelectorAll("main [aria-labelledby]")) expect(doc.getElementById(node.getAttribute("aria-labelledby") ?? "")).not.toBeNull();
  });
});

describe("때", () => {
  it("전날까지는 날짜를, 그날은 「오늘 저녁 달」 을 적고 새벽에만 서쪽 달을 알린다", () => {
    expect(keyed(documentAt(at("2027-02-20T23:59:59")), "answer")?.textContent).toContain("2월 21일 저녁");
    const dawn = documentAt(at("2027-02-21T05:00:00"));
    expect(keyed(dawn, "answer")?.textContent).toBe("서울 오늘 저녁 달6시 45분");
    expect(keyed(dawn, "hero")?.textContent).toContain("지금은 서쪽 하늘에 둥근 달이 떠 있어요.");
    const evening = documentAt(at("2027-02-21T20:00:00"));
    expect(keyed(evening, "answer")?.textContent).toBe("서울 오늘 저녁 달6시 45분");
    expect(keyed(evening, "hero")?.textContent).not.toContain("서쪽 하늘");
  });

  it("다음 날부터 2028년 날짜를 답하고 2027년 표는 남기며 보내는 단추와 종 링크는 거둔다", () => {
    const doc = documentAt(at("2027-02-22T00:00:00"));
    expect(doc.querySelector("h1")?.textContent).toBe("2027년 정월대보름은 2월 21일 일요일이었어요");
    expect(keyed(doc, "hero")?.textContent).toContain("올해 정월대보름은 지났어요2028년 2월 10일 목요일");
    expect(doc.body.textContent).toContain("2027년 2월 21일 값이에요.");
    expect(keyed(doc, "times")?.querySelectorAll("tbody tr")).toHaveLength(18);
    for (const name of ["region", "send", "to_bell"]) expect(keyed(doc, name), name).toBeNull();
    for (const name of ["region", "send", "to_bell"]) expect(keyed(documentAt(at("2027-02-21T23:59:59")), name), name).not.toBeNull();
    expect(keyed(documentAt(at("2028-01-15T00:00:00")), "hero")?.textContent).toContain("2027년 정월대보름은 지났어요");
  });
});

describe("글", () => {
  it("언제 열어도 빈 자리, 금지어, 합쇼체, 연결어미 뒤 쉼표가 없다", () => {
    const { banned, aiTone } = parseConventionsWords(readFileSync(join(import.meta.dirname, "../../../../../docs/conventions.md"), "utf8"));
    const problems = new Set<string>();
    for (const now of MOMENTS) {
      for (const node of documentAt(now).querySelectorAll("main h1, main h2, main h3, main p, main dt, main dd, main a, main label, main button, main th, main td, main summary, main figcaption")) {
        const text = node.textContent?.trim() ?? "";
        if (/[{}*]|undefined|null|NaN/.test(text)) problems.add(`빈 자리: ${text}`);
        if (/(다가|는데|지만|면서|어서|아서|니까|[가-힣]고), /.test(text)) problems.add(`쉼표: ${text}`);
        if (findFormalEndings(text).length > 0) problems.add(`합쇼체: ${text}`);
        for (const word of [...banned, ...aiTone]) if (text.includes(word)) problems.add(`금지어 ${word}: ${text}`);
        if (/액막이|부스럼|효험|안 타요|건강/.test(text)) problems.add(`쓰지 않기로 한 말: ${text}`);
      }
    }
    expect([...problems]).toEqual([]);
  });
});

describe("검색", () => {
  it("대표 주소가 있고 구조화 자료는 두 가지다. 묻고 답하기는 싣지 않는다", () => {
    const head = daeboreumMetadata("ko");
    expect(head.robots).toBeUndefined();
    expect(String(head.alternates?.canonical)).toBe("https://crossfate.app/daeboreum");
    expect(head.title).toContain("2027년 정월대보름 2월 21일, 지역별 달 뜨는 시간");
    expect(daeboreumJsonLd("ko").map((block) => (JSON.parse(block) as Record<string, unknown>)["@type"])).toEqual(["WebPage", "BreadcrumbList"]);
  });

  it("다른 언어로 온 방문자를 없는 주소로 보내지 않는다", () => {
    for (const locale of ["en", "ja", "zh-hant", "th", "vi"] as const) expect(koreanOnlyPage("/daeboreum", locale), locale).toBe(true);
  });

  it("절기 쪽과 서로 잇는다", () => {
    const link = (element: JSX.Element, name: string) => documentOf(wrap(element)).querySelector(`[data-ux-key="${name}"]`);
    expect(link(<DaeboreumPage locale="ko" now={NOW} />, "ux.daeboreum.01.to_jeolgi")?.getAttribute("href")).toBe("/jeolgi");
    const back = link(<JeolgiPage locale="ko" now={NOW} />, jeolgiKey("to_daeboreum"));
    expect([back?.textContent, back?.getAttribute("href")]).toEqual(["정월대보름 달 뜨는 시각", "/daeboreum"]);
  });

  it("한국어 달력의 2월 정월대보름 이름에서만 이 쪽으로 온다", () => {
    const links = (locale: AppLocale) => [...documentOf(wrap(<CalendarSheet locale={locale} now={NOW} />, locale)).querySelectorAll('[data-ux-key="ux.calendar.01.to_daeboreum"]')].map((link) => [link.textContent, link.getAttribute("href")]);
    expect(links("ko")).toEqual([["정월대보름", "/daeboreum"]]);
    expect(links("en")).toEqual([]);
  });
});

describe("지역 고르기", () => {
  it("고르면 시각이 바뀌고 화면 읽기 기능이 읽는 자리에 있다", () => {
    render(page());
    expect(byKey("answer").getAttribute("role")).toBe("status");
    choose(162);
    expect(byKey("answer").textContent).toBe("부산 2월 21일 저녁6시 38분");
    choose(146);
    expect(byKey("answer").textContent).toContain("경남 고성");
  });

  it("받은 링크의 지역을 보이고 꼴이 어긋난 번호는 서울로 둔다", () => {
    window.history.replaceState(null, "", "/daeboreum#c167");
    render(page());
    expect(byKey("answer").textContent).toContain("6시 50분");
    expect((byKey("region") as HTMLSelectElement).value).toBe("167");
    choose(1);
    expect(byKey("answer").textContent).toContain("6시 45분");
    act(() => {
      window.history.replaceState(null, "", "/daeboreum#c135");
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    });
    expect(byKey("answer").textContent).toContain("6시 29분");
    act(() => {
      window.history.replaceState(null, "", "/daeboreum#c168");
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    });
    expect(byKey("answer").textContent).toContain("6시 45분");
  });
});

describe("고른 지역은 브라우저를 떠나지 않는다", () => {
  it("고르기만 하면 요청·주소·저장소·쿠키·분석이 하나도 없고 보내는 글과 링크에만 든다", async () => {
    const sent = vi.fn();
    const copied = vi.fn();
    render(page());
    const heard = (way: string) => (...args: unknown[]) => void sent(way, JSON.stringify(args));
    vi.stubGlobal("fetch", async (...args: unknown[]) => {
      heard("fetch")(...args);
      return new Response("{}");
    });
    vi.stubGlobal("gtag", heard("gtag"));
    vi.stubGlobal("dataLayer", { push: heard("dataLayer") });
    vi.stubGlobal("navigator", { userAgent: window.navigator.userAgent, maxTouchPoints: 0, sendBeacon: heard("beacon"), clipboard: { writeText: async (text: string) => void copied(text) } });
    vi.spyOn(XMLHttpRequest.prototype, "open").mockImplementation(heard("xhr") as never);
    vi.spyOn(window.history, "pushState").mockImplementation(heard("pushState"));
    vi.spyOn(window.history, "replaceState").mockImplementation(heard("replaceState"));
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(heard("storage"));

    choose(162);
    expect(byKey("answer").textContent).toContain("부산");
    fireEvent.click(byKey("send"));
    await screen.findByText("복사했어요. 대화방에 붙여 넣으면 돼요.");
    expect(copied.mock.calls).toEqual([[expect.stringMatching(/^정월대보름 달은 부산에서 2월 21일 저녁 .+\nhttps:\/\/crossfate\.app\/daeboreum\?utm_source=moon_share&utm_medium=share#c162$/)]]);
    expect(sent.mock.calls).toEqual([]);
    expect(window.location.href).toMatch(/\/daeboreum$/);
    expect(document.cookie).toBe("");
    // 엿듣는 길이 살아 있는지 확인한다.
    await fetch("/check");
    expect(sent).toHaveBeenCalledTimes(1);
  });

  it("칸에 name 이 없고 폼으로 감싸지 않으며 브라우저가 외워 두지 않는다", () => {
    render(page());
    expect(document.querySelector("main form")).toBeNull();
    expect(byKey("region").hasAttribute("name")).toBe(false);
    expect(byKey("region").getAttribute("autocomplete")).toBe("off");
  });
});
