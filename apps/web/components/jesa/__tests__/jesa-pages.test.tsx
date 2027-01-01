// @vitest-environment jsdom
// 제사상 차림과 제사 순서, 지방 쓰는 법의 서버 HTML 을 본다. 스크립트 없이 읽는 사람이 받는 글이 이 글이다.
import type { ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import { JibangPage } from "@/components/jesa/JibangPage";
import { OrderPage } from "@/components/jesa/OrderPage";
import { SangPage } from "@/components/jesa/SangPage";
import { BOARD_COPY, BOARD_WORDS, DISH_NAMES, ROW_NOTES, SANG_SOURCES, TOGETHER_NAMES } from "@/content/jesa/sang";
import { AFTER_SOURCES } from "@/content/jesa/after";
import { JIBANG_SOURCES } from "@/content/jesa/jibang";
import { jibangCopy } from "@/content/jesa/jibang-copy";
import { GIJE, ORDER_SOURCES } from "@/content/jesa/order";
import { jesaTexts } from "@/content/jesa/seo";
import { JESA_SOURCES } from "@/content/jesa/sources";
import { I18nProvider } from "@/i18n/client";
import { getMessages, pickClientMessages } from "@/i18n/messages";
import { BOARD_KEYS, BOARDS, DISH_KINDS } from "@/lib/jesa/boards";

vi.mock("server-only", () => ({}));
vi.mock("next/font/local", () => ({ default: () => ({ className: "", variable: "", style: {} }) }));
vi.mock("next/navigation", async (original) => ({
  ...(await original<typeof import("next/navigation")>()),
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => "/jesa",
}));

const NOW = new Date("2026-12-25T03:00:00Z");
const doc = (page: ReactElement) =>
  new DOMParser().parseFromString(renderToStaticMarkup(<I18nProvider locale="ko" messages={pickClientMessages(getMessages("ko").ui)}>{page}</I18nProvider>), "text/html");
const sang = doc(<SangPage locale="ko" now={NOW} />);
const order = doc(<OrderPage locale="ko" />);
const jibang = doc(<JibangPage locale="ko" />);
const PAGES = [["sang", sang, SANG_SOURCES], ["order", order, ORDER_SOURCES], ["jibang", jibang, JIBANG_SOURCES]] as const;
/** 바닥글과 내비를 뺀 이 쪽의 글이다. */
const mainOf = (page: Document) => page.querySelector("main") ?? page.body;
const textOf = (node: Element | null | undefined) => (node?.textContent ?? "").replace(/\s+/g, " ").trim();

describe("제사상 차림", () => {
  it.each(BOARD_KEYS)("%s 상은 줄 번호, 음식 이름, 그 줄의 안내 차례로 읽힌다", (key) => {
    const board = sang.querySelector(`[data-board="${key}"]`);
    // 숨은 그림을 지우고 읽으므로 사본에서 센다.
    const rows = [...(board!.cloneNode(true) as Element).querySelectorAll("ol > li")];
    expect(rows).toHaveLength(BOARDS[key].length);
    rows.forEach((row, at) => {
      const spec = BOARDS[key][at]!;
      row.querySelectorAll('[aria-hidden="true"]').forEach((hidden) => hidden.remove());
      const names = spec.together ? [TOGETHER_NAMES[spec.together]] : spec.dishes.map((dish) => DISH_NAMES[dish]);
      expect(textOf(row)).toBe([BOARD_WORDS.row.replace("{n}", String(at + 1)), ...names, spec.note ? ROW_NOTES[spec.note] : ""].join(""));
      expect([...row.querySelectorAll("ul > li")].map(textOf)).toEqual(names);
    });
    const title = sang.getElementById(board?.getAttribute("aria-labelledby") ?? "");
    expect(textOf(title)).toBe(BOARD_COPY[key].title);
  });

  it("그림은 이름을 따로 읽지 않게 모두 숨기고 음식마다 그림이 다르다", () => {
    const pictures = [...sang.querySelectorAll("[data-board] svg")];
    expect(pictures.every((svg) => svg.getAttribute("aria-hidden") === "true")).toBe(true);
    const dishes = new Set([...sang.querySelectorAll("[data-board] ul svg")].map((svg) => svg.innerHTML));
    expect(dishes.size).toBe(DISH_KINDS.length);
  });

  it("위쪽 링크 넷이 상 넷으로 간다", () => {
    const hrefs = [...sang.querySelectorAll('[data-ux-key="ux.jesa.01.jumps"] a')].map((a) => a.getAttribute("href"));
    expect(hrefs).toEqual(BOARD_KEYS.map((key) => `#${key}`));
    hrefs.forEach((href) => expect(sang.querySelector(href!)).not.toBeNull());
  });

  it("자료가 자리를 말하지 않는 넷째 줄은 그림 안에서 집마다 다르다고 적는다", () => {
    expect(textOf(sang.querySelector('[data-board="gije"] ol > li:nth-child(4)'))).toContain("집마다 달라요");
  });

  it("줄마다 올리는 것 표가 다섯 줄이다", () => {
    const table = [...sang.querySelectorAll("table")].find((one) => textOf(one.querySelector("caption")) === "기제사 상의 다섯 줄");
    expect(table?.querySelectorAll("tbody tr")).toHaveLength(5);
  });
});

describe("제사 순서", () => {
  it("기제사 열네 단계의 번호가 묶음을 넘어 이어진다", () => {
    const lists = [...order.querySelectorAll("ol[start]")].slice(0, GIJE.parts.length);
    const starts = lists.map((list) => Number(list.getAttribute("start")));
    expect(starts).toEqual([1, 4, 8, 12]);
    expect(lists.reduce((sum, list) => sum + list.children.length, 0)).toBe(14);
    expect(textOf(lists[3]?.lastElementChild)).toContain("음식을 나눠 먹어요");
  });
});

describe("세 쪽의 글", () => {
  const paragraphs = (page: Document) => new Set([...mainOf(page).querySelectorAll("p, dd, li, td")].filter((node) => node.children.length < 3 && node.closest("aside") === null && node.closest('[data-ux-key$=".sources"]') === null).map(textOf).filter((text) => text.length > 18));

  it.each([[sang, order], [sang, jibang], [order, jibang]])("같은 문단이 없다", (one, other) => {
    const shared = [...paragraphs(one)].filter((text) => paragraphs(other).has(text));
    // 출처 목록은 두 쪽이 같은 원문을 대기도 해서 세지 않는다. 이어서 보기의 링크와 확인한 날은 두 쪽에 함께 있다.
    expect(shared.filter((text) => !/보기$|원문을 확인했어요/.test(text))).toEqual([]);
  });

  it.each(PAGES)("%s 쪽은 나무라거나 남녀로 몫을 나누지 않고 운세를 권하지 않는다", (name, page) => {
    const text = textOf(mainOf(page).querySelector("[data-print-area]") ?? mainOf(page));
    for (const word of ["전통 규격", "어긋난", "정성이 부족", "조상 덕", "귀신", "노여", "맏아들", "장남", "올해", "우리만", "처음으로 만든", "55.9"]) expect(text, word).not.toContain(word);
    // 지방의 글귀는 남자분과 여자분이 다르고 며느리가 맡을 때의 글귀가 없다고 밝힌다.
    if (name !== "jibang") for (const word of ["남자", "여자", "며느리"]) expect(text, word).not.toContain(word);
    for (const href of [...mainOf(page).querySelectorAll("a")].map((a) => a.getAttribute("href") ?? "")) expect(href).not.toMatch(/santong|match|sonnal|newyear|birth/);
    if (name !== "jibang") expect(text).not.toMatch(/[\u3400-\u9fff\uf900-\ufaff]/);
  });

  it.each(PAGES)("%s 쪽은 적어 둔 출처를 모두 링크로 싣는다", (_, page, keys) => {
    const hrefs = [...page.querySelectorAll('[data-ux-key$=".sources"] a')].map((a) => a.getAttribute("href"));
    expect(hrefs).toEqual(keys.map((key) => JESA_SOURCES[key].url));
    expect(new Set(hrefs).size).toBe(keys.length);
  });

  it("출처를 어느 쪽에서도 쓰지 않는 채로 남기지 않는다", () => {
    // 지방 쪽은 한국 밖 판의 출처가 따로 있다.
    const abroad = (["en", "ja", "zh-hant", "th"] as const).flatMap((locale) => Object.keys(jibangCopy(locale).page.sourceNames));
    expect(new Set([...SANG_SOURCES, ...ORDER_SOURCES, ...JIBANG_SOURCES, ...AFTER_SOURCES, ...abroad])).toEqual(new Set(Object.keys(JESA_SOURCES)));
  });

  it("검색에 나가는 글과 화면 제목에 해를 적지 않는다", () => {
    for (const kind of ["jesa", "jesa_sang", "jesa_jibang", "jesa_49jae"] as const) expect(Object.values(jesaTexts(kind, "ko")).join(" ")).not.toMatch(/\d{4}/);
  });
});
