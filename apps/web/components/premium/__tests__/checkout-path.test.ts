/**
 * 결제 안내 카드와 고정 구매 막대가 여는 결제 화면 주소를 본다(TC-epic-20261104-010·012 의 링크 목적지).
 * 기대값은 구현 함수를 다시 부르지 않고 주소 글자로 적는다.
 */

import { describe, expect, it } from "vitest";

import { premiumCheckoutPath } from "@/components/premium/checkout-path";
import { luckDeepCheckoutTarget } from "@/components/result-layout/luck-deep-checkout-target";

describe("결제 화면 주소", () => {
  it("luck-deep 결제 주소는 그 결과 주소 아래 결제 화면이다", () => {
    expect(premiumCheckoutPath("luck-deep", "ko", "r1")).toBe("/result/r1/checkout");
  });

  it("match-deep 결제 주소는 그 궁합 주소 아래 결제 화면이다", () => {
    expect(premiumCheckoutPath("match-deep", "ko", "m1")).toBe("/match/m1/checkout");
  });

  it("영어 결제 주소는 두 상품 모두 /en 으로 시작한다", () => {
    expect([premiumCheckoutPath("luck-deep", "en", "r1"), premiumCheckoutPath("match-deep", "en", "m1")]).toEqual([
      "/en/result/r1/checkout",
      "/en/match/m1/checkout",
    ]);
  });

  it("결과 화면의 luck-deep 진입은 그 결과의 결제 화면으로 가는 링크다", () => {
    expect(luckDeepCheckoutTarget("en", "r1")).toEqual({ kind: "link", href: "/en/result/r1/checkout" });
  });
});
