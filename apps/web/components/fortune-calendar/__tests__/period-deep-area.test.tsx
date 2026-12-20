// @vitest-environment jsdom

/**
 * 이번 주·올해 상세 자리(`PeriodDeepArea`)를 사지 않음·열기 전·연 뒤로 렌더해, 나오는 `data-ux-key` 가 전부 화면 명세 01·03 의 Key 표 안에 있고
 * 문서 순서가 ADR-0006 2절 컴포넌트 부연과 같은지 jsdom 에서 확인한다. (V3 중 이 컴포넌트의 몫, V1 의 일부)
 * Key 표는 context/TASK-5.md 2.2절·4.2절을 이 파일에 옮겨 둔 것이다. 구현이 내는 값에서 만들지 않았다.
 * 사지 않은 자리의 담긴 것 항목은 서버 목록(`deepOutline`)을 쓰므로, 화면 문구 상수와 같은지도 여기서 본다.
 * 루트 vitest 설정에 globals 가 없어서 afterEach 로 cleanup 과 전역 되돌리기를 직접 부른다.
 */

import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

// 무료 열기 전의 유료 흐름을 본다(ADR-0069 2.8).
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));

import { deepOutline } from "@/server/fortune-calendar/deep-content";
import type { PeriodDeepBody } from "@/server/fortune-calendar/deep-content";
import type { PeriodDeepView } from "@/server/fortune-calendar/period-deep-view";

import { periodDeepMessagesKo } from "../messages";
import { PeriodDeepArea } from "../PeriodDeepArea";

// 서버 전용 모듈을 시험 환경에서 불러오기 위한 대역이다. 클라이언트 컴포넌트는 이 모듈을 가져오지 않는다.
vi.mock("@/node_modules/server-only/index.js", () => ({}));

afterEach(cleanup);
afterEach(() => {
  vi.unstubAllGlobals();
});

const keysOf = (screen: string, names: readonly string[]) => names.map((name) => `ux.fortune_calendar.${screen}.${name}`);

// context/TASK-5.md 2.2절 (화면 01) 중 상세 자리 이하
const KEY_TABLE_01 = new Set(
  keysOf("01", [
    "deep_area", "deep_title", "paid_notice", "deep_intro", "contents", "contents_item", "buy_button",
    "toc_heading", "toc", "toc_item", "pre_open_notice", "anyone_opens_notice", "open_button", "open_progress", "open_error",
    "section_title", "deep_reading", "date_course", "lotto_lines", "lotto_line", "lotto_note",
  ]),
);

// context/TASK-5.md 4.2절 (화면 03) 중 상세 자리 이하
const KEY_TABLE_03 = new Set(
  keysOf("03", [
    "deep_area", "deep_title", "paid_notice", "deep_intro", "contents", "contents_item", "buy_button",
    "toc_heading", "toc", "toc_item", "pre_open_notice", "anyone_opens_notice", "open_button", "open_progress", "open_error",
    "section_title", "section_body",
  ]),
);

type Product = "week-deep" | "year-deep";

const PRODUCTS: readonly { product: Product; screen: "01" | "03"; periodKey: string; table: Set<string> }[] = [
  { product: "week-deep", screen: "01", periodKey: "2026-10-12", table: KEY_TABLE_01 },
  { product: "year-deep", screen: "03", periodKey: "2026", table: KEY_TABLE_03 },
];

const TOC = ["첫째 항목", "둘째 항목", "셋째 항목"];

const WEEK_BODY: PeriodDeepBody = {
  product: "week-deep",
  sections: {
    reading: "이번 주는 두 사람의 속도가 달라 보이기 쉬워요.",
    dateCourse: { timeSlot: "토요일 오후", placeKind: "전시 공간", activity: "작품 고르기", text: "토요일 오후 · 전시 공간 · 작품 고르기" },
    lotto: [
      [3, 11, 19, 24, 32, 41],
      [5, 8, 17, 26, 33, 44],
      [1, 14, 22, 29, 35, 40],
      [7, 12, 18, 27, 38, 45],
      [2, 9, 21, 30, 36, 43],
    ],
  },
};

const YEAR_BODY: PeriodDeepBody = {
  product: "year-deep",
  sections: [
    { title: "올해의 큰 흐름", body: "쌓아 온 일을 정리하는 해예요." },
    { title: "달마다 흐름", body: "상반기에는 준비해요." },
    { title: "올해의 조언", body: "급한 결정은 한 번 더 확인해요." },
  ],
};

function viewOf(kind: PeriodDeepView["kind"], product: Product, periodKey: string): PeriodDeepView {
  const base = { product, subjectId: "subject-1", periodKey };
  if (kind === "not_bought") return { kind, ...base, contents: deepOutline(product) };
  if (kind === "pre_open") return { kind, ...base, toc: TOC };
  return { kind, ...base, body: product === "week-deep" ? WEEK_BODY : YEAR_BODY };
}

function renderArea(kind: PeriodDeepView["kind"], product: Product, periodKey: string, showPaidNotice?: boolean) {
  const messages = periodDeepMessagesKo(product, periodKey, true);
  return render(createElement(PeriodDeepArea, { view: viewOf(kind, product, periodKey), messages, buyHref: "/ko/checkout", showPaidNotice }));
}

function keysInOrder(container: HTMLElement): string[] {
  return Array.from(container.querySelectorAll("[data-ux-key]")).map((el) => el.getAttribute("data-ux-key") ?? "");
}

function keyOf(container: HTMLElement, screen: string, element: string): HTMLElement | null {
  return container.querySelector<HTMLElement>(`[data-ux-key="ux.fortune_calendar.${screen}.${element}"]`);
}

describe("사지 않은 상세 자리", () => {
  it.each(PRODUCTS)("$product 를 사지 않은 채 그리면 Key 가 표 안에 있고 제목 뒤에 소개, 담긴 것, 구매 버튼 순서로 나온다", ({ product, screen, periodKey, table }) => {
    const { container } = renderArea("not_bought", product, periodKey);
    const keys = keysInOrder(container);
    for (const key of keys) expect(table.has(key), key).toBe(true);
    const itemCount = deepOutline(product).length;
    const expected = ["deep_area", "deep_title", "deep_intro", "contents", ...Array<string>(itemCount).fill("contents_item"), "buy_button"].map(
      (name) => `ux.fortune_calendar.${screen}.${name}`,
    );
    expect(keys).toEqual(expected);
  });

  it("결제 복귀 요청이어도 사지 않은 자리에는 결제 확인 문구가 나오지 않는다", () => {
    const { container } = renderArea("not_bought", "week-deep", "2026-10-12", true);
    expect(keyOf(container, "01", "paid_notice")).toBeNull();
  });

  it.each(["week-deep", "year-deep", "group-deep"] as const)(
    "%s 의 담긴 것 항목은 서버 목록과 화면 문구 상수가 글자 그대로 같다",
    (product) => {
      expect(periodDeepMessagesKo(product, product === "week-deep" ? "2026-10-12" : "2027", true).notBought.contents).toEqual(deepOutline(product));
    },
  );
});

describe("열기 전 상세 자리", () => {
  it.each(PRODUCTS)("$product 를 열기 전으로 그리면 Key 가 표 안에 있고 제목 뒤에 목차, 안내, 고지, 열어보기 버튼 순서로 나온다", ({ product, screen, periodKey, table }) => {
    const { container } = renderArea("pre_open", product, periodKey);
    const keys = keysInOrder(container);
    for (const key of keys) expect(table.has(key), key).toBe(true);
    const expected = ["deep_area", "deep_title", "toc_heading", "toc", "toc_item", "toc_item", "toc_item", "pre_open_notice", "anyone_opens_notice", "open_button"].map(
      (name) => `ux.fortune_calendar.${screen}.${name}`,
    );
    expect(keys).toEqual(expected);
  });

  it.each(PRODUCTS)("$product 를 결제 복귀 요청으로 열기 전에 그리면 제목 바로 뒤에 결제 확인 문구가 나온다", ({ product, screen, periodKey, table }) => {
    const { container } = renderArea("pre_open", product, periodKey, true);
    const keys = keysInOrder(container);
    for (const key of keys) expect(table.has(key), key).toBe(true);
    expect(keys.slice(0, 4)).toEqual(["deep_area", "deep_title", "paid_notice", "toc_heading"].map((name) => `ux.fortune_calendar.${screen}.${name}`));
  });

  it("열어보기가 성공하면 같은 자리가 본문으로 바뀌어 목차와 열어보기 버튼이 사라지고 deep_area 는 하나로 남는다", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => Response.json({ status: "opened", body: WEEK_BODY })));
    const { container } = renderArea("pre_open", "week-deep", "2026-10-12");
    const button = keyOf(container, "01", "open_button");
    if (button === null) throw new Error("open_button 이 없다");
    fireEvent.click(button);
    await waitFor(() => expect(keyOf(container, "01", "section_title")).not.toBeNull());
    expect(container.querySelectorAll('[data-ux-key="ux.fortune_calendar.01.deep_area"]')).toHaveLength(1);
    expect(keyOf(container, "01", "toc")).toBeNull();
    expect(keyOf(container, "01", "open_button")).toBeNull();
    expect(keyOf(container, "01", "deep_title")).not.toBeNull();
  });
});

describe("연 뒤 상세 자리", () => {
  it.each(PRODUCTS)("$product 를 연 상태로 그리면 Key 가 표 안에 있고 목차와 열어보기 버튼 없이 본문 섹션 제목이 나온다", ({ product, screen, periodKey, table }) => {
    const { container } = renderArea("opened", product, periodKey);
    for (const key of keysInOrder(container)) expect(table.has(key), key).toBe(true);
    expect(keyOf(container, screen, "toc")).toBeNull();
    expect(keyOf(container, screen, "open_button")).toBeNull();
    expect(keyOf(container, screen, "section_title")).not.toBeNull();
    expect(document.activeElement).toBe(document.body);
  });
});
