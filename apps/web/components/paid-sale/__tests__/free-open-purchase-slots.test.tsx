// @vitest-environment jsdom
/**
 * 무료 열기 동안 구매 자리 컴포넌트가 아무것도 그리지 않는지 본다(ADR-0069 2.8).
 * 무료 열기 스위치는 대역 없이 실제 값(`FREE_OPEN = true`)을 쓴다.
 * 구매 버튼·가격·결제 링크가 남으면 무료 화면에 결제 흔적이 생긴다.
 */

import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { NotBoughtBlock } from "@/components/fortune-calendar/NotBoughtBlock";
import { PurchaseGuideCard } from "@/components/premium/PurchaseGuideCard";
import { StickyBuyBar } from "@/components/StickyBuyBar";
import { isFreeOpen } from "@/server/paid-sale/free-open";

vi.mock("@/node_modules/server-only/index.js", () => ({}));

afterEach(cleanup);

describe("무료 열기 동안 구매 자리", () => {
  it("무료 열기 스위치가 켜져 있다", () => {
    expect(isFreeOpen()).toBe(true);
  });

  it("기간 풀이 구매 안내를 그리지 않는다", () => {
    const { container } = render(
      <NotBoughtBlock
        screen="01"
        messages={{ intro: "이번 주를 자세히 본다.", contents: ["요일별 풀이"], buyButton: "1,000원 결제하기" }}
        buyHref="/ko/result/r-1/checkout?product=week-deep"
      />,
    );

    expect(container.innerHTML).toBe("");
  });

  it("상세 풀이 구매 안내 카드를 그리지 않는다", () => {
    const { container } = render(
      <PurchaseGuideCard
        screen="03"
        product="luck-deep"
        href="/ko/result/r-1/checkout"
        name="인생 흐름 상세"
        intro="열 해 흐름을 본다."
        includes={["열 해 흐름"]}
        priceLabel="3,900원"
        buttonLabel="결제하기"
      />,
    );

    expect(container.innerHTML).toBe("");
  });

  it("결과 아래 떠 있는 결제 바를 그리지 않는다", () => {
    const { container } = render(<StickyBuyBar targetRef={{ current: null }} name="인생 흐름 상세" price="3,900원" />);

    expect(container.innerHTML).toBe("");
  });
});
