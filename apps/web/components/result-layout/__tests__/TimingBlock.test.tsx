// @vitest-environment jsdom
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { TimingBlock } from "../TimingBlock";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("TimingBlock", () => {
  it("시기 블록을 그리면 처음 보이는지 지켜보는 요소가 시기 문장 요소 하나다", () => {
    const observed: Element[] = [];
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        observe(target: Element): void {
          observed.push(target);
        }
        disconnect(): void {}
      },
    );

    const { container } = render(<TimingBlock text="문장" entry={<a href="#paywall">진입</a>} />);

    expect(observed).toEqual([container.querySelector('[data-ux-key="ux.e2_e3_54_23.01.timing_text"]')]);
  });
});
