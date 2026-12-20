// @vitest-environment node
/**
 * 페이지 렌더 도우미가 params·searchParams 를 Promise 로 넘기고, data-ux-key 를 문서 순서로 읽고,
 * 같은 Key 가 여럿인 영역을 제목 글자로 가르는지 확인한다.
 */

import { describe, expect, it, vi } from "vitest";

import { React } from "../open-to-unlock/support/web-modules";
import { areaTextByTitle, renderGuarded, renderPageModule, uxKeysInOrder } from "./support/render";
import type { PageModule } from "./support/render";

// 무료 열기(ADR-0069 2.8)를 끈 갈래로 범위를 줄인다. 켠 갈래는 epic-20261220 TC-019·020 이 본다.
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));

const TWO_DEEP_AREAS = `
  <section data-ux-key="ux.fortune_calendar.01.week_area">
    <h2 data-ux-key="ux.fortune_calendar.01.week_title">이번 주</h2>
    <div data-ux-key="ux.fortune_calendar.01.deep_area">
      <h3 data-ux-key="ux.fortune_calendar.01.deep_title">이번 주 상세</h3>
      <button data-ux-key="ux.fortune_calendar.01.buy_button">구매</button>
    </div>
    <div data-ux-key="ux.fortune_calendar.01.deep_area">
      <h3 data-ux-key="ux.fortune_calendar.01.deep_title"> 10월 12일 주 상세 </h3>
      <p data-ux-key="ux.fortune_calendar.01.deep_reading">지난주 풀이 본문</p>
    </div>
  </section>
  <p data-ux-key="ux.fortune_calendar.01.footer">영역 밖</p>`;

const AREA = "ux.fortune_calendar.01.deep_area";
const TITLE = "ux.fortune_calendar.01.deep_title";

describe("env: data-ux-key 문서 순서 읽기", () => {
  it("env: 같은 Key 가 두 번 나오면 나온 차례대로 두 번 담긴다", () => {
    const keys = uxKeysInOrder(TWO_DEEP_AREAS);

    expect(keys.filter((key) => key === AREA)).toHaveLength(2);
    expect(keys.slice(0, 3)).toEqual([
      "ux.fortune_calendar.01.week_area",
      "ux.fortune_calendar.01.week_title",
      AREA,
    ]);
  });
});

describe("env: 같은 Key 영역을 제목으로 가르기", () => {
  it("env: 제목이 이번 주 상세인 영역을 고르면 첫 영역의 글자와 Key 만 나온다", () => {
    const area = areaTextByTitle(TWO_DEEP_AREAS, { areaKey: AREA, titleKey: TITLE, title: "이번 주 상세" });

    expect(area?.text).toContain("구매");
    expect(area?.text).not.toContain("지난주 풀이 본문");
    expect(area?.keys).toEqual([TITLE, "ux.fortune_calendar.01.buy_button"]);
  });

  it("env: 제목 앞뒤 공백은 무시하고 지난 주 영역을 고른다", () => {
    const area = areaTextByTitle(TWO_DEEP_AREAS, { areaKey: AREA, titleKey: TITLE, title: "10월 12일 주 상세" });

    expect(area?.text).toContain("지난주 풀이 본문");
    expect(area?.text).not.toContain("구매");
  });

  it("env: 제목이 일부만 같으면 그 영역을 고르지 않고 null 을 낸다", () => {
    const area = areaTextByTitle(TWO_DEEP_AREAS, { areaKey: AREA, titleKey: TITLE, title: "이번 주" });

    expect(area).toBeNull();
  });
});

describe("env: 페이지 렌더", () => {
  it("env: 페이지 모듈에 params 와 searchParams 를 Promise 로 넘기고 그린 HTML 을 낸다", async () => {
    const seen: { locale?: string; id?: string; week?: string } = {};
    const page: PageModule = {
      default: async (props) => {
        const params = await props.params;
        const query = await props.searchParams;
        Object.assign(seen, { locale: params.locale, id: params.id, week: query.week });
        return React.createElement("p", { "data-ux-key": "ux.fortune_calendar.01.weekly_line" }, "한 줄");
      },
    };

    const html = await renderPageModule(page, { id: "m-fc-x", searchParams: { week: "2026-10-12" } });

    expect(seen).toEqual({ locale: "ko", id: "m-fc-x", week: "2026-10-12" });
    expect(uxKeysInOrder(html)).toEqual(["ux.fortune_calendar.01.weekly_line"]);
  });

  it("env: 보호 경로 목록에 없는 이름은 던진다", async () => {
    await expect(renderGuarded("no-such-route", { id: "m-fc-x" })).rejects.toThrow("목록에 no-such-route 이 없다");
  });

  it("env: 페이지가 아닌 보호 경로 이름은 던진다", async () => {
    await expect(renderGuarded("match-opengraph", { id: "m-fc-x" })).rejects.toThrow("페이지가 아니다");
  });
});
