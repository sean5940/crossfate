// @vitest-environment jsdom
// 환갑·칠순·팔순 쪽의 화면이다. 넣은 생일이 요청, 주소, 저장소, 분석 이벤트에 실리지 않는지도 여기서 본다. 화면의 「보내거나 남기지 않아요」 가 기대는 시험이다.
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { JSX } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import AgeYearPage from "@/app/[locale]/age/[year]/page";
import AgePage from "@/app/[locale]/age/page";
import HwangapRoute from "@/app/[locale]/hwangap/page";
import YearInfoPage from "@/app/[locale]/year/[year]/page";
import { HWANGAP_COPY } from "@/content/hwangap";
import { I18nProvider } from "@/i18n/client";
import { koreanOnlyPage } from "@/i18n/korean-only";
import { getMessages, pickClientMessages } from "@/i18n/messages";
import { findFormalEndings } from "@/lib/copy/haeyo";
import { parseConventionsWords } from "@/server/guides/guide-copy";
import { hwangapJsonLd, hwangapMetadata } from "@/server/seo/hwangap-head";

import { HwangapPage } from "../HwangapPage";
import { plainText } from "../Marked";

vi.mock("server-only", () => ({}));
vi.mock("next/font/local", () => ({ default: () => ({ className: "", variable: "", style: {} }) }));
vi.mock("next/server", async (original) => ({
  ...(await original<typeof import("next/server")>()),
  connection: async () => undefined,
}));
vi.mock("next/navigation", async (original) => ({
  ...(await original<typeof import("next/navigation")>()),
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => "/hwangap",
}));

vi.setConfig({ testTimeout: 60_000 });

const NOW = new Date("2026-12-25T03:00:00Z");
/** 한국 시각으로 답이 바뀌는 앞뒤 순간이다. */
const MOMENTS = {
  october: new Date("2026-10-31T23:59:59+09:00"),
  november: new Date("2026-11-01T00:00:00+09:00"),
  december: new Date("2026-12-31T23:59:59+09:00"),
  january: new Date("2027-01-01T00:00:00+09:00"),
};

const wrap = (element: JSX.Element) => (
  <I18nProvider locale="ko" messages={pickClientMessages(getMessages("ko").ui)}>
    {element}
  </I18nProvider>
);
const page = (now = NOW) => wrap(<HwangapPage locale="ko" now={now} />);
const documentAt = (now = NOW): Document => new DOMParser().parseFromString(renderToStaticMarkup(page(now)), "text/html");
const keyed = (root: ParentNode, name: string): HTMLElement | null => root.querySelector<HTMLElement>(`[data-ux-key="ux.hwangap.01.${name}"]`);
const byKey = (name: string): HTMLElement => {
  const found = keyed(document, name);
  if (found === null) throw new Error(`${name} 이 화면에 없다`);
  return found;
};
const type = (name: string, value: string) => fireEvent.change(byKey(name), { target: { value } });

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  window.history.replaceState(null, "", "/hwangap");
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://crossfate.app");
  vi.stubEnv("ENABLED_LOCALES", "ko,en,ja");
  vi.stubEnv("GLOBAL_LAUNCH", "on");
  vi.stubEnv("SEO_GEO_AEO_INDEXING", "on");
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("스크립트가 없어도", () => {
  it("첫 화면의 답, 10년 표, 이름 표, 보낼 글이 모두 있다", () => {
    const doc = documentAt();
    expect([...doc.querySelectorAll("h1")].map((h1) => h1.textContent)).toEqual(["환갑·칠순·팔순 나이"]);
    for (const text of ["2027년 환갑1967년생세는나이 61 · 만 60", "2027년 칠순1958년생세는나이 70 · 만 69", "2027년 팔순1948년생세는나이 80 · 만 79", "올해 2026년은 1966년생이 환갑이에요."]) {
      expect(keyed(doc, "hero")?.textContent).toContain(text);
    }
    const rows = [...(keyed(doc, "decade")?.querySelectorAll("tbody tr") ?? [])].map((row) => [...row.children].map((cell) => cell.textContent));
    expect(rows).toHaveLength(10);
    expect(rows[0]).toEqual(["2026", "1966", "1957만 1956", "1947만 1946"]);
    expect(rows[9]).toEqual(["2035", "1975", "1966만 1965", "1956만 1955"]);
    expect(keyed(doc, "names")?.querySelectorAll("li")).toHaveLength(9);
    const { groups } = HWANGAP_COPY.lines;
    for (const { id, text } of groups.flatMap(({ lines }) => lines)) expect(doc.getElementById(id)?.textContent, id).toBe(plainText(text));
  });

  it("칸마다 있는 글로 가고 id 가 겹치지 않는다", () => {
    const doc = documentAt();
    const ids = [...doc.querySelectorAll("[id]")].map(({ id }) => id);
    expect(ids.filter((id, index) => ids.indexOf(id) !== index)).toEqual([]);
    const inside = [...doc.querySelectorAll('main a[href^="#"]')].map((link) => link.getAttribute("href")?.slice(1) ?? "");
    expect(inside.length).toBeGreaterThan(8);
    for (const id of inside) expect(doc.getElementById(id), id).not.toBeNull();
    for (const node of doc.querySelectorAll("main [aria-describedby], main [aria-labelledby]")) {
      const id = node.getAttribute("aria-describedby") ?? node.getAttribute("aria-labelledby") ?? "";
      expect(doc.getElementById(id), id).not.toBeNull();
    }
  });
});

describe("때", () => {
  it.each<[keyof typeof MOMENTS, string, string, string, string]>([
    ["october", "2026년 환갑1966년생", "내년 2027년은 1967년생이 환갑이에요.", "2026", "환갑·칠순·팔순 나이, 2026년은 몇 년생?"],
    ["november", "2027년 환갑1967년생", "올해 2026년은 1966년생이 환갑이에요.", "2026", "환갑·칠순·팔순 나이, 2027년은 몇 년생?"],
    ["december", "2027년 환갑1967년생", "올해 2026년은 1966년생이 환갑이에요.", "2026", "환갑·칠순·팔순 나이, 2027년은 몇 년생?"],
    ["january", "2027년 환갑1967년생", "내년 2028년은 1968년생이 환갑이에요.", "2027", "환갑·칠순·팔순 나이, 2027년은 몇 년생?"],
  ])("%s 의 첫 답과 표의 첫 해와 제목", (moment, answer, other, firstRow, title) => {
    const doc = documentAt(MOMENTS[moment]);
    const hero = keyed(doc, "hero")?.textContent ?? "";
    expect(hero).toContain(answer);
    expect(hero).toContain(other);
    expect(keyed(doc, "decade")?.querySelector("tbody th")?.textContent).toBe(firstRow);
    expect(hwangapMetadata("ko", MOMENTS[moment]).title).toContain(title);
  });
});

/** 받침과 맞지 않는 조사다. 낱말 끝에 붙은 것만 본다. */
function wrongJosa(text: string): readonly string[] {
  const closed = (letter: string) => (letter.charCodeAt(0) - 0xac00) % 28 !== 0;
  return [...text.matchAll(/([가-힣])(은|는|을|를|과|와|이에요|예요)(?=[\s.,]|$)/g)]
    .filter(([, before = "", josa = ""]) => (["은", "을", "과", "이에요"].includes(josa) ? !closed(before) : closed(before)))
    .map(([found]) => found);
}

/** 조사가 아니라 동사 활용형인 낱말이다. 눈으로 보고 적었다. */
const NOT_JOSA: readonly string[] = ["찾는", "있는", "넣는", "맞는", "묻는", "쓰는", "하는", "되는", "세는", "오는", "사는", "지는", "부르는", "노는", "듣는"];

describe("글", () => {
  it("언제 열어도 빈 자리, 금지어, 어긋난 조사가 없고 보낼 글 밖에는 합쇼체가 없다", () => {
    const { banned, aiTone } = parseConventionsWords(readFileSync(join(import.meta.dirname, "../../../../../docs/conventions.md"), "utf8"));
    const problems = new Set<string>();
    for (const now of Object.values(MOMENTS)) {
      const doc = documentAt(now);
      const messages = new Set([...doc.querySelectorAll('[id$="-line"] > p[id]')]);
      for (const node of doc.querySelectorAll("main h1, main h2, main h3, main p, main dt, main dd, main a, main label, main legend, main button")) {
        const text = node.textContent?.trim() ?? "";
        const isMessage = messages.has(node) || [...messages].some((message) => node.contains(message));
        if (/[{}*]|undefined|null|NaN/.test(text)) problems.add(`빈 자리: ${text}`);
        if (/(다가|는데|지만|면서|어서|아서|니까|[가-힣]고), /.test(text)) problems.add(`쉼표: ${text}`);
        if (!isMessage && findFormalEndings(text).length > 0) problems.add(`합쇼체: ${text}`);
        for (const word of [...banned, ...aiTone]) if (text.includes(word)) problems.add(`금지어 ${word}: ${text}`);
        for (const word of wrongJosa(text)) if (!NOT_JOSA.some((verb) => verb.endsWith(word))) problems.add(`조사 ${word}: ${text}`);
      }
    }
    expect([...problems]).toEqual([]);
  });

  it("나이표, 해별 나이, 해 소개 쪽과 같은 문장이 없다", async () => {
    vi.useFakeTimers({ toFake: ["Date"], now: NOW });
    const params = <T extends object>(rest: T) => ({ params: Promise.resolve({ locale: "ko", ...rest }) });
    const elements: Readonly<Record<string, JSX.Element>> = {
      "/hwangap": await HwangapRoute(params({})),
      "/age": await AgePage(params({})),
      "/age/1958": await AgeYearPage(params({ year: "1958" })),
      "/age/1967": await AgeYearPage(params({ year: "1967" })),
      "/year/2027": await YearInfoPage(params({ year: "2027" })),
    };
    // 나이표와 해 소개 쪽에는 본문 표지가 없어 화면의 문단을 바로 견준다. 표의 숫자처럼 짧은 글은 겹쳐도 된다.
    const sentencesOf = (element: JSX.Element): readonly string[] => {
      const doc = new DOMParser().parseFromString(renderToStaticMarkup(wrap(element)), "text/html");
      return [...doc.querySelectorAll("main p, main dd, main td, main h2, main h3")]
        .flatMap((node) => (node.textContent ?? "").split(/(?<=[.?])\s+/))
        .map((text) => text.trim())
        .filter((text) => text.length >= 12);
    };
    const [mine = [], ...others] = Object.values(elements).map(sentencesOf);
    expect(mine.length).toBeGreaterThan(80);
    for (const other of others) {
      expect(other.length).toBeGreaterThan(10);
      expect(mine.filter((text) => other.includes(text))).toEqual([]);
    }
  });

  it("현수막 글자 수가 화면의 글과 맞는다", () => {
    const doc = documentAt();
    expect(doc.getElementById("banner-born")?.textContent).toBe("58년생 칠순 잔치");
    expect(["banner-born", "banner-sit", "banner-dishes"].map((id) => /(\d+)자/.exec(doc.getElementById(`${id}-line`)?.textContent ?? "")?.[1])).toEqual(["8", "10", "9"]);
  });
});

describe("검색", () => {
  it("대표 주소가 있고 구조화 자료는 두 가지다. 묻고 답하기는 싣지 않는다", () => {
    const head = hwangapMetadata("ko", NOW);
    expect(head.robots).toBeUndefined();
    expect(String(head.alternates?.canonical)).toBe("https://crossfate.app/hwangap");
    expect(head.description).toContain("2027년 환갑은 1967년생, 칠순은 1958년생, 팔순은 1948년생이에요.");
    expect(hwangapJsonLd("ko", NOW).map((block) => (JSON.parse(block) as Record<string, unknown>)["@type"])).toEqual(["WebPage", "BreadcrumbList"]);
  });

  it("다른 언어로 온 방문자를 없는 주소로 보내지 않는다", () => {
    for (const locale of ["en", "ja", "zh-hant", "th", "vi"] as const) expect(koreanOnlyPage("/hwangap", locale), locale).toBe(true);
  });
});

describe("넣은 생일은 브라우저를 떠나지 않는다", () => {
  const sent = vi.fn();
  const copied = vi.fn();
  /** 바깥으로 나가거나 남는 길을 모두 엿듣는다. */
  function listen() {
    sent.mockReset();
    copied.mockReset();
    const heard = (way: string) => (...args: unknown[]) => void sent(way, JSON.stringify(args));
    vi.stubGlobal("fetch", async (...args: unknown[]) => {
      heard("fetch")(...args);
      return new Response("{}");
    });
    vi.stubGlobal("gtag", heard("gtag"));
    vi.stubGlobal("dataLayer", { push: heard("dataLayer") });
    vi.stubGlobal("navigator", { userAgent: window.navigator.userAgent, maxTouchPoints: 0, sendBeacon: heard("beacon"), clipboard: { writeText: async (text: string) => void copied(text) } });
    vi.spyOn(XMLHttpRequest.prototype, "open").mockImplementation(heard("xhr") as never);
    vi.spyOn(XMLHttpRequest.prototype, "send").mockImplementation(heard("xhr") as never);
    vi.spyOn(window.history, "pushState").mockImplementation(heard("pushState"));
    vi.spyOn(window.history, "replaceState").mockImplementation(heard("replaceState"));
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(heard("storage"));
    for (const way of ["log", "info", "warn", "error"] as const) vi.spyOn(console, way).mockImplementation(heard(way));
  }

  it("찾고 되묻기에 답하고 글을 복사해도 요청·주소·저장소·쿠키·분석·로그가 하나도 없다", async () => {
    render(page());
    listen();
    type("year_field", "1959");
    fireEvent.click(byKey("calendar_lunar"));
    type("month_field", "12");
    type("day_field", "20");
    expect(byKey("ask").textContent).toContain("1959년 1월 28일");
    fireEvent.click(screen.getByRole("button", { name: "1959년 1월 28일" }));
    expect(byKey("answer_custom").textContent).toContain("2028년 1월 16일 일요일");
    expect(byKey("answer_full").textContent).toContain("2029년 2월 3일 토요일");
    fireEvent.click(byKey("siblings.copy"));
    await screen.findAllByText(HWANGAP_COPY.lines.copied);
    expect(copied.mock.calls).toEqual([["엄마 칠순 날짜 찾아봤어. 음력 12월 20일이라 양력으로 2028년 1월 16일 일요일이야. 그날 모이는 거 어때?"]]);
    for (const node of document.querySelectorAll("[data-ux-key]")) expect(node.getAttribute("data-ux-key")).not.toMatch(/19\d\d|20\d\d/);
    for (const link of document.querySelectorAll('main a[href^="/"]')) expect(link.getAttribute("href")).not.toMatch(/1959|1960|\?/);
    expect(sent.mock.calls).toEqual([]);
    // 엿듣는 길이 살아 있는지 확인한다.
    await fetch("/check");
    expect(sent).toHaveBeenCalledTimes(1);
    expect(window.location.href).toMatch(/\/hwangap$/);
    expect(document.cookie).toBe("");
  });

  it("도구를 폼으로 감싸지 않고 값을 싣는 칸에 name 이 없으며 브라우저가 외워 두지 않는다", () => {
    render(page());
    expect(document.querySelector("main form")).toBeNull();
    for (const field of ["year_field", "month_field", "day_field"]) {
      expect(byKey(field).hasAttribute("name"), field).toBe(false);
      expect(byKey(field).getAttribute("autocomplete"), field).toBe("off");
    }
  });

  it("뒤로 가기로 화면이 되살아나면 넣은 값을 비운다", () => {
    render(page());
    type("year_field", "1958");
    expect(keyed(document, "answer_custom")).not.toBeNull();
    fireEvent(window, new PageTransitionEvent("pageshow", { persisted: true }));
    expect((byKey("year_field") as HTMLInputElement).value).toBe("");
    expect(keyed(document, "answer_custom")).toBeNull();
  });
});

describe("도구", () => {
  it("해를 고치면 앞서 고른 양력 생일을 버리고 다시 묻는다", () => {
    render(page());
    type("year_field", "1959");
    fireEvent.click(byKey("calendar_lunar"));
    type("month_field", "12");
    type("day_field", "20");
    fireEvent.click(screen.getByRole("button", { name: "1960년 1월 18일" }));
    expect(screen.getByRole("button", { name: "1960년 1월 18일" }).getAttribute("aria-pressed")).toBe("true");
    type("year_field", "1960");
    expect(keyed(document, "answer_custom")).toBeNull();
    expect(byKey("ask").querySelectorAll('[aria-pressed="true"]')).toHaveLength(0);
  });

  it("없는 날은 알리고 음력으로 바꾸면 31일을 비운다", () => {
    render(page());
    type("year_field", "1958");
    fireEvent.click(byKey("calendar_solar"));
    type("month_field", "2");
    type("day_field", "31");
    expect(byKey("answer").textContent).toBe("1958년에는 2월 31일이 없어요. 날을 다시 봐 주세요.");
    fireEvent.click(byKey("calendar_lunar"));
    expect((byKey("day_field") as HTMLSelectElement).value).toBe("");
    expect(byKey("day_field").querySelectorAll("option")).toHaveLength(31);
  });
});
