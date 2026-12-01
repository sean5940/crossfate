// @vitest-environment jsdom
import { cleanup, render } from "@testing-library/react";
import { act, createRef, type ReactElement } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import { TrackOnFirstView } from "../TrackOnFirstView";

const tracked = vi.hoisted(() => [] as Array<[string, unknown]>);
vi.mock("@/lib/analytics/client", () => ({
  trackEvent: (name: string, params: unknown) => void tracked.push([name, params]),
}));

/** 관찰을 시작한 요소와 콜백을 모아 두고 시험이 「반 넘게 보였다」를 직접 알린다. */
const observers: Array<{ callback: IntersectionObserverCallback; targets: Element[] }> = [];
class FakeIntersectionObserver {
  private readonly entry: { callback: IntersectionObserverCallback; targets: Element[] };
  constructor(callback: IntersectionObserverCallback) {
    this.entry = { callback, targets: [] };
    observers.push(this.entry);
  }
  observe(target: Element) {
    this.entry.targets.push(target);
  }
  disconnect() {
    this.entry.targets = [];
  }
}

function showAll(): void {
  for (const { callback, targets } of observers) {
    const entries = targets.map((target) => ({ target, isIntersecting: true, intersectionRatio: 1 }) as unknown as IntersectionObserverEntry);
    if (entries.length > 0) callback(entries, {} as IntersectionObserver);
  }
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  observers.length = 0;
  tracked.length = 0;
});

describe("TrackOnFirstView", () => {
  it("자식 문단에 ref 객체를 달아 넘기면 그 ref 가 화면에 그려진 문단 요소를 받는다", () => {
    const paragraph = createRef<HTMLParagraphElement>();
    const { container } = render(
      <TrackOnFirstView event="result_section_view" params={{ section: "timing" }}>
        <p ref={paragraph}>문장</p>
      </TrackOnFirstView>,
    );

    expect(paragraph.current).not.toBeNull();
    expect(paragraph.current).toBe(container.querySelector("p"));
  });

  it("자식 문단에 콜백 ref 를 달아 넘기면 붙을 때 문단 요소를 받고 화면에서 빠질 때 null 을 받는다", () => {
    const received: (Element | null)[] = [];
    const { container, unmount } = render(
      <TrackOnFirstView event="result_section_view" params={{ section: "timing" }}>
        <p ref={(element) => void received.push(element)}>문장</p>
      </TrackOnFirstView>,
    );
    const shown = container.querySelector("p");

    unmount();

    expect(shown).not.toBeNull();
    expect(received).toEqual([shown, null]);
  });

  it("서버 컴포넌트가 넘긴 것처럼 아직 풀리지 않은 자식을 넘겨 서버 렌더하면 던지지 않고 그 문단을 그린다", () => {
    // 서버 컴포넌트가 넘긴 자식은 클라이언트 쪽 서버 렌더에서 이 꼴(props 가 없는 lazy 노드)로 온다.
    const unresolved = {
      $$typeof: Symbol.for("react.lazy"),
      _payload: <p>문장</p>,
      _init: (payload: ReactElement) => payload,
    } as unknown as ReactElement;

    const html = renderToString(
      <TrackOnFirstView event="result_section_view" params={{ section: "timing" }}>
        {unresolved}
      </TrackOnFirstView>,
    );

    expect(html).toBe("<p>문장</p>");
  });

  it("enabled 를 빼면 보일 때 한 번 보내고 보낸 직후 onTracked 를 부른다", () => {
    vi.stubGlobal("IntersectionObserver", FakeIntersectionObserver);
    const onTracked = vi.fn();
    render(
      <TrackOnFirstView event="result_section_view" params={{ section: "timing" }} onTracked={onTracked}>
        <p>문장</p>
      </TrackOnFirstView>,
    );

    act(() => showAll());
    act(() => showAll());

    expect(tracked).toEqual([["result_section_view", { section: "timing" }]]);
    expect(onTracked).toHaveBeenCalledTimes(1);
  });

  it("enabled 가 false 면 관찰하지 않고 문단만 그리며 true 로 바뀌면 그때 관찰을 시작한다", () => {
    vi.stubGlobal("IntersectionObserver", FakeIntersectionObserver);
    const onTracked = vi.fn();
    const view = (enabled: boolean) => (
      <TrackOnFirstView event="result_section_view" params={{ section: "timing" }} enabled={enabled} onTracked={onTracked}>
        <p>문장</p>
      </TrackOnFirstView>
    );
    const { container, rerender } = render(view(false));

    act(() => showAll());
    expect(container.innerHTML).toBe("<p>문장</p>");
    expect(observers.flatMap((observer) => observer.targets)).toEqual([]);
    expect(tracked).toEqual([]);
    expect(onTracked).not.toHaveBeenCalled();

    rerender(view(true));
    act(() => showAll());
    expect(tracked).toEqual([["result_section_view", { section: "timing" }]]);
    expect(onTracked).toHaveBeenCalledTimes(1);
  });
});
