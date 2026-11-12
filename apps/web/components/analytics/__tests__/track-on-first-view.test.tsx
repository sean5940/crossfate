// @vitest-environment jsdom
import { cleanup, render } from "@testing-library/react";
import { createRef } from "react";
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
});
