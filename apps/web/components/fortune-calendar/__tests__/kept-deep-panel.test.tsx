// @vitest-environment jsdom

/**
 * 결과 페이지 남은 판(`KeptDeepPanel`)을 열기 전·연 판·모두 떠남으로 그려, 문서 순서와 지운 그룹·나온 그룹 문구, 열어보기 요청 본문을 jsdom 에서 확인한다. (V3 중 이 컴포넌트의 몫)
 * 요소 이름은 context/TASK-5.md 10.2절 표의 이름이다. 구현이 내는 값에서 만들지 않았다.
 * 요청은 전역 fetch 대역이 받는다. 루트 vitest 설정에 globals 가 없어서 afterEach 로 cleanup 과 전역 되돌리기를 직접 부른다.
 */

import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

// 무료 열기 전의 유료 흐름을 본다(ADR-0069 2.8).
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));

import type { KeptDeepPanelView, KeptPanelState } from "@/server/groups/kept-view";

import { KEPT_PANEL_MESSAGES_KO } from "../group-messages";
import { KeptDeepPanel } from "../KeptDeepPanel";
import { periodDeepMessagesKo } from "../messages";

afterEach(cleanup);
afterEach(() => {
  vi.unstubAllGlobals();
});

const AXES = [{ id: "pace" as const, label: "속도", score: 72, reading: "속도 풀이 문장" }];

function panelOf(state: KeptPanelState, reason: KeptDeepPanelView["reason"] = "deleted"): KeptDeepPanelView {
  return { purchaseId: "p-1", groupId: "g-1", groupCreatedAt: new Date("2027-02-03T03:00:00+09:00"), year: 2027, reason, state };
}

function renderPanel(panel: KeptDeepPanelView, showPaidNotice = false) {
  return render(
    createElement(KeptDeepPanel, {
      resultId: "r-1",
      panel,
      messages: KEPT_PANEL_MESSAGES_KO,
      deepMessages: periodDeepMessagesKo("group-deep", "2027", false),
      showPaidNotice,
    }),
  );
}

function names(container: HTMLElement): string[] {
  return Array.from(container.querySelectorAll("[data-ux-key]")).map((el) => (el.getAttribute("data-ux-key") ?? "").replace("ux.fortune_calendar.09.", ""));
}

function byKey(container: HTMLElement, name: string): HTMLElement | null {
  return container.querySelector<HTMLElement>(`[data-ux-key="ux.fortune_calendar.09.${name}"]`);
}

const HEAD = ["kept_area", "kept_title", "kept_group", "kept_notice"];

describe("남은 판의 상태별 표시", () => {
  it("열기 전이면 제목·그룹 줄·까닭 문장 뒤에 목차와 안내, 열어보기 버튼이 나온다", () => {
    const { container } = renderPanel(panelOf({ kind: "pre_open", toc: ["축별 점수", "축별 풀이", "같이 일하는 요령"] }));
    expect(names(container)).toEqual([...HEAD, "toc_heading", "toc", "toc_item", "toc_item", "toc_item", "pre_open_notice", "open_notice", "open_button"]);
    expect(byKey(container, "kept_title")?.textContent).toBe(KEPT_PANEL_MESSAGES_KO.title(2027));
  });

  it("연 판이면 동료마다 카드에 표시·축 점수·풀이·요령이 나오고 결제 복귀 요청이면 결제 확인 문구가 까닭 문장 뒤에 낀다", () => {
    const state: KeptPanelState = { kind: "opened", members: [{ memberNo: 3, axes: AXES, workTip: "요령 문장" }] };
    const { container } = renderPanel(panelOf(state), true);
    expect(names(container)).toEqual([...HEAD, "paid_notice", "deep_member", "deep_member_label", "axis_score", "axis_reading", "work_tips"]);
    expect(byKey(container, "deep_member_label")?.textContent).toBe("동료 3");
    expect(byKey(container, "axis_score")?.textContent).toBe("속도 · 72점");
  });

  it("동료가 모두 떠났으면 머리 부분 뒤에 떠났다는 문구만 나온다", () => {
    const { container } = renderPanel(panelOf({ kind: "all_left" }));
    expect(names(container)).toEqual([...HEAD, "all_left_notice"]);
    expect(byKey(container, "all_left_notice")?.textContent).toBe("동료가 모두 떠나 보여 줄 궁합이 없어요.");
  });
});

describe("지운 그룹과 나온 그룹", () => {
  it.each([
    { reason: "deleted" as const, group: "2027년 2월 3일에 만든 그룹 · 지워진 그룹", notice: "그룹은 지워졌지만" },
    { reason: "left" as const, group: "2027년 2월 3일에 만든 그룹 · 내가 나온 그룹", notice: "그룹에서 나왔지만" },
  ])("$reason 이면 그룹 줄과 까닭 문장이 그 경우의 문구로 나온다", ({ reason, group, notice }) => {
    const { container } = renderPanel(panelOf({ kind: "all_left" }, reason));
    expect(byKey(container, "kept_group")?.textContent).toBe(group);
    expect(byKey(container, "kept_notice")?.textContent?.startsWith(notice)).toBe(true);
  });
});

describe("열어보기", () => {
  it("열기 전 판에서 열어보기를 누르면 이 결과 번호를 싣고 한 번 요청하고 성공하면 동료 카드로 바뀐다", async () => {
    const fetchSpy = vi.fn(async (_url: string, _init?: RequestInit) =>
      Response.json({ status: "opened", body: { product: "group-deep", body: { year: 2027, members: [{ memberNo: 1, axes: AXES, workTip: "열린 요령" }] } } }),
    );
    vi.stubGlobal("fetch", fetchSpy);
    const { container } = renderPanel(panelOf({ kind: "pre_open", toc: ["축별 점수", "축별 풀이", "같이 일하는 요령"] }));
    fireEvent.click(byKey(container, "open_button") as HTMLElement);
    await waitFor(() => expect(byKey(container, "deep_member")).not.toBeNull());
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    const init = fetchSpy.mock.calls[0]?.[1] as RequestInit;
    expect(JSON.parse(init.body as string)).toEqual({ product: "group-deep", subjectId: "g-1", periodKey: "2027", viewerResultId: "r-1" });
    expect(document.activeElement).toBe(byKey(container, "deep_member_label"));
    expect(byKey(container, "open_button")).toBeNull();
  });
});
