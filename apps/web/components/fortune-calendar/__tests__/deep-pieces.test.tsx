// @vitest-environment jsdom

/**
 * 결제 확인 문구, 사지 않은 표시, 열린 본문, 지난 기간 목록이 그리는 `data-ux-key` 가 화면 명세 01·03·07 의 Key 표 안에 있고
 * 문서 순서가 표와 같은지 jsdom 에서 확인한다. (V3 중 이 컴포넌트 넷의 몫)
 * Key 표는 context/TASK-5.md 2.2절·4.2절·8.2절을 이 파일에 옮겨 둔 것이다. 구현이 내는 값에서 만들지 않았다.
 * 루트 vitest 설정에 globals 가 없어서 afterEach(cleanup) 을 직접 둔다.
 */

import { cleanup, render } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

// 무료 열기 전의 유료 흐름을 본다(ADR-0069 2.8).
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));

import type { PeriodDeepBody } from "@/server/fortune-calendar/deep-content";
import type { LottoLine } from "@/server/fortune-calendar/lotto";

import { periodDeepMessagesKo } from "../messages";
import { DeepBody } from "../DeepBody";
import { NotBoughtBlock } from "../NotBoughtBlock";
import { PaidNotice } from "../PaidNotice";
import { PastPeriodList } from "../PastPeriodList";

afterEach(cleanup);

const keysOf = (screen: string, names: readonly string[]) => names.map((name) => `ux.fortune_calendar.${screen}.${name}`);

// context/TASK-5.md 2.2절 (화면 01)
const KEY_TABLE_01 = new Set(
  keysOf("01", [
    "deep_area", "deep_title", "paid_notice", "deep_intro", "contents", "contents_item", "buy_button",
    "section_title", "deep_reading", "date_course", "lotto_lines", "lotto_line", "lotto_note",
    "past_weeks", "past_weeks_heading", "past_week_item",
  ]),
);

// context/TASK-5.md 4.2절 (화면 03)
const KEY_TABLE_03 = new Set(
  keysOf("03", [
    "deep_area", "deep_title", "paid_notice", "deep_intro", "contents", "contents_item", "buy_button",
    "section_title", "section_body", "past_years", "past_years_heading", "past_year_item",
  ]),
);

// context/TASK-5.md 8.2절 (화면 07) 중 이 task 의 컴포넌트가 그리는 요소
const KEY_TABLE_07 = new Set(
  keysOf("07", ["paid_notice", "deep_intro", "contents", "contents_item", "buy_button", "past_years", "past_years_heading", "past_year_item"]),
);

const TABLES = { "01": KEY_TABLE_01, "03": KEY_TABLE_03, "07": KEY_TABLE_07 } as const;

function keysInOrder(container: HTMLElement): string[] {
  return Array.from(container.querySelectorAll("[data-ux-key]")).map((el) => el.getAttribute("data-ux-key") ?? "");
}

function expectInTable(screen: "01" | "03" | "07", keys: readonly string[]) {
  for (const key of keys) expect(TABLES[screen].has(key)).toBe(true);
}

describe("결제 확인 문구", () => {
  it("결제 복귀 주소로 그리면 문구가 알림 영역에 나오고 주소에서 paid 인자만 사라져 week 인자는 남는다", () => {
    window.history.replaceState(null, "", "/ko/match/m1?week=2026-10-05&paid=week:2026-10-12");
    const { container } = render(createElement(PaidNotice, { screen: "01", text: "결제가 확인됐어요." }));
    const notice = container.querySelector("[data-ux-key]");
    expect(notice?.getAttribute("data-ux-key")).toBe("ux.fortune_calendar.01.paid_notice");
    expect(notice?.getAttribute("role")).toBe("status");
    expect(notice?.textContent).toBe("결제가 확인됐어요.");
    expect(window.location.search).toBe("?week=2026-10-05");
    expect(window.location.pathname).toBe("/ko/match/m1");
  });

  it("paid 인자만 있는 주소로 그리면 물음표까지 사라진다", () => {
    window.history.replaceState(null, "", "/ko/result/r1?paid=year:2026");
    render(createElement(PaidNotice, { screen: "03", text: "결제가 확인됐어요." }));
    expect(window.location.search).toBe("");
  });
});

describe("사지 않은 표시", () => {
  it.each([
    ["01", "week-deep", "2026-10-12"],
    ["03", "year-deep", "2026"],
    ["07", "group-deep", "2026"],
  ] as const)("화면 %s 를 그리면 소개 담긴 것 목록 구매 링크 순서로 모두 표 안의 Key 가 나온다", (screen, product, periodKey) => {
    const messages = periodDeepMessagesKo(product, periodKey, true).notBought;
    const { container } = render(createElement(NotBoughtBlock, { screen, messages, buyHref: "/ko/checkout" }));
    const keys = keysInOrder(container);
    expect(keys).toEqual([
      ...keysOf(screen, ["deep_intro", "contents"]),
      ...messages.contents.map(() => `ux.fortune_calendar.${screen}.contents_item`),
      ...keysOf(screen, ["buy_button"]),
    ]);
    expectInTable(screen, keys);
  });

  it("구매 링크를 그리면 부모가 넘긴 주소를 가진 링크 요소가 나온다", () => {
    const messages = periodDeepMessagesKo("week-deep", "2026-10-12", true).notBought;
    const { container } = render(createElement(NotBoughtBlock, { screen: "01", messages, buyHref: "/ko/checkout?week=2026-10-12" }));
    const buy = container.querySelector('[data-ux-key="ux.fortune_calendar.01.buy_button"]');
    expect(buy?.tagName).toBe("A");
    expect(buy?.getAttribute("href")).toBe("/ko/checkout?week=2026-10-12");
  });

  it("담긴 것 항목을 그리면 항목 안에 링크나 버튼이 없다", () => {
    const messages = periodDeepMessagesKo("week-deep", "2026-10-12", true).notBought;
    const { container } = render(createElement(NotBoughtBlock, { screen: "01", messages, buyHref: "/ko/checkout" }));
    expect(container.querySelectorAll('[data-ux-key$=".contents_item"] a, [data-ux-key$=".contents_item"] button')).toHaveLength(0);
  });
});

const LOTTO: readonly LottoLine[] = [
  [3, 11, 19, 24, 32, 41],
  [5, 8, 17, 26, 33, 44],
  [1, 14, 22, 29, 35, 40],
  [7, 12, 18, 27, 38, 45],
  [2, 9, 21, 30, 36, 43],
];

const WEEK_BODY: PeriodDeepBody = {
  product: "week-deep",
  sections: {
    reading: "수요일과 목요일에는 서로의 계획을 먼저 들어 보세요.",
    dateCourse: { timeSlot: "토요일 오후", placeKind: "전시 공간", activity: "작품을 골라 이유 들려주기", text: "토요일 오후 · 전시 공간 · 작품을 골라 이유 들려주기" },
    lotto: LOTTO,
  },
};

const YEAR_BODY: PeriodDeepBody = {
  product: "year-deep",
  sections: [
    { title: "올해의 큰 흐름", body: "쌓아 온 일을 정리하는 해예요." },
    { title: "달마다 흐름", body: "봄에는 사람을 만나요.\n가을에는 쉬어 가요." },
    { title: "올해의 조언", body: "급하게 정하지 마세요." },
  ],
};

describe("열린 본문", () => {
  it("이번 주 본문을 그리면 Key 가 섹션 순서대로 모두 표 안에 있고 로또 줄이 생성 순서와 같다", () => {
    const { container } = render(createElement(DeepBody, { body: WEEK_BODY }));
    const keys = keysInOrder(container);
    expect(keys).toEqual([
      ...keysOf("01", ["section_title", "deep_reading", "section_title", "date_course", "section_title", "lotto_lines"]),
      ...LOTTO.map(() => "ux.fortune_calendar.01.lotto_line"),
      ...keysOf("01", ["lotto_note"]),
    ]);
    expectInTable("01", keys);
    const lines = Array.from(container.querySelectorAll('[data-ux-key="ux.fortune_calendar.01.lotto_line"]')).map((el) => el.textContent);
    expect(lines).toEqual(["3 · 11 · 19 · 24 · 32 · 41", "5 · 8 · 17 · 26 · 33 · 44", "1 · 14 · 22 · 29 · 35 · 40", "7 · 12 · 18 · 27 · 38 · 45", "2 · 9 · 21 · 30 · 36 · 43"]);
  });

  it("올해 본문을 그리면 섹션마다 제목과 본문이 서버가 준 순서로 나오고 Key 가 모두 표 안에 있다", () => {
    const { container } = render(createElement(DeepBody, { body: YEAR_BODY }));
    const keys = keysInOrder(container);
    expect(keys).toEqual(keysOf("03", ["section_title", "section_body", "section_title", "section_body", "section_title", "section_body"]));
    expectInTable("03", keys);
    const titles = Array.from(container.querySelectorAll('[data-ux-key="ux.fortune_calendar.03.section_title"]')).map((el) => el.textContent);
    expect(titles).toEqual(["올해의 큰 흐름", "달마다 흐름", "올해의 조언"]);
  });

  it("첫 섹션 제목에만 초점 이동을 요청하면 첫 제목만 초점을 받고 모든 제목은 tabindex -1 이다", () => {
    const { container } = render(createElement(DeepBody, { body: YEAR_BODY, focusFirst: true }));
    const titles = Array.from(container.querySelectorAll<HTMLElement>('[data-ux-key="ux.fortune_calendar.03.section_title"]'));
    expect(document.activeElement).toBe(titles[0]);
    for (const title of titles) expect(title.getAttribute("tabindex")).toBe("-1");
  });

  it("초점 이동을 요청하지 않으면 어느 제목도 초점을 받지 않는다", () => {
    render(createElement(DeepBody, { body: WEEK_BODY }));
    expect(document.activeElement).toBe(document.body);
  });
});

const WEEK_ITEMS = [
  { periodKey: "2026-10-05", label: "10월 5일 주", href: "?week=2026-10-05" },
  { periodKey: "2026-09-28", label: "9월 28일 주", href: "?week=2026-09-28" },
];

const YEAR_ITEMS = [{ periodKey: "2025", label: "2025년", href: "?year=2025" }];

describe("지난 기간 목록", () => {
  it("항목이 없으면 아무것도 그리지 않는다", () => {
    const { container } = render(createElement(PastPeriodList, { screen: "01", heading: "지난 주 상세", items: [] }));
    expect(container.innerHTML).toBe("");
  });

  it("이번 주 화면에서 두 번째 항목을 고르면 그 항목에만 aria-current 가 붙는다", () => {
    const { container } = render(
      createElement(PastPeriodList, { screen: "01", heading: "지난 주 상세", items: WEEK_ITEMS, selected: "2026-09-28" }),
    );
    const keys = keysInOrder(container);
    expect(keys).toEqual(keysOf("01", ["past_weeks", "past_weeks_heading", "past_week_item", "past_week_item"]));
    expectInTable("01", keys);
    const links = Array.from(container.querySelectorAll("a"));
    expect(links.map((a) => a.getAttribute("aria-current"))).toEqual([null, "true"]);
    expect(links.map((a) => a.getAttribute("href"))).toEqual(["?week=2026-10-05", "?week=2026-09-28"]);
  });

  it.each(["03", "07"] as const)("화면 %s 에서는 해 목록 Key 로 그리고 고른 항목이 없으면 aria-current 가 어디에도 없다", (screen) => {
    const { container } = render(createElement(PastPeriodList, { screen, heading: "지난해", items: YEAR_ITEMS }));
    const keys = keysInOrder(container);
    expect(keys).toEqual(keysOf(screen, ["past_years", "past_years_heading", "past_year_item"]));
    expectInTable(screen, keys);
    expect(container.querySelector("[aria-current]")).toBeNull();
  });
});
