// @vitest-environment jsdom
// 설날 쪽의 화면이다. 고른 휴가가 요청, 주소, 저장소, 쿠키, 분석 이벤트에 실리지 않는지도 여기서 본다.
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { JSX } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { AbroadYearSheet } from "@/components/birth-year/AbroadYearSheet";
import { YearInfoSheet } from "@/components/birth-year/YearInfoSheet";
import { CalendarSheet } from "@/components/calendar/CalendarSheet";
import { GreetingSheet } from "@/components/newyear/GreetingSheet";
import { KO_GREETINGS } from "@/content/newyear-greetings";
import { SEOLLAL_COPY } from "@/content/seollal";
import { I18nProvider } from "@/i18n/client";
import type { AppLocale } from "@/i18n/config";
import { koreanOnlyPage } from "@/i18n/korean-only";
import { getMessages, pickClientMessages } from "@/i18n/messages";
import { findFormalEndings } from "@/lib/copy/haeyo";
import { parseConventionsWords } from "@/server/guides/guide-copy";
import { greetingTime } from "@/server/newyear/greeting-season";
import { seollalJsonLd, seollalMetadata } from "@/server/seo/seollal-head";

import { SeollalPage } from "../SeollalPage";

vi.mock("server-only", () => ({}));
vi.mock("next/font/local", () => ({ default: () => ({ className: "", variable: "", style: {} }) }));
vi.mock("next/navigation", async (original) => ({
  ...(await original<typeof import("next/navigation")>()),
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => "/seollal",
}));

vi.setConfig({ testTimeout: 60_000 });

const at = (day: string): Date => new Date(`${day}T12:00:00+09:00`);
const NOW = at("2026-12-29");
const DAYS = ["2026-12-29", "2027-02-05", "2027-02-06", "2027-02-07", "2027-02-08", "2027-02-09", "2027-02-10", "2027-02-22", "2028-02-01"];

const wrap = (element: JSX.Element, locale: AppLocale = "ko") => (
  <I18nProvider locale={locale} messages={pickClientMessages(getMessages(locale).ui)}>
    {element}
  </I18nProvider>
);
const page = (now = NOW) => wrap(<SeollalPage locale="ko" now={now} />);
const documentOf = (element: JSX.Element): Document => new DOMParser().parseFromString(renderToStaticMarkup(element), "text/html");
const documentAt = (now = NOW): Document => documentOf(page(now));
const keyed = (root: ParentNode, name: string): HTMLElement | null => root.querySelector<HTMLElement>(`[data-ux-key="ux.seollal.01.${name}"]`);
const byKey = (name: string): HTMLElement => {
  const found = keyed(document, name);
  if (found === null) throw new Error(`${name} 이 화면에 없다`);
  return found;
};
const filled = (): number => byKey("sleeve").querySelectorAll("[data-filled]").length;

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  window.history.replaceState(null, "", "/seollal");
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
  it("답, 까닭 글, 두 표, 묻고 답하기가 모두 있다", () => {
    const doc = documentAt();
    const text = doc.body.textContent ?? "";
    expect([...doc.querySelectorAll("h1")].map((h1) => h1.textContent)).toEqual(["2027년 설날은 2월 7일 일요일이에요"]);
    expect(keyed(doc, "answer")?.textContent).toBe("설 연휴는 6일 토요일부터 9일 화요일까지 나흘이에요. 중국 춘절은 하루 앞인 6일이에요.");
    for (const paragraph of SEOLLAL_COPY.why.paragraphs) expect(text).toContain(paragraph);
    expect(keyed(doc, "work")?.querySelectorAll("tbody tr")).toHaveLength(8);
    expect(keyed(doc, "leave_table")?.querySelectorAll("tbody tr")).toHaveLength(4);
    for (const { q, a } of SEOLLAL_COPY.faq.items) {
      expect(text).toContain(q);
      expect(text).toContain(a);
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
  it("설이 지나면 앞에 챙길 것과 예매와 보내기를 거두고 대보름으로 잇는다", () => {
    for (const day of ["2027-02-08", "2027-02-10"]) {
      const doc = documentAt(at(day));
      for (const gone of ["차례를 지내는 집은", "예매 날짜", "언제 쉬세요"]) expect(doc.body.textContent, `${day} ${gone}`).not.toContain(gone);
      expect(keyed(doc, "send"), day).toBeNull();
      expect(keyed(doc, "to_daeboreum")?.getAttribute("href"), day).toBe("/daeboreum");
    }
    expect(keyed(documentAt(at("2027-02-22")), "to_daeboreum")).toBeNull();
    expect(keyed(documentAt(), "to_daeboreum")).toBeNull();
  });

  it("입춘이 지나면 입춘 줄만 거둔다", () => {
    expect(keyed(documentAt(at("2027-02-04")), "to_ipchun")?.getAttribute("href")).toBe("/jeolgi/ipchun");
    const after = documentAt(at("2027-02-05"));
    expect(keyed(after, "to_ipchun")).toBeNull();
    expect(keyed(after, "to_sang")).not.toBeNull();
  });

  it("예매 구획이 없으면 그 출처도 없다", () => {
    expect(keyed(documentAt(), "sources")?.textContent).toContain("세계일보");
    expect(keyed(documentAt(at("2027-02-06")), "sources")?.textContent).not.toContain("세계일보");
  });
});

describe("글", () => {
  it("언제 열어도 빈 자리, 금지어, 합쇼체, 연결어미 뒤 쉼표가 없다", () => {
    const { banned, aiTone } = parseConventionsWords(readFileSync(join(import.meta.dirname, "../../../../../docs/conventions.md"), "utf8"));
    const problems = new Set<string>();
    for (const day of DAYS) {
      for (const node of documentAt(at(day)).querySelectorAll("main h1, main h2, main h3, main p, main a, main label, main legend, main button, main th, main td")) {
        // 쿠팡이 정한 표시 문구는 우리 말투로 고칠 수 없다.
        if (node.hasAttribute("data-shop-notice")) continue;
        const text = node.textContent?.trim() ?? "";
        if (/[{}*]|undefined|null|NaN/.test(text)) problems.add(`빈 자리: ${text}`);
        if (/(다가|는데|지만|면서|어서|아서|니까|[가-힣]고), /.test(text)) problems.add(`쉼표: ${text}`);
        if (findFormalEndings(text).length > 0) problems.add(`합쇼체: ${text}`);
        for (const word of [...banned, ...aiTone]) if (text.includes(word)) problems.add(`금지어 ${word}: ${text}`);
      }
    }
    expect([...problems]).toEqual([]);
  });
});

describe("검색과 링크", () => {
  it("대표 주소가 있고 구조화 자료는 두 가지다", () => {
    const head = seollalMetadata("ko");
    expect(head.robots).toBeUndefined();
    expect(String(head.alternates?.canonical)).toBe("https://crossfate.app/seollal");
    expect(head.title).toContain("2027년 설날(구정) 2월 7일, 설 연휴 나흘과 중국 춘절");
    expect(seollalJsonLd("ko").map((block) => (JSON.parse(block) as Record<string, unknown>)["@type"])).toEqual(["WebPage", "BreadcrumbList"]);
  });

  it("다른 언어로 온 방문자를 없는 주소로 보내지 않는다", () => {
    for (const locale of ["en", "ja", "zh-hant", "th", "vi"] as const) expect(koreanOnlyPage("/seollal", locale), locale).toBe(true);
  });

  const seollalLinks = (element: JSX.Element, locale: AppLocale = "ko") =>
    [...documentOf(wrap(element, locale)).querySelectorAll('[data-ux-key$=".to_seollal"]')].map((link) => [link.textContent, link.getAttribute("href")]);
  const LINK = [["설 연휴와 중국 춘절 날짜 보기", "/seollal"]];

  it("한국어 해 소개와 달력과 인사말에서 한 번씩 온다", () => {
    expect(seollalLinks(<YearInfoSheet locale="ko" year={2027} now={NOW} />)).toEqual(LINK);
    expect(seollalLinks(<YearInfoSheet locale="ko" year={2028} now={NOW} />)).toEqual([]);
    expect(seollalLinks(<CalendarSheet locale="ko" now={NOW} />)).toEqual(LINK);
    for (const now of [NOW, at("2027-02-06")]) expect(seollalLinks(<GreetingSheet locale="ko" copy={KO_GREETINGS} time={greetingTime(now)} />)).toEqual(LINK);
  });

  it("영어와 일본어 화면에는 링크가 없다", () => {
    for (const locale of ["en", "ja"] as const) {
      expect(seollalLinks(<AbroadYearSheet locale={locale} year={2027} now={NOW} />, locale), locale).toEqual([]);
      expect(seollalLinks(<CalendarSheet locale={locale} now={NOW} />, locale), locale).toEqual([]);
    }
  });
});

describe("휴가 고르기", () => {
  it("고른 만큼 칸이 물들고 화면 읽기 기능이 읽는 자리에 결과가 있다", () => {
    render(page());
    expect(byKey("result").getAttribute("role")).toBe("status");
    const group = screen.getByRole("group", { name: "휴가 낼 날" });
    expect([...group.querySelectorAll("input")].map(({ type }) => type)).toEqual(["radio", "radio", "radio", "radio"]);
    expect((screen.getByLabelText("휴가 없이") as HTMLInputElement).checked).toBe(true);
    for (const [label, count, word] of [["5일 하루", 5, "닷새"], ["10~12일", 9, "아흐레"], ["나흘 다", 10, "열흘"], ["휴가 없이", 4, "나흘"]] as const) {
      fireEvent.click(screen.getByLabelText(label));
      expect(filled(), label).toBe(count);
      expect(byKey("result").textContent, label).toContain(`${word} 쉬어요.`);
    }
  });

  it("고르기만 하면 요청·주소·저장소·쿠키·분석이 하나도 없고 보내는 주소에는 utm 두 가지만 있다", async () => {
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

    fireEvent.click(screen.getByLabelText("10~12일"));
    expect(filled()).toBe(9);
    fireEvent.click(byKey("send"));
    await screen.findByText(SEOLLAL_COPY.send.copied);
    expect(copied.mock.calls).toEqual([["저는 설에 2월 6일 토요일부터 14일 일요일까지 쉬어요. 언제 쉬세요?\nhttps://crossfate.app/seollal?utm_source=seollal_share&utm_medium=share"]]);
    expect(sent.mock.calls).toEqual([]);
    expect(document.cookie).toBe("");
    // 엿듣는 길이 살아 있는지 확인한다.
    await fetch("/check");
    expect(sent).toHaveBeenCalledTimes(1);
  });
});
