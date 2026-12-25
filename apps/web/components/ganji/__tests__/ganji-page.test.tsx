// @vitest-environment jsdom
// 육십갑자 표의 화면이다. 넣은 해가 요청, 주소, 저장소, 분석 이벤트에 실리지 않는지도 여기서 본다. 화면의 「이 화면을 벗어나지 않아요」 가 기대는 시험이다.
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { JSX } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import GanjiRoute from "@/app/[locale]/ganji/page";
import SystemPage from "@/app/[locale]/system/[slug]/page";
import YearInfoPage from "@/app/[locale]/year/[year]/page";
import ZodiacRoute from "@/app/[locale]/zodiac/page";
import { ganjiTexts } from "@/content/ganji/seo";
import { I18nProvider } from "@/i18n/client";
import { koreanOnlyPage } from "@/i18n/korean-only";
import { getMessages, pickClientMessages } from "@/i18n/messages";
import { findFormalEndings } from "@/lib/copy/haeyo";
import { ganjiIndex, ganjiName } from "@/lib/ganji/year";
import { parseConventionsWords } from "@/server/guides/guide-copy";
import { ganjiJsonLd, ganjiMetadata } from "@/server/seo/ganji-head";

import { GanjiPage } from "../GanjiPage";

vi.mock("server-only", () => ({}));
vi.mock("next/font/local", () => ({ default: () => ({ className: "", variable: "", style: {} }) }));
vi.mock("next/server", async (original) => ({
  ...(await original<typeof import("next/server")>()),
  connection: async () => undefined,
}));
vi.mock("next/navigation", async (original) => ({
  ...(await original<typeof import("next/navigation")>()),
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => "/ganji",
}));

vi.setConfig({ testTimeout: 60_000 });

const noon = (date: string) => new Date(`${date}T12:00:00+09:00`);
const NOW = noon("2026-12-26");

const wrap = (element: JSX.Element) => (
  <I18nProvider locale="ko" messages={pickClientMessages(getMessages("ko").ui)}>
    {element}
  </I18nProvider>
);
const page = (now = NOW) => wrap(<GanjiPage locale="ko" now={now} />);
const parse = (element: JSX.Element): Document => new DOMParser().parseFromString(renderToStaticMarkup(element), "text/html");
const keyed = (root: ParentNode, name: string): HTMLElement => {
  const found = root.querySelector<HTMLElement>(`[data-ux-key="ux.ganji.01.${name}"]`);
  if (found === null) throw new Error(`${name} 이 화면에 없다`);
  return found;
};
const marked = (root: ParentNode): readonly string[] => [...keyed(root, "board").querySelectorAll('[aria-current="true"]')].map((cell) => cell.getAttribute("href") ?? "");

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  window.history.replaceState(null, "", "/ganji");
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
  it("답과 예순 칸과 큰 표가 있고 칸마다 자기 줄로 간다", () => {
    const doc = parse(page());
    expect([...doc.querySelectorAll("h1")].map((h1) => h1.textContent)).toEqual(["육십갑자 표"]);
    expect(keyed(doc, "to_letters").textContent).toBe("갑을병정무기경신임계");
    expect(keyed(doc, "answer").textContent).toMatch(/^2027년은정미년..44번째설날인 2월 7일부터예요\. 그 전은 병오년$/);
    expect(marked(doc)).toEqual(["#g44"]);
    const cells = [...keyed(doc, "board").querySelectorAll("li a")];
    expect(cells).toHaveLength(60);
    cells.forEach((cell, index) => {
      expect(cell.getAttribute("href")).toBe(`#g${index + 1}`);
      expect(cell.textContent?.startsWith(`${index + 1}번 ${index + 1}${ganjiName(index)}`), cell.textContent ?? "").toBe(true);
      const row = doc.getElementById(`g${index + 1}`);
      const years = [...(row?.textContent ?? "").matchAll(/\d{4}/g)].map(([year]) => Number(year));
      expect(row?.querySelector("th")?.textContent?.startsWith(ganjiName(index))).toBe(true);
      expect(years.slice(0, 2)).toEqual([1924 + index, 1984 + index]);
      for (const year of years) expect(ganjiIndex(year), String(year)).toBe(index);
    });
    expect(doc.body.textContent).toContain("아래 표에서 해를 찾아 주세요");
  });

  it("안쪽 링크가 모두 닿고 id 가 겹치지 않고 한자는 읽지 않는다", () => {
    const doc = parse(page());
    const ids = [...doc.querySelectorAll("[id]")].map(({ id }) => id);
    expect(ids.filter((id, index) => ids.indexOf(id) !== index)).toEqual([]);
    for (const link of doc.querySelectorAll('main a[href^="#"]')) {
      const id = link.getAttribute("href")?.slice(1) ?? "";
      expect(doc.getElementById(id), id).not.toBeNull();
    }
    const read = [...doc.querySelectorAll("main *")].filter((node) => [...node.childNodes].some((child) => child.nodeType === 3 && /\p{Script=Han}/u.test(child.textContent ?? "")));
    expect(read.length).toBeGreaterThan(140);
    expect(read.filter((node) => node.closest('[aria-hidden="true"]') === null)).toEqual([]);
  });

  it("앞 글자 표의 끝자리와 뒤 글자 표의 나머지로 찾은 이름이 셈과 같다", () => {
    const doc = parse(page());
    const last = (name: string) => new Map([...keyed(doc, name).querySelectorAll("tbody tr")].map((row) => [Number(row.lastElementChild?.textContent), row.querySelector("th span")?.textContent ?? ""]));
    const [stems, branches] = [last("stems"), last("branches")];
    expect([stems.size, branches.size]).toEqual([10, 12]);
    for (const year of [1, 525, 1592, 1884, 2027]) expect(`${stems.get(year % 10)}${branches.get(year % 12)}`, String(year)).toBe(ganjiName(ganjiIndex(year)));
  });
});

describe("때", () => {
  const usual = "올해 2026년은 43번째 병오년, 내년 2027년은 44번째 정미년이에요.";
  const after = "올해 2027년은 44번째 정미년, 내년 2028년은 45번째 무신년이에요.";
  it.each([
    ["2026-10-31", 2026, usual],
    ["2026-12-26", 2027, usual],
    ["2027-01-01", 2027, "2월 6일까지는 병오년, 설날인 2월 7일부터는 정미년이에요."],
    ["2027-02-06", 2027, "2월 6일까지는 병오년, 설날인 2월 7일부터는 정미년이에요."],
    ["2027-02-07", 2027, after],
    ["2027-11-01", 2028, after],
    ["2028-01-26", 2028, "1월 26일까지는 정미년, 설날인 1월 27일부터는 무신년이에요."],
    ["2028-01-27", 2028, "올해 2028년은 45번째 무신년, 내년 2029년은 46번째 기유년이에요."],
    ["2031-01-05", 2031, "올해 2031년은 48번째 신해년, 내년 2032년은 49번째 임자년이에요."],
  ])("%s 의 처음 해는 %i", (date, year, line) => {
    const doc = parse(page(noon(date)));
    expect(doc.querySelector("main input")?.getAttribute("value")).toBe(String(year));
    expect(marked(doc)).toEqual([`#g${ganjiIndex(year) + 1}`]);
    expect(keyed(doc, "now").textContent).toBe(line);
  });
});

describe("해 넣기", () => {
  const type = (value: string) => fireEvent.change(screen.getByRole("textbox", { name: "이름을 알고 싶은 해" }), { target: { value } });

  it("칠 때마다 바로 답하고 멈춘 뒤에만 소리로 알린다", () => {
    vi.useFakeTimers();
    render(page());
    const status = screen.getByRole("status");
    expect(status.textContent).toBe("");
    for (const [text, cell, answer] of [
      ["159", "#g36", "기해년"],
      ["1592", "#g29", "임진년"],
      ["525", "#g42", "을사년"],
      ["1994", "#g11", "갑술년"],
      ["1", "#g58", "신유년"],
      ["9999", "#g36", "기해년"],
    ] as const) {
      type(text);
      expect(marked(document), text).toEqual([cell]);
      expect(keyed(document, "answer").textContent, text).toContain(answer);
    }
    expect(status.textContent).toBe("");
    act(() => void vi.advanceTimersByTime(600));
    expect(status.textContent).toBe("9999년은 기해년, 36번째예요. 해 이름은 설날에 바뀌어요");
    expect(status.querySelector("input")).toBeNull();
  });

  it.each([
    ["", "해를 넣어 주세요"],
    ["0", "1부터 9999까지 넣어 주세요"],
  ])("「%s」 이면 짚은 칸이 없고 안내만 남는다", (text, note) => {
    render(page());
    type("1592");
    type(text);
    expect(marked(document)).toEqual([]);
    expect(keyed(document, "answer").textContent).toBe(note);
  });

  it("넣은 해가 요청·주소·저장소·쿠키·분석·로그 어디에도 없다", () => {
    render(page());
    const sent = vi.fn();
    const heard = (way: string) => (...args: unknown[]) => void sent(way, JSON.stringify(args));
    vi.stubGlobal("fetch", async (...args: unknown[]) => {
      heard("fetch")(...args);
      return new Response("{}");
    });
    vi.stubGlobal("gtag", heard("gtag"));
    vi.stubGlobal("dataLayer", { push: heard("dataLayer") });
    vi.stubGlobal("navigator", { userAgent: window.navigator.userAgent, maxTouchPoints: 0, sendBeacon: heard("beacon") });
    vi.spyOn(XMLHttpRequest.prototype, "send").mockImplementation(heard("xhr") as never);
    vi.spyOn(window.history, "pushState").mockImplementation(heard("pushState"));
    vi.spyOn(window.history, "replaceState").mockImplementation(heard("replaceState"));
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(heard("storage"));
    for (const way of ["log", "info", "warn", "error"] as const) vi.spyOn(console, way).mockImplementation(heard(way));
    const input = screen.getByRole("textbox", { name: "이름을 알고 싶은 해" });
    fireEvent.focus(input);
    type("1592");
    fireEvent.keyDown(input, { key: "Enter" });
    fireEvent.blur(input);
    expect(marked(document)).toEqual(["#g29"]);
    expect(sent.mock.calls).toEqual([]);
    expect([window.location.pathname + window.location.search + window.location.hash, document.cookie]).toEqual(["/ganji", ""]);
    expect([input.getAttribute("name"), input.closest("form")]).toEqual([null, null]);
    for (const node of document.querySelectorAll("[data-ux-key]")) expect(node.getAttribute("data-ux-key")).not.toMatch(/\d{3}/);
  });
});

/** 받침과 맞지 않는 조사다. 낱말 끝에 붙은 것만 본다. */
function wrongJosa(text: string): readonly string[] {
  const closed = (letter: string) => (letter.charCodeAt(0) - 0xac00) % 28 !== 0;
  return [...text.matchAll(/([가-힣]+)(은|는|을|를|과|와|이에요|예요)(?=[\s.,]|$)/g)]
    .filter(([, before = "", josa = ""]) => (["은", "을", "과", "이에요"].includes(josa) ? !closed(before.slice(-1)) : closed(before.slice(-1))))
    .map(([found]) => found);
}

/** 조사가 아니라 동사 활용형이거나 천간 「을」 이다. 눈으로 보고 적었다. */
const NOT_JOSA: readonly string[] = ["있는", "없는", "맞는", "하는", "외우는", "부르는", "시작하는", "나누는"];

describe("글", () => {
  it("언제 열어도 빈 자리, 금지어, 어긋난 조사, 합쇼체, 이모지가 없다", () => {
    const { banned, aiTone } = parseConventionsWords(readFileSync(join(import.meta.dirname, "../../../../../docs/conventions.md"), "utf8"));
    const problems = new Set<string>();
    const { title, description, shareLine } = ganjiTexts("ko");
    for (const now of ["2026-12-26", "2027-01-01", "2027-02-07"].map(noon)) {
      const doc = parse(page(now));
      const texts = [...doc.querySelectorAll("main h1, main h2, main h3, main p, main td, main a, main label, main caption")].map((node) => node.textContent?.trim() ?? "");
      for (const text of [...texts, title, description, shareLine]) {
        if (/[{}*]|undefined|null|NaN|\p{Extended_Pictographic}/u.test(text)) problems.add(`빈 자리: ${text}`);
        if (/(다가|는데|지만|면서|어서|아서|니까|[가-힣]고), /.test(text)) problems.add(`쉼표: ${text}`);
        if (findFormalEndings(text).length > 0) problems.add(`합쇼체: ${text}`);
        for (const word of [...banned, ...aiTone, "서산", "목간", "가장 오래된", "처음 쓴"]) if (text.includes(word)) problems.add(`금지어 ${word}: ${text}`);
        for (const word of wrongJosa(text)) if (!NOT_JOSA.includes(word)) problems.add(`조사 ${word}: ${text}`);
      }
    }
    expect([...problems]).toEqual([]);
  });

  it("글에 적은 해와 이름이 셈과 같고 나머지 셈이 맞는다", () => {
    const text = parse(page()).querySelector("main")?.textContent ?? "";
    const pairs = [...text.matchAll(/(\d{3,4})년은 (?:\d+번째 )?([가-힣]{2})년/g)];
    expect(pairs.length).toBeGreaterThanOrEqual(3);
    for (const [found, year, name] of pairs) expect(name, found).toBe(ganjiName(ganjiIndex(Number(year))));
    expect(1592 % 12).toBe(8);
    expect(ganjiName(ganjiIndex(414))).toBe("갑인");
  });

  it("띠 순서, 해 소개, 사주 소개 쪽과 같은 문장이 없다", async () => {
    vi.useFakeTimers({ toFake: ["Date"], now: NOW });
    const params = <T extends object>(rest: T) => ({ params: Promise.resolve({ locale: "ko", ...rest }) });
    const sentencesOf = (element: JSX.Element): readonly string[] =>
      [...parse(wrap(element)).querySelectorAll("main p, main dd, main td, main h2, main h3")]
        .flatMap((node) => (node.textContent ?? "").split(/(?<=[.?])\s+/))
        .map((text) => text.trim())
        .filter((text) => text.length >= 12);
    const mine = sentencesOf(await GanjiRoute(params({})));
    expect(mine.length).toBeGreaterThan(25);
    for (const other of [
      await ZodiacRoute(params({})),
      await YearInfoPage(params({ year: "2027" })),
      await YearInfoPage(params({ year: "2028" })),
      await SystemPage(params({ slug: "saju" })),
    ]) {
      const theirs = sentencesOf(other);
      expect(theirs.length).toBeGreaterThan(5);
      expect(mine.filter((text) => theirs.includes(text))).toEqual([]);
    }
  });
});

describe("오가는 길", () => {
  it("띠 순서, 해 소개, 사주 소개에서 같은 글로 온다", async () => {
    vi.useFakeTimers({ toFake: ["Date"], now: NOW });
    const params = <T extends object>(rest: T) => ({ params: Promise.resolve({ locale: "ko", ...rest }) });
    for (const element of [await ZodiacRoute(params({})), await YearInfoPage(params({ year: "2027" })), await SystemPage(params({ slug: "saju" }))]) {
      const links = [...parse(wrap(element)).querySelectorAll('a[href="/ganji"]')].map((a) => a.textContent);
      expect(links).toContain("육십갑자 표에서 해 이름 찾기");
    }
  });

  it("채운 단추는 하나이고 해가 바뀌면 그해 소개로 간다", () => {
    for (const [date, href] of [["2026-10-01", "/year/2027"], ["2026-12-26", "/year/2027"], ["2027-11-01", "/year/2028"]] as const) {
      const buttons = [...parse(page(noon(date))).querySelectorAll('main [data-ui="button-primary"]')];
      expect(buttons.map((button) => button.getAttribute("href")), date).toEqual([href]);
      expect(buttons[0]?.textContent).toBe(`${href.slice(-4)}년은 어떤 해인지 보기`);
    }
  });
});

describe("검색", () => {
  it("대표 주소가 있고 제목에 해가 없고 구조화 자료는 두 가지다. 묻고 답하기는 싣지 않는다", () => {
    const head = ganjiMetadata("ko");
    expect(head.robots).toBeUndefined();
    expect(String(head.alternates?.canonical)).toBe("https://crossfate.app/ganji");
    expect(String(head.title)).toMatch(/^육십갑자 표와 갑을병정 순서, 천간 지지 한자/);
    expect(String(head.title)).not.toMatch(/\d/);
    expect(ganjiJsonLd("ko").map((block) => (JSON.parse(block) as Record<string, unknown>)["@type"])).toEqual(["WebPage", "BreadcrumbList"]);
  });

  it("다른 언어는 404 이고 그 언어로 온 방문자를 없는 주소로 보내지 않는다", async () => {
    await expect(GanjiRoute({ params: Promise.resolve({ locale: "en" }) })).rejects.toThrow(/404/);
    for (const locale of ["en", "ja", "zh-hant", "th", "vi"] as const) expect(koreanOnlyPage("/ganji", locale), locale).toBe(true);
  });
});
