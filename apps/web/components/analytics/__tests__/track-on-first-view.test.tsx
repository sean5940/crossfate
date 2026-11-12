// @vitest-environment jsdom
import { cleanup, render } from "@testing-library/react";
import { createRef, type ReactElement } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";

import { TrackOnFirstView } from "../TrackOnFirstView";

afterEach(() => {
  cleanup();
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
});
