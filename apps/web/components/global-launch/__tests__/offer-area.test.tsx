// @vitest-environment jsdom

/**
 * 안내 자리의 조건부 렌더를 jsdom 에서 확인한다.
 * 판매 제안이면 제목, 가격 줄, 구매 링크 순서이고 판매 불가면 제목과 안내 글뿐인지 본다.
 * 문구 값은 sale-messages.test.ts 가, 제안을 고르는 판정은 server/global-launch 테스트가 맡는다.
 * 루트 vitest 설정에 globals 가 없어서 afterEach(cleanup) 을 직접 둔다.
 */

import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import type { SaleOffer } from "@/server/global-launch/sale-offer";

import { OfferArea } from "../OfferArea";
import { offerCheckoutHref } from "../offer-href";
import { SaleUnavailableNotice } from "../SaleUnavailableNotice";
import { SALE_MESSAGES_EN, SALE_MESSAGES_KO } from "../sale-messages";

afterEach(cleanup);

const OVERSEAS: SaleOffer = { kind: "sell", product: "luck-deep", channel: "eximbay", currency: "USD", amount: 199 };
const DOMESTIC_MATCH: SaleOffer = { kind: "sell", product: "match-deep", channel: "domestic", currency: "KRW", amount: 3900 };
const EU_LUCK: SaleOffer = { kind: "unavailable", product: "luck-deep", reason: "eu_uk" };
const EU_MATCH: SaleOffer = { kind: "unavailable", product: "match-deep", reason: "eu_uk" };

function keysOf(container: HTMLElement): string[] {
  return Array.from(container.querySelectorAll("[data-ux-key]")).map((el) => el.getAttribute("data-ux-key") ?? "");
}

describe("유료 상품 안내 자리", () => {
  it("해외 판매 제안이면 제목, 가격 줄, 구매 링크가 이 순서로 나오고 링크가 넘긴 주소로 간다", () => {
    const { container } = render(
      <OfferArea offer={OVERSEAS} locale="en" messages={SALE_MESSAGES_EN} checkoutHref="/en/result/r1/checkout" />,
    );
    expect(keysOf(container)).toEqual([
      "ux.global_launch.02.offer_area",
      "ux.global_launch.02.offer_title",
      "ux.global_launch.02.offer_price",
      "ux.global_launch.02.buy_button",
    ]);
    expect(container.querySelector("a")?.getAttribute("href")).toBe("/en/result/r1/checkout");
    expect(container.textContent).toContain("US$1.99 · One-time payment");
  });

  it("궁합 판매 제안이면 03 화면 Key 와 궁합 구매 버튼 글이 나온다", () => {
    const { container } = render(
      <OfferArea offer={{ ...OVERSEAS, product: "match-deep" }} locale="en" messages={SALE_MESSAGES_EN} checkoutHref="#paywall" />,
    );
    expect(container.querySelector('[data-ux-key="ux.global_launch.03.buy_button"]')?.textContent).toBe(
      SALE_MESSAGES_EN.matchBuyButton,
    );
  });

  it("결제 불가 제안이면 제목과 안내 글뿐이고 가격 줄과 구매 링크와 링크 요소가 없다", () => {
    const { container } = render(
      <OfferArea offer={EU_LUCK} locale="en" messages={SALE_MESSAGES_EN} checkoutHref="#paywall" />,
    );
    expect(keysOf(container)).toEqual([
      "ux.global_launch.02.offer_area",
      "ux.global_launch.02.offer_title",
      "ux.global_launch.02.eu_unavailable_notice",
    ]);
    expect(container.querySelectorAll("a, button")).toHaveLength(0);
    expect(container.querySelector('[data-ux-key$="eu_unavailable_notice"]')?.textContent).toBe(
      SALE_MESSAGES_EN.unavailableNotice,
    );
  });

  it("한국어 국내 제안은 넘긴 옛 가격 줄이 있을 때만 가격 줄이 나온다", () => {
    const withLegacy = render(
      <OfferArea offer={DOMESTIC_MATCH} locale="ko" messages={SALE_MESSAGES_KO} checkoutHref="#paywall" legacyKoPrice="3,900원" />,
    );
    expect(withLegacy.container.querySelector('[data-ux-key$="offer_price"]')?.textContent).toBe("3,900원");
    cleanup();
    const without = render(
      <OfferArea offer={DOMESTIC_MATCH} locale="ko" messages={SALE_MESSAGES_KO} checkoutHref="#paywall" />,
    );
    expect(without.container.querySelector('[data-ux-key$="offer_price"]')).toBeNull();
    expect(without.container.querySelector('[data-ux-key$="buy_button"]')).not.toBeNull();
  });

  it("궁합 결제 불가 제안이면 안내 Key 가 03 화면 번호로 나온다", () => {
    const { container } = render(
      <OfferArea offer={EU_MATCH} locale="ko" messages={SALE_MESSAGES_KO} checkoutHref="#paywall" />,
    );
    expect(container.querySelector('[data-ux-key="ux.global_launch.03.eu_unavailable_notice"]')).not.toBeNull();
  });
});

describe("결제 불가 안내", () => {
  it("결제 화면(04)에서만 role 이 status 이고 결과·궁합 안내 자리에는 role 이 없다", () => {
    const roles = (["02", "03", "04"] as const).map((screen) => {
      const { container } = render(<SaleUnavailableNotice screen={screen} message="안내" />);
      const role = container.querySelector("p")?.getAttribute("role") ?? null;
      cleanup();
      return role;
    });
    expect(roles).toEqual([null, null, "status"]);
  });
});

describe("구매 버튼 주소", () => {
  it("같은 페이지에 결제 폼이 그려지면 폼 위치로 가고 아니면 상품별 결제 화면으로 간다", () => {
    expect(offerCheckoutHref({ locale: "en", product: "luck-deep", subjectId: "s1", paywallRendered: true })).toBe("#paywall");
    expect(offerCheckoutHref({ locale: "en", product: "luck-deep", subjectId: "s1", paywallRendered: false })).toBe(
      "/en/result/s1/checkout",
    );
    expect(offerCheckoutHref({ locale: "en", product: "match-deep", subjectId: "m1", paywallRendered: false })).toBe(
      "/en/match/m1/checkout",
    );
  });

  it("한국어는 결제 폼이 없어도 올해·이번 주 상세 결제 화면으로 보내지 않는다", () => {
    for (const product of ["luck-deep", "match-deep"] as const) {
      expect(offerCheckoutHref({ locale: "ko", product, subjectId: "s1", paywallRendered: false })).toBe("#paywall");
    }
  });
});
