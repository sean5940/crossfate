/**
 * @vitest-environment jsdom
 *
 * 주소의 `#` 이 가리키는 접힘만 펴지는지 본다. 이미 펴 둔 것을 접지는 않는다.
 */
import { cleanup, render } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";

import { OpenAtHash } from "../OpenAtHash";

afterEach(() => {
  cleanup();
  window.history.replaceState(null, "", "/");
});

const show = () => render(<OpenAtHash id="upcoming-version"><details><summary>바뀌는 약관 미리 보기</summary></details></OpenAtHash>).container.querySelector("details")!;
const move = (hash: string) => {
  window.history.replaceState(null, "", hash === "" ? "/" : hash);
  window.dispatchEvent(new HashChangeEvent("hashchange"));
};

it.each([
  ["#upcoming-version", true],
  ["#upcoming", false],
  ["", false],
])("주소가 %s 로 열렸을 때 펴졌는지는 %s 다", (hash, open) => {
  window.history.replaceState(null, "", `/legal/terms${hash}`);
  expect(show().open).toBe(open);
});

it("같은 화면의 링크를 누르면 펴지고 다른 자리로 가도 접히지 않는다", () => {
  const details = show();
  expect(details.open).toBe(false);
  move("#upcoming-version");
  expect(details.open).toBe(true);
  move("#other");
  expect(details.open).toBe(true);
});
