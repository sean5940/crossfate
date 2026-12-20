// @vitest-environment jsdom

/**
 * 열기 전 표시와 열어보기 버튼(`PreOpenBlock`)을 jsdom 에서 단독으로 확인한다. (V3 중 이 컴포넌트의 몫, V1 의 일부)
 * Key 표는 context/TASK-5.md 2.2절·4.2절·8.2절·10.2절 중 열기 전 요소를 이 파일에 옮겨 둔 것이다. 구현이 내는 값에서 만들지 않았다.
 * 요청은 전역 fetch 대역이 받는다. 루트 vitest 설정에 globals 가 없어서 afterEach 로 cleanup 과 전역 되돌리기를 직접 부른다.
 */

import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

// 무료 열기 전의 유료 흐름을 본다(ADR-0069 2.8).
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));

import type { PeriodProduct } from "@/server/purchases/purchase-store";

import { periodDeepMessagesKo } from "../messages";
import { PreOpenBlock } from "../PreOpenBlock";

afterEach(cleanup);
afterEach(() => {
  vi.unstubAllGlobals();
});

type Screen = "01" | "03" | "07" | "09";

const CASES: readonly { screen: Screen; product: PeriodProduct; periodKey: string; notice: string }[] = [
  { screen: "01", product: "week-deep", periodKey: "2026-10-12", notice: "anyone_opens_notice" },
  { screen: "03", product: "year-deep", periodKey: "2026", notice: "anyone_opens_notice" },
  { screen: "07", product: "group-deep", periodKey: "2027", notice: "open_notice" },
  { screen: "09", product: "group-deep", periodKey: "2026", notice: "open_notice" },
];

const TOC = ["첫째 항목", "둘째 항목", "셋째 항목"];

function renderBlock(screen: Screen, product: PeriodProduct, periodKey: string, onOpened: (body: unknown) => void = () => undefined) {
  const messages = periodDeepMessagesKo(product, periodKey, true).preOpen;
  const request = { product, subjectId: "subject-1", periodKey };
  const view = render(createElement(PreOpenBlock, { screen, product, toc: TOC, messages, request, onOpened }));
  const button = view.container.querySelector<HTMLButtonElement>(`[data-ux-key="ux.fortune_calendar.${screen}.open_button"]`);
  if (button === null) throw new Error("open_button 이 없다");
  return { ...view, button, messages, request };
}

function keyOf(container: HTMLElement, screen: Screen, element: string): HTMLElement | null {
  return container.querySelector<HTMLElement>(`[data-ux-key="ux.fortune_calendar.${screen}.${element}"]`);
}

const tick = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

const OPENED = { status: "opened", body: { product: "week-deep", sections: {} } };

describe("열기 전 표시", () => {
  it.each(CASES)("화면 $screen 에 그리면 Key 가 표 안에 있고 목차에서 열어보기 버튼까지 문서 순서가 표와 같다", ({ screen, product, periodKey, notice }) => {
    const { container } = renderBlock(screen, product, periodKey);
    const keys = Array.from(container.querySelectorAll("[data-ux-key]")).map((el) => el.getAttribute("data-ux-key"));
    const expected = ["toc_heading", "toc", "toc_item", "toc_item", "toc_item", "pre_open_notice", notice, "open_button"].map((name) => `ux.fortune_calendar.${screen}.${name}`);
    expect(keys).toEqual(expected);
    const button = keyOf(container, screen, "open_button");
    expect(button?.previousElementSibling).toBe(keyOf(container, screen, notice));
  });
});

describe("열어보기 버튼", () => {
  it("응답이 늦을 때 같은 버튼을 네 번 눌러도 요청은 한 번 나가고 버튼은 막힌 채 진행 문구를 보인다", () => {
    const fetchSpy = vi.fn(() => new Promise<Response>(() => undefined));
    vi.stubGlobal("fetch", fetchSpy);
    const { button, messages, container } = renderBlock("07", "group-deep", "2027");
    fireEvent.click(button);
    fireEvent.click(button);
    fireEvent.click(button);
    fireEvent.click(button);
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    expect(button.disabled).toBe(true);
    expect(button.getAttribute("aria-busy")).toBe("true");
    const progress = keyOf(button, "07", "open_progress");
    expect(progress?.getAttribute("role")).toBe("status");
    expect(progress?.textContent).toBe(messages.opening);
    expect(keyOf(container, "07", "open_error")).toBeNull();
  });

  it("서버가 500 으로 답하면 서버 오류 문구가 버튼 아래에 나오고 자동 재전송 없이 버튼이 다시 눌린다", async () => {
    const fetchSpy = vi.fn(async () => Response.json({ status: "error" }, { status: 500 }));
    vi.stubGlobal("fetch", fetchSpy);
    const { button, messages, container } = renderBlock("01", "week-deep", "2026-10-12");
    fireEvent.click(button);
    await waitFor(() => expect(keyOf(container, "01", "open_error")).not.toBeNull());
    const error = keyOf(container, "01", "open_error");
    expect(error?.getAttribute("role")).toBe("alert");
    expect(error?.textContent).toBe(messages.errorServer);
    expect(button.nextElementSibling).toBe(error);
    expect(button.disabled).toBe(false);
    await tick(50);
    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });

  it("요청이 끊기면 오프라인 문구가 나오고 서버 오류 문구와 다르다", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => Promise.reject(new TypeError("Failed to fetch"))));
    const { button, messages, container } = renderBlock("03", "year-deep", "2026");
    fireEvent.click(button);
    await waitFor(() => expect(keyOf(container, "03", "open_error")).not.toBeNull());
    expect(keyOf(container, "03", "open_error")?.textContent).toBe(messages.errorOffline);
    expect(messages.errorOffline).not.toBe(messages.errorServer);
    expect(button.disabled).toBe(false);
  });

  it("200 으로 답해도 본문이 opened 꼴이 아니면 서버 오류 문구가 나오고 onOpened 는 불리지 않는다", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => Response.json({ status: "opened" })));
    const onOpened = vi.fn();
    const { button, messages, container } = renderBlock("07", "group-deep", "2027", onOpened);
    fireEvent.click(button);
    await waitFor(() => expect(keyOf(container, "07", "open_error")).not.toBeNull());
    expect(keyOf(container, "07", "open_error")?.textContent).toBe(messages.errorServer);
    expect(onOpened).not.toHaveBeenCalled();
  });

  it("오류가 난 뒤 다시 누르면 요청이 한 번 더 나간다", async () => {
    const fetchSpy = vi.fn(async () => Response.json({ status: "error" }, { status: 500 }));
    vi.stubGlobal("fetch", fetchSpy);
    const { button, container } = renderBlock("01", "week-deep", "2026-10-12");
    fireEvent.click(button);
    await waitFor(() => expect(keyOf(container, "01", "open_error")).not.toBeNull());
    fireEvent.click(button);
    await waitFor(() => expect(fetchSpy).toHaveBeenCalledTimes(2));
  });

  it("성공하면 onOpened 에 응답 JSON 전체가 한 번 넘어가고 열기 전 표시는 사라진다", async () => {
    const fetchSpy = vi.fn(async () => Response.json(OPENED));
    vi.stubGlobal("fetch", fetchSpy);
    const onOpened = vi.fn();
    const { button, container, request } = renderBlock("01", "week-deep", "2026-10-12", onOpened);
    fireEvent.click(button);
    await waitFor(() => expect(onOpened).toHaveBeenCalledTimes(1));
    expect(onOpened).toHaveBeenCalledWith(OPENED);
    const [url, init] = fetchSpy.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toContain("/api/fortune-calendar/open");
    expect(init.method).toBe("POST");
    expect(JSON.parse(String(init.body))).toEqual(request);
    expect(container.querySelector("[data-ux-key]")).toBeNull();
  });
});
