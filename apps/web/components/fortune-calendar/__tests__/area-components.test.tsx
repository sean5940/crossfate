// @vitest-environment jsdom

/**
 * 이번 주 영역, 올해 영역, 그해 궁합 한 줄이 그리는 `data-ux-key` 가 화면 명세 01·03 의 Key 표 안에 있고
 * 문서 순서가 표와 같은지 jsdom 에서 확인한다. (V3 중 영역 컴포넌트 몫)
 * Key 표는 context/TASK-5.md 2.2절과 4.2절을 이 파일에 옮겨 둔 것이다. 구현이 내는 값에서 만들지 않았다.
 * 루트 vitest 설정에 globals 가 없어서 afterEach(cleanup) 을 직접 둔다.
 */

import { cleanup, render } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, describe, expect, it } from "vitest";

import type { MatchWeekView } from "@/server/fortune-calendar/match-week-view";
import type { ResultYearView } from "@/server/fortune-calendar/result-year-view";

import { WEEK_AREA_MESSAGES_KO, YEAR_AREA_MESSAGES_KO } from "../messages";
import { WeekArea } from "../WeekArea";
import { YearArea } from "../YearArea";
import { YearMatchLine } from "../YearMatchLine";

afterEach(cleanup);

const prefix01 = (names: readonly string[]) => names.map((name) => `ux.fortune_calendar.01.${name}`);
const prefix03 = (names: readonly string[]) => names.map((name) => `ux.fortune_calendar.03.${name}`);

// context/TASK-5.md 2.2절 (화면 01) 요소 이름 전부
const KEY_TABLE_01 = new Set(
  prefix01([
    "week_area", "week_title", "week_range", "weekly_line", "next_change_notice", "home_screen_notice",
    "deep_area", "deep_title", "paid_notice", "deep_intro", "contents", "contents_item", "buy_button",
    "toc_heading", "toc", "toc_item", "pre_open_notice", "anyone_opens_notice", "open_button", "open_progress", "open_error",
    "section_title", "deep_reading", "date_course", "lotto_lines", "lotto_line", "lotto_note",
    "past_weeks", "past_weeks_heading", "past_week_item", "year_match_title", "year_match_line",
  ]),
);

// context/TASK-5.md 4.2절 (화면 03) 요소 이름 전부
const KEY_TABLE_03 = new Set(
  prefix03([
    "year_area", "year_title", "year_fortune", "next_change_notice", "home_screen_notice",
    "deep_area", "deep_title", "paid_notice", "deep_intro", "contents", "contents_item", "buy_button",
    "toc_heading", "toc", "toc_item", "pre_open_notice", "anyone_opens_notice", "open_button", "open_progress", "open_error",
    "section_title", "section_body", "past_years", "past_years_heading", "past_year_item",
  ]),
);

function keysInOrder(container: HTMLElement): string[] {
  return Array.from(container.querySelectorAll("[data-ux-key]")).map((el) => el.getAttribute("data-ux-key") ?? "");
}

const WEEK_VIEW: MatchWeekView = {
  week: "2026-10-12",
  weekRange: "10월 12일(월) ~ 10월 18일(일)",
  line: "서로의 말을 끝까지 들어 주면 작은 오해가 쉽게 풀리는 주예요.",
  nextChange: "2026-10-19",
  yearMatch: { year: 2026, line: "2026년에는 서로의 속도를 맞추는 연습이 관계를 단단하게 만들어요." },
  current: { kind: "not_bought", product: "week-deep", subjectId: "m1", periodKey: "2026-10-12", contents: [] },
  pastWeeks: [],
  selected: null,
  paid: null,
};

const YEAR_VIEW: ResultYearView = {
  year: 2026,
  fortune: "2026년은 쌓아 온 일을 정리하고 다음 걸음을 고르는 해예요.",
  nextChangeYear: 2027,
  current: { kind: "not_bought", product: "year-deep", subjectId: "r1", periodKey: "2026", contents: [] },
  pastYears: [],
  selected: null,
  paid: null,
};

describe("이번 주 영역 (화면 01)", () => {
  it("이번 주 영역을 그리면 Key 가 제목, 주 범위, 한 줄 운세, 다음 주 안내, 홈 화면 안내 순서로 모두 표 안에 있다", () => {
    const { container } = render(createElement(WeekArea, { view: WEEK_VIEW, messages: WEEK_AREA_MESSAGES_KO }));
    const keys = keysInOrder(container);
    expect(keys).toEqual(
      prefix01(["week_area", "week_title", "week_range", "weekly_line", "next_change_notice", "home_screen_notice"]),
    );
    for (const key of keys) expect(KEY_TABLE_01.has(key)).toBe(true);
  });

  it("다음 월요일이 이번 주 월요일과 다르면 다음 주 안내에 다음 월요일 날짜가 나온다", () => {
    const { container } = render(createElement(WeekArea, { view: WEEK_VIEW, messages: WEEK_AREA_MESSAGES_KO }));
    const notice = container.querySelector('[data-ux-key="ux.fortune_calendar.01.next_change_notice"]');
    expect(notice?.textContent).toBe("이번 주 운세는 10월 19일 월요일에 바뀌어요.");
  });
});

describe("올해 영역 (화면 03)", () => {
  it("올해 영역을 그리면 Key 가 제목, 올해 운세, 새해 안내, 홈 화면 안내 순서로 모두 표 안에 있다", () => {
    const { container } = render(createElement(YearArea, { view: YEAR_VIEW, messages: YEAR_AREA_MESSAGES_KO }));
    const keys = keysInOrder(container);
    expect(keys).toEqual(prefix03(["year_area", "year_title", "year_fortune", "next_change_notice", "home_screen_notice"]));
    for (const key of keys) expect(KEY_TABLE_03.has(key)).toBe(true);
  });

  it("올해와 다음 해가 다르면 제목에는 올해가, 새해 안내에는 다음 해가 나온다", () => {
    const { container } = render(createElement(YearArea, { view: YEAR_VIEW, messages: YEAR_AREA_MESSAGES_KO }));
    expect(container.querySelector('[data-ux-key="ux.fortune_calendar.03.year_title"]')?.textContent).toBe(
      YEAR_AREA_MESSAGES_KO.title(2026),
    );
    expect(container.querySelector('[data-ux-key="ux.fortune_calendar.03.next_change_notice"]')?.textContent).toBe(
      "올해 운세는 2027년 1월 1일에 바뀌어요.",
    );
  });
});

describe("그해 궁합 한 줄 (화면 01)", () => {
  it("연도와 문장을 넘기면 루트 하나 안에 제목과 문장이 표 안의 Key 순서로 나온다", () => {
    const { container } = render(createElement(YearMatchLine, { year: WEEK_VIEW.yearMatch.year, line: WEEK_VIEW.yearMatch.line }));
    expect(container.children).toHaveLength(1);
    const keys = keysInOrder(container);
    expect(keys).toEqual(prefix01(["year_match_title", "year_match_line"]));
    for (const key of keys) expect(KEY_TABLE_01.has(key)).toBe(true);
    expect(container.querySelector('[data-ux-key="ux.fortune_calendar.01.year_match_title"]')?.textContent).toBe("2026년 두 사람");
    expect(container.querySelector('[data-ux-key="ux.fortune_calendar.01.year_match_line"]')?.textContent).toBe(WEEK_VIEW.yearMatch.line);
  });
});
