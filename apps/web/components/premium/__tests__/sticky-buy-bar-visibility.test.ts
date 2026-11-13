/**
 * 고정 구매 막대가 보이기 시작하는 경계를 본다(TC-epic-20261104-012 의 노출 조건).
 * 카드 아래 끝 위치(`bottom`)는 화면 위 끝을 0 으로 잰 CSS px 값이다.
 */

import { describe, expect, it } from "vitest";

import { isCardPassedAbove } from "@/components/premium/sticky-buy-bar-visibility";

describe("안내 카드가 위로 지나갔는가", () => {
  it("카드 아래 끝이 화면 위 끝에 딱 닿으면 지나간 것이다", () => {
    expect(isCardPassedAbove({ isIntersecting: false, bottom: 0 })).toBe(true);
  });

  it("카드 아래 끝이 화면 위 끝보다 1px 아래면 아직 지나가지 않았다", () => {
    expect(isCardPassedAbove({ isIntersecting: false, bottom: 1 })).toBe(false);
  });

  it("카드 아래 끝이 화면 위 끝보다 1px 위면 지나간 것이다", () => {
    expect(isCardPassedAbove({ isIntersecting: false, bottom: -1 })).toBe(true);
  });

  it("카드가 화면에 걸쳐 보이면 아래 끝 위치와 상관없이 지나가지 않았다", () => {
    expect(isCardPassedAbove({ isIntersecting: true, bottom: -1 })).toBe(false);
  });
});
