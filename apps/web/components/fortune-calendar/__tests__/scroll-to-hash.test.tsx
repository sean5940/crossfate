// @vitest-environment jsdom
import { cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { ScrollToHash } from "../ScrollToHash";

const scrolled = vi.fn();
const screen = () => (
  <div id="picked">
    <ScrollToHash id="picked" />
  </div>
);

beforeEach(() => {
  scrolled.mockReset();
  // jsdom 에는 이 함수가 없다.
  Element.prototype.scrollIntoView = function (this: Element) {
    scrolled(this.id);
  };
});
afterEach(() => {
  cleanup();
  Reflect.deleteProperty(Element.prototype, "scrollIntoView");
  window.location.hash = "";
});

it("주소의 # 가 같으면 처음 붙을 때 한 번만 옮긴다", () => {
  window.location.hash = "#picked";
  const { rerender } = render(screen());
  rerender(screen());
  expect(scrolled.mock.calls).toEqual([["picked"]]);
});

it.each(["", "#other"])("주소의 # 가 다르면 옮기지 않는다: %j", (hash) => {
  window.location.hash = hash;
  render(screen());
  expect(scrolled).not.toHaveBeenCalled();
});
