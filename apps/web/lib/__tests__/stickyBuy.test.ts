import { describe, expect, it } from "vitest";

import { showStickyBuy } from "../stickyBuy";

const base = { scrollY: 800, viewportHeight: 800, paywallIntersecting: false, paywallAbove: false };

describe("화면 아래 고정 결제 바", () => {
  it("반 화면 넘게 내렸고 결제 구획이 아래에 있으면 보인다", () => {
    expect(showStickyBuy(base)).toBe(true);
  });

  it("맨 위에서는 숨기고 반 화면을 내리는 순간부터 보인다", () => {
    expect(showStickyBuy({ ...base, scrollY: 0 })).toBe(false);
    expect(showStickyBuy({ ...base, scrollY: 399 })).toBe(false);
    expect(showStickyBuy({ ...base, scrollY: 400 })).toBe(true);
  });

  it("화면 높이를 아직 재지 못한 첫 그림에서는 숨긴다", () => {
    expect(showStickyBuy({ ...base, scrollY: 0, viewportHeight: 0 })).toBe(false);
  });

  it("결제 구획이 화면에 조금이라도 보이면 숨긴다", () => {
    expect(showStickyBuy({ ...base, paywallIntersecting: true })).toBe(false);
  });

  it("결제 구획을 지나 내려가면 숨긴다", () => {
    expect(showStickyBuy({ ...base, paywallAbove: true })).toBe(false);
  });
});
