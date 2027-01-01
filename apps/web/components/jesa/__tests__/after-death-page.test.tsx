// @vitest-environment jsdom
// 49재와 삼우제 날짜 쪽이다. 답, 표, 복사한 글이 같은 날을 말하는지와 고른 날짜가 화면 밖으로 나가지 않는지를 본다.
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import type { ReactElement } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { AfterDeathPage } from "@/components/jesa/AfterDeathPage";
import { OrderPage } from "@/components/jesa/OrderPage";
import { SangPage } from "@/components/jesa/SangPage";
import { AFTER_SOURCES } from "@/content/jesa/after";
import { ROW_WORDS } from "@/content/jesa/after-tool";
import { JESA_SOURCES } from "@/content/jesa/sources";
import { I18nProvider } from "@/i18n/client";
import { getMessages, pickClientMessages } from "@/i18n/messages";
import { ROW_KEYS } from "@/lib/jesa/after-death";

vi.mock("server-only", () => ({}));
vi.mock("next/font/local", () => ({ default: () => ({ className: "", variable: "", style: {} }) }));
vi.mock("next/navigation", async (original) => ({
  ...(await original<typeof import("next/navigation")>()),
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => "/jesa/49jae",
}));

const NOW = new Date("2026-12-22T03:00:00Z");
const wrap = (page: ReactElement) => <I18nProvider locale="ko" messages={pickClientMessages(getMessages("ko").ui)}>{page}</I18nProvider>;
const still = (page: ReactElement) => new DOMParser().parseFromString(renderToString(wrap(page)), "text/html");
const mainOf = (page: Document | HTMLElement): Element => page.querySelector("main") ?? page.querySelector("body") ?? (page as HTMLElement);
const textOf = (node: Element | null | undefined) => (node?.textContent ?? "").replace(/\s+/g, " ").trim();
const ux = (name: string) => `[data-ux-key="ux.jesa.04.${name}"]`;

const writeText = vi.fn<(text: string) => Promise<void>>();

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"], now: NOW });
  writeText.mockReset().mockResolvedValue(undefined);
  Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

function open() {
  const { container } = render(wrap(<AfterDeathPage locale="ko" now={NOW} />));
  const find = <T extends HTMLElement = HTMLElement>(name: string) => container.querySelector<T>(ux(name));
  const pick = (name: string, value: string) => fireEvent.change(find(name)!, { target: { value } });
  const options = (name: string) => [...find<HTMLSelectElement>(name)!.options].filter(({ value }) => value !== "").map(({ value }) => value);
  return {
    container,
    find,
    pick,
    options,
    death: (day: string) => {
      pick("death_month", day.slice(0, 7));
      pick("death_day", day);
    },
    answer: (kind: "jae" | "samu") => textOf(container.querySelector(`[data-answer="${kind}"] dd`)),
    rows: () => [...container.querySelectorAll(`${ux("all_days")} tbody tr`)].map((row) => [row.getAttribute("data-row"), textOf(row.querySelector("td > span"))]),
    ways: (kind: "jae" | "samu") => [...container.querySelectorAll(`[data-ways="${kind}"] tbody th`)].map(textOf),
    copy: async () => {
      await act(async () => void fireEvent.click(find("copy_all")!));
      return writeText.mock.lastCall?.[0];
    },
  };
}

const COPY = `삼우제 12월 24일 목요일
첫째 재 12월 26일 토요일
둘째 재 2027년 1월 2일 토요일
셋째 재 2027년 1월 9일 토요일
넷째 재 2027년 1월 16일 토요일
다섯째 재 2027년 1월 23일 토요일
여섯째 재 2027년 1월 30일 토요일
49재 2027년 2월 6일 토요일
백일 2027년 3월 29일 월요일
첫 기일(음력 11월 12일) 2027년 12월 9일 목요일
첫 기일(양력) 2027년 12월 20일 월요일
49재는 돌아가신 날부터, 삼우제는 장례 날부터 세었어요. 그날이 첫째 날이에요.`;

describe("고른 뒤의 답", () => {
  it("답과 표와 다르게 센 표와 복사한 글이 같은 날을 말한다", async () => {
    const page = open();
    page.death("2026-12-20");
    page.pick("funeral", "2026-12-22");
    expect(page.answer("jae")).toBe("2027년 2월 6일 토요일");
    expect(page.answer("samu")).toBe("12월 24일 목요일");
    const text = await page.copy();
    expect(text).toBe(COPY);
    const rows = page.rows();
    expect(rows.map(([key]) => key)).toEqual(["samu", "jae1", "jae2", "jae3", "jae4", "jae5", "jae6", "jae7", "baegil", "first_lunar", "first_solar"]);
    const lines = text!.split("\n");
    rows.forEach(([, date], at) => expect(lines[at]!.endsWith(` ${date}`), lines[at]).toBe(true));
    expect(page.ways("jae")).toEqual(["2027년 2월 5일 금요일", "2027년 2월 6일 토요일", "2027년 2월 7일 일요일", "2027년 2월 8일 월요일"]);
    expect(page.ways("samu")).toEqual(["12월 24일 목요일", "12월 25일 금요일"]);
    expect(textOf(page.container.querySelector('p[role="status"].sr-only'))).toBe("49재 2027년 2월 6일 토요일. 삼우제 12월 24일 목요일.");
    expect(textOf(page.container.querySelector('[data-row="first_lunar"] th'))).toContain("음력 11월 12일");
    expect(textOf(page.container.querySelector('[data-row="samu"] td'))).toContain("다음에 오는 날");
    expect(textOf(page.find("jae_notes"))).toContain("49재 다음 날이 설날이에요.");
  });

  it("장례 날을 비우면 삼우제 줄이 없고 장례 날만 고르면 삼우제만 나온다", async () => {
    const page = open();
    page.death("2026-12-20");
    expect(page.rows().map(([key]) => key)).not.toContain("samu");
    expect(await page.copy()).not.toMatch(/삼우제/);
    expect(textOf(page.find("table_notes"))).toContain("삼우제는 장례 날을 고르면 나와요.");
    cleanup();

    const alone = open();
    alone.pick("funeral", "2026-12-22");
    expect(alone.rows()).toEqual([["samu", "12월 24일 목요일"]]);
    expect(await alone.copy()).toBe("삼우제 12월 24일 목요일\n삼우제는 장례 날부터 세었어요. 그날이 첫째 날이에요.");
    expect(textOf(alone.find("copy_all"))).toBe("삼우제 날짜 복사하기");
    expect(alone.container.querySelector('[data-ways="jae"]')).toBeNull();
  });

  it("날을 고쳐 고르면 앞서 복사한 글을 거둔다", async () => {
    const page = open();
    page.death("2026-12-20");
    await page.copy();
    expect(textOf(page.find("copy_text"))).toContain("2027년 2월 6일");
    page.pick("death_day", "2026-12-19");
    expect(page.find("copy_text")).toBeNull();
    expect(page.answer("jae")).toBe("2027년 2월 5일 금요일");
  });

  it("복사가 막히면 글을 보이고 손으로 복사하라고 알린다", async () => {
    writeText.mockRejectedValue(new Error("막힘"));
    const page = open();
    page.death("2026-12-20");
    await page.copy();
    expect(textOf(mainOf(page.container))).toContain("복사하지 못했어요. 아래 글을 길게 눌러 복사하세요.");
    expect(textOf(page.find("copy_text"))).toContain("49재 2027년 2월 6일 토요일");
  });
});

describe("고르는 칸", () => {
  it("오늘 뒤의 날과 돌아가신 날보다 앞선 장례 날이 없다", () => {
    const page = open();
    page.pick("death_month", "2026-12");
    expect(page.options("death_day").at(-1)).toBe("2026-12-22");
    page.pick("death_day", "2026-12-20");
    expect(page.options("funeral")[0]).toBe("2026-12-20");
    expect(page.options("funeral")).toHaveLength(30);
  });

  it("돌아가신 날을 바꿔 장례 날이 맞지 않으면 비우고 까닭을 말한다", () => {
    const page = open();
    page.death("2026-12-10");
    page.pick("funeral", "2026-12-12");
    page.pick("death_day", "2026-12-15");
    expect(page.find<HTMLSelectElement>("funeral")!.value).toBe("");
    expect(textOf(page.container.querySelector('[role="alert"]'))).toContain("장례 날이 돌아가신 날보다 앞이에요");
    expect(page.answer("samu")).not.toMatch(/\d+일 .요일/);
    page.pick("funeral", "2026-12-17");
    expect(page.container.querySelector('[role="alert"]')).toBeNull();
    page.pick("death_month", "2026-10");
    expect(textOf(page.container.querySelector('[role="alert"]'))).toContain("30일 안에서");
  });

  it("그달에 없는 날이면 비우고 더 앞선 달은 음력 변환으로 보낸다", () => {
    const page = open();
    page.death("2026-10-31");
    page.pick("death_month", "2026-11");
    expect(page.find<HTMLSelectElement>("death_day")!.value).toBe("");
    page.pick("death_month", "older");
    expect(page.find<HTMLSelectElement>("death_day")!.disabled).toBe(true);
    expect(page.find("older_lunar")!.getAttribute("href")).toBe("/lunar");
  });

  it("켜 둔 채 자정을 넘기면 고르는 순간의 오늘로 다시 센다", () => {
    const page = open();
    vi.setSystemTime(new Date("2027-01-01T16:00:00Z"));
    page.pick("death_month", "2026-12");
    expect(page.options("death_month")[0]).toBe("2027-01");
    page.pick("death_month", "2027-01");
    expect(page.options("death_day")).toEqual(["2027-01-01", "2027-01-02"]);
  });
});

describe("고른 날짜", () => {
  it("주소와 제목과 저장소와 쿠키와 요청과 요소 이름에 남지 않는다", async () => {
    const sent: unknown[] = [];
    vi.stubGlobal("fetch", (...args: unknown[]) => (sent.push(args), Promise.reject(new Error("요청하지 않는다"))));
    Object.defineProperty(navigator, "sendBeacon", { configurable: true, value: (...args: unknown[]) => sent.push(args) });
    const before = [location.href, document.title, document.cookie, localStorage.length, sessionStorage.length];
    const page = open();
    page.death("2026-12-20");
    page.pick("funeral", "2026-12-22");
    await page.copy();
    expect([location.href, document.title, document.cookie, localStorage.length, sessionStorage.length]).toEqual(before);
    expect(sent).toEqual([]);
    expect(page.container.querySelector("form")).toBeNull();
    for (const select of page.container.querySelectorAll("select")) {
      expect(select.hasAttribute("name")).toBe(false);
      expect(select.getAttribute("autocomplete")).toBe("off");
    }
    const main = mainOf(page.container);
    for (const node of main.querySelectorAll("[data-ux-key]")) expect(node.getAttribute("data-ux-key")).not.toMatch(/\d{4}|12-2/);
    for (const link of main.querySelectorAll("a")) expect(link.getAttribute("href")).not.toMatch(/2026-1|2027-|12-2/);
  });
});

describe("스크립트 없이 받는 글", () => {
  const page = still(<AfterDeathPage locale="ko" now={NOW} />);
  const main = mainOf(page);

  it("세는 법과 모든 이름과 뜻풀이가 있고 고르지 않은 날짜를 지어내지 않는다", () => {
    const table = page.querySelector(ux("all_days"))!;
    expect([...table.querySelectorAll("tbody tr")].map((row) => [textOf(row.querySelector("th")), textOf(row.querySelector("td"))])).toEqual(ROW_KEYS.map((key) => [ROW_WORDS[key].name, ROW_WORDS[key].rule]));
    for (const id of ["samu", "jae", "sang", "talsang", "deadline"]) expect(page.getElementById(id), id).not.toBeNull();
    expect([...page.querySelectorAll("[data-answer] dd")].map(textOf).join(" ")).not.toMatch(/월 \d+일/);
    expect(page.querySelector(ux("copy_all"))).toBeNull();
    expect([...page.querySelectorAll("select")].map((select) => select.querySelector("option[selected]")?.getAttribute("value"))).toEqual(["", "", ""]);
  });

  it("비용과 겁주는 말과 운세를 싣지 않고 연결어미 뒤에 쉼표가 없다", () => {
    const text = textOf(main);
    for (const word of ["극락왕생", "좋은 곳", "저승", "미루면", "정성", "반드시", "우리만", "비용", "시주", "만원", "만 원", "상조", "명복"]) expect(text, word).not.toContain(word);
    expect(text).not.toMatch(/[\u3400-\u9fff\uf900-\ufaff]/);
    expect(text).not.toMatch(/(하고|이고|있고|며|아서|어서|해서|으면|하면|지만|는데|니까), /);
    for (const link of main.querySelectorAll("a")) expect(link.getAttribute("href")).not.toMatch(/santong|match|sonnal|newyear|birth/);
  });

  it("형제 쪽과 같은 문단이 없다", () => {
    const paragraphs = (of: Element) => new Set([...of.querySelectorAll("p, dd, li, td")].filter((node) => node.children.length < 3 && node.closest('[data-ux-key$=".sources"], [data-ux-key$=".more"]') === null).map(textOf).filter((text) => text.length > 18));
    const mine = paragraphs(main);
    for (const sibling of [still(<SangPage locale="ko" now={NOW} />), still(<OrderPage locale="ko" now={NOW} />)]) {
      const theirs = paragraphs(mainOf(sibling));
      expect([...mine].filter((text) => theirs.has(text) && !/보기$|원문을 확인했어요/.test(text))).toEqual([]);
      expect(sibling.querySelector('main a[href="/jesa/49jae"], a[href="/jesa/49jae"]')).not.toBeNull();
    }
  });

  it("적어 둔 출처를 모두 링크로 싣고 조문은 그 조로 바로 간다", () => {
    const hrefs = [...page.querySelectorAll(`${ux("sources")} a`)].map((a) => a.getAttribute("href"));
    expect(hrefs).toEqual(AFTER_SOURCES.map((key) => JESA_SOURCES[key].url));
    const deadline = page.getElementById("deadline")!.closest("section, div")!;
    expect([...deadline.querySelectorAll("a")].map((a) => a.getAttribute("href"))).toEqual([JESA_SOURCES.law_family_84.url, JESA_SOURCES.law_civil_1019.url, JESA_SOURCES.gov_ansim.url]);
  });
});
