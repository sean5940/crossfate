// @vitest-environment jsdom

/**
 * 고른 지난해 요령 자리(`GroupTipsArea`)를 열기 전·연 뒤·모두 떠남으로 그리고, 열어보기 성공 때 `router.refresh()` 를 부르는 조건을 jsdom 에서 확인한다. (V3 중 이 컴포넌트의 몫)
 * 요소 이름은 context/TASK-5.md 8.2절 표의 이름이다. 구현이 내는 값에서 만들지 않았다.
 * 라우터는 `next/navigation` 대역으로 바꾸고, 요청은 전역 fetch 대역이 받는다. 루트 vitest 설정에 globals 가 없어서 afterEach 로 cleanup 과 전역 되돌리기를 직접 부른다.
 */

import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

// 무료 열기 전의 유료 흐름을 본다(ADR-0069 2.8).
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));

import type { GroupTipsView } from "@/server/groups/group-deep-view";

import { GroupTipsArea } from "../GroupTipsArea";
import { GROUP_PAGE_MESSAGES_KO } from "../group-messages";
import { periodDeepMessagesKo } from "../messages";

const refresh = vi.hoisted(() => vi.fn());
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh, replace: vi.fn() }) }));

afterEach(cleanup);
afterEach(() => {
  vi.unstubAllGlobals();
  refresh.mockClear();
});

function renderArea(view: GroupTipsView | { kind: "all_left" }, axesOpen: boolean, showPaidNotice = false) {
  return render(
    createElement(GroupTipsArea, {
      groupId: "g-1",
      viewerResultId: "r-1",
      year: 2026,
      view,
      axesOpen,
      messages: GROUP_PAGE_MESSAGES_KO,
      deepMessages: periodDeepMessagesKo("group-deep", "2026", false),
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

const OPENED_RESPONSE = {
  status: "opened",
  body: { product: "group-deep", body: { year: 2026, members: [{ memberNo: 2, axes: [], workTip: "고른 해 요령 문장" }] } },
};

describe("요령 부분의 상태별 표시", () => {
  it("열기 전이면 해를 넣은 머리말 뒤에 요령 하나짜리 목차와 열어보기 버튼이 나온다", () => {
    const { container } = renderArea({ kind: "pre_open", year: 2026, toc: ["같이 일하는 요령"] }, true);
    expect(names(container)).toEqual(["tips_area", "tips_title", "toc_heading", "toc", "toc_item", "pre_open_notice", "open_notice", "open_button"]);
    expect(byKey(container, "tips_title")?.textContent).toBe("2026년 같이 일하는 요령");
  });

  it("이미 연 해면 머리말 뒤에 동료마다 요령 줄이 나오고 결제 복귀 요청이면 결제 확인 문구가 머리말 바로 뒤에 낀다", () => {
    const view: GroupTipsView = { kind: "opened", year: 2026, tips: [{ memberNo: 1, workTip: "첫째 요령" }, { memberNo: 3, workTip: "셋째 요령" }] };
    const { container } = renderArea(view, true, true);
    expect(names(container)).toEqual([
      "tips_area", "tips_title", "paid_notice",
      "tip_member", "tip_member_label", "work_tips",
      "tip_member", "tip_member_label", "work_tips",
    ]);
    expect(Array.from(container.querySelectorAll('[data-ux-key$=".tip_member_label"]')).map((el) => el.textContent)).toEqual(["동료 1", "동료 3"]);
  });

  it("동료가 모두 떠났으면 요령 부분 없이 떠났다는 문구만 나온다", () => {
    const { container } = renderArea({ kind: "all_left" }, true);
    expect(names(container)).toEqual(["all_left_notice"]);
  });
});

describe("열어보기 성공 뒤 다시 그리기", () => {
  it("축 부분이 닫힌 채 요령을 열면 요령 줄이 나오고 같은 주소를 다시 그리도록 요청한다", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => Response.json(OPENED_RESPONSE)));
    const { container } = renderArea({ kind: "pre_open", year: 2026, toc: ["같이 일하는 요령"] }, false);
    fireEvent.click(byKey(container, "open_button") as HTMLElement);
    await waitFor(() => expect(byKey(container, "work_tips")).not.toBeNull());
    expect(byKey(container, "work_tips")?.textContent).toBe("고른 해 요령 문장");
    expect(refresh).toHaveBeenCalledTimes(1);
  });

  it("축 부분이 이미 열려 있을 때 요령을 열면 요령 줄만 나오고 다시 그리기 요청은 없다", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => Response.json(OPENED_RESPONSE)));
    const { container } = renderArea({ kind: "pre_open", year: 2026, toc: ["같이 일하는 요령"] }, true);
    fireEvent.click(byKey(container, "open_button") as HTMLElement);
    await waitFor(() => expect(byKey(container, "work_tips")).not.toBeNull());
    expect(refresh).not.toHaveBeenCalled();
  });
});
