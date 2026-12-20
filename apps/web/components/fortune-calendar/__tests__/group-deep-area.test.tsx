// @vitest-environment jsdom

/**
 * 내 기준 그룹 상세 자리(`GroupDeepArea`)를 사지 않음·열기 전·축 부분 열림·모두 떠남으로 그려, 상태마다 문서 순서와 열어보기 성공 뒤 동작을 jsdom 에서 확인한다. (V3 중 이 컴포넌트의 몫)
 * 요소 이름은 context/TASK-5.md 8.2절 표의 이름이다. 구현이 내는 값에서 만들지 않았다.
 * 라우터는 `next/navigation` 대역으로 바꾸고, 요청은 전역 fetch 대역이 받는다. 루트 vitest 설정에 globals 가 없어서 afterEach 로 cleanup 과 전역 되돌리기를 직접 부른다.
 */

import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

// 무료 열기 전의 유료 흐름을 본다(ADR-0069 2.8).
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));

import type { GroupAxisMember } from "@/server/groups/group-deep-content";
import type { GroupDeepView } from "@/server/groups/group-deep-view";

import { GroupDeepArea } from "../GroupDeepArea";
import { GROUP_PAGE_MESSAGES_KO } from "../group-messages";
import { periodDeepMessagesKo } from "../messages";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn(), replace: vi.fn() }) }));

afterEach(cleanup);
afterEach(() => {
  vi.unstubAllGlobals();
});

const AXES: GroupAxisMember[] = [
  { memberNo: 1, axes: [{ id: "pace", label: "속도", score: 72, reading: "속도 풀이 문장" }, { id: "structure", label: "계획", score: 58, reading: "계획 풀이 문장" }] },
];

const TOC = ["축별 점수", "축별 풀이", "같이 일하는 요령"];

function renderArea(view: GroupDeepView, showPaidNotice = false) {
  const deepMessages = periodDeepMessagesKo("group-deep", "2027", true);
  return render(
    createElement(GroupDeepArea, {
      groupId: "g-1",
      viewerResultId: "r-1",
      view,
      messages: GROUP_PAGE_MESSAGES_KO,
      deepMessages,
      buyHref: "/ko/group/g-1/buy",
      showPaidNotice,
    }),
  );
}

function names(container: HTMLElement): string[] {
  return Array.from(container.querySelectorAll("[data-ux-key]")).map((el) => (el.getAttribute("data-ux-key") ?? "").replace("ux.fortune_calendar.07.", ""));
}

function byKey(container: HTMLElement, name: string): HTMLElement | null {
  return container.querySelector<HTMLElement>(`[data-ux-key="ux.fortune_calendar.07.${name}"]`);
}

const PRE_OPEN_NAMES = ["toc_heading", "toc", "toc_item", "toc_item", "toc_item", "pre_open_notice", "open_notice", "open_button"];

describe("자리의 상태별 문서 순서", () => {
  it("사지 않은 해면 제목 뒤에 소개, 담긴 것 세 개, 구매 링크 순서로 나오고 결제 확인 문구는 없다", () => {
    const { container } = renderArea({ kind: "not_bought", year: 2027, contents: TOC }, true);
    expect(names(container)).toEqual(["deep_area", "deep_title", "deep_intro", "contents", "contents_item", "contents_item", "contents_item", "buy_button"]);
    expect(byKey(container, "buy_button")?.getAttribute("href")).toBe("/ko/group/g-1/buy");
  });

  it("열기 전이면 제목 뒤에 목차와 안내, 열어보기 버튼이 나오고 결제 복귀 요청이면 결제 확인 문구가 제목 바로 뒤에 낀다", () => {
    const plain = renderArea({ kind: "pre_open", year: 2027, toc: TOC });
    expect(names(plain.container)).toEqual(["deep_area", "deep_title", ...PRE_OPEN_NAMES]);
    cleanup();
    const paid = renderArea({ kind: "pre_open", year: 2027, toc: TOC }, true);
    expect(names(paid.container)).toEqual(["deep_area", "deep_title", "paid_notice", ...PRE_OPEN_NAMES]);
  });

  it("축 부분이 열려 있고 지금 해 요령이 열기 전이면 동료 카드 뒤에 요령 부분의 열기 전 표시가 이어진다", () => {
    const { container } = renderArea({ kind: "axes_open", axes: AXES, current: { kind: "pre_open", year: 2027, toc: ["같이 일하는 요령"] } });
    expect(names(container)).toEqual([
      "deep_area", "deep_title",
      "deep_member", "deep_member_label", "axis_score", "axis_reading", "axis_score", "axis_reading",
      "tips_area", "tips_title", "toc_heading", "toc", "toc_item", "pre_open_notice", "open_notice", "open_button",
    ]);
    expect(byKey(container, "axis_score")?.textContent).toBe("속도 · 72점");
  });

  it("축 부분이 열려 있고 지금 해 요령을 사지 않았으면 요령 부분에 소개와 구매 링크가 나온다", () => {
    const { container } = renderArea({ kind: "axes_open", axes: AXES, current: { kind: "not_bought", year: 2028 } });
    expect(names(container).slice(-4)).toEqual(["tips_area", "tips_title", "tips_intro", "buy_button"]);
    expect(byKey(container, "tips_title")?.textContent).toBe("2028년 같이 일하는 요령");
  });

  it("축 부분이 열려 있고 지금 해 요령도 열려 있으면 동료마다 요령 줄이 나온다", () => {
    const { container } = renderArea({ kind: "axes_open", axes: AXES, current: { kind: "opened", year: 2027, tips: [{ memberNo: 1, workTip: "요령 문장" }] } });
    expect(names(container).slice(-5)).toEqual(["tips_area", "tips_title", "tip_member", "tip_member_label", "work_tips"]);
    expect(byKey(container, "work_tips")?.textContent).toBe("요령 문장");
  });

  it("동료가 모두 떠났으면 제목 뒤에 떠났다는 문구만 나온다", () => {
    const { container } = renderArea({ kind: "all_left" });
    expect(names(container)).toEqual(["deep_area", "deep_title", "all_left_notice"]);
    expect(byKey(container, "all_left_notice")?.textContent).toBe(GROUP_PAGE_MESSAGES_KO.allLeft);
  });
});

describe("열어보기 성공", () => {
  it("열어보기 요청이 성공하면 열기 전 표시가 사라지고 동료 카드가 나오며 첫 동료 표시에 초점이 간다", async () => {
    const fetchSpy = vi.fn(async (_url: string, _init?: RequestInit) =>
      Response.json({
        status: "opened",
        body: { product: "group-deep", body: { year: 2027, members: [{ memberNo: 2, axes: AXES[0]?.axes ?? [], workTip: "요령 문장" }] } },
      }),
    );
    vi.stubGlobal("fetch", fetchSpy);
    const { container } = renderArea({ kind: "pre_open", year: 2027, toc: TOC });
    fireEvent.click(byKey(container, "open_button") as HTMLElement);
    await waitFor(() => expect(byKey(container, "deep_member")).not.toBeNull());
    expect(byKey(container, "open_button")).toBeNull();
    expect(document.activeElement).toBe(byKey(container, "deep_member_label"));
    expect(byKey(container, "deep_member_label")?.textContent).toBe("동료 2");
    expect(byKey(container, "work_tips")?.textContent).toBe("요령 문장");
    const init = fetchSpy.mock.calls[0]?.[1] as RequestInit;
    expect(JSON.parse(init.body as string)).toEqual({ product: "group-deep", subjectId: "g-1", periodKey: "2027", viewerResultId: "r-1" });
  });
});
