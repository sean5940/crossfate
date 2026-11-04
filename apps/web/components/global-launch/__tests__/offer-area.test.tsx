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

// 2026-11-01 부터 해외 판매는 국내와 같은 KG이니시스 채널에서 원화 2,900원이다.
const OVERSEAS: SaleOffer = { kind: "sell", product: "luck-deep", channel: "domestic", currency: "KRW", amount: 2900 };
// 국내 판매는 상품 가격표 값(1,000원)이다. 가격표와 다른 금액이면 한국어 화면도 가격 줄을 직접 낸다.
const DOMESTIC_MATCH: SaleOffer = { kind: "sell", product: "match-deep", channel: "domestic", currency: "KRW", amount: 1000 };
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
    expect(container.textContent).toContain("₩2,900 · One-time payment");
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
      <OfferArea offer={DOMESTIC_MATCH} locale="ko" messages={SALE_MESSAGES_KO} checkoutHref="#paywall" legacyKoPrice="1,000원" />,
    );
    expect(withLegacy.container.querySelector('[data-ux-key$="offer_price"]')?.textContent).toBe("1,000원");
    cleanup();
    const without = render(
      <OfferArea offer={DOMESTIC_MATCH} locale="ko" messages={SALE_MESSAGES_KO} checkoutHref="#paywall" />,
    );
    expect(without.container.querySelector('[data-ux-key$="offer_price"]')).toBeNull();
    expect(without.container.querySelector('[data-ux-key$="buy_button"]')).not.toBeNull();
  });

  it("한국어 화면이라도 해외 원화 가격이면 옛 가격 줄 대신 2,900원 줄을 낸다", () => {
    const { container } = render(
      <OfferArea offer={OVERSEAS} locale="ko" messages={SALE_MESSAGES_KO} checkoutHref="#paywall" legacyKoPrice="1,000원" />,
    );
    expect(container.querySelector('[data-ux-key$="offer_price"]')?.textContent).toBe("2,900원 · 한 번만 결제");
  });

  it("해외 결제가 닫힌 제안이면 EU·영국과 같은 결제 불가 안내만 나온다", () => {
    const closed: SaleOffer = { kind: "unavailable", product: "luck-deep", reason: "overseas_closed" };
    const { container } = render(
      <OfferArea offer={closed} locale="en" messages={SALE_MESSAGES_EN} checkoutHref="#paywall" />,
    );
    expect(container.querySelectorAll("a, button")).toHaveLength(0);
    expect(container.querySelector('[data-ux-key$="eu_unavailable_notice"]')?.textContent).toBe(
      SALE_MESSAGES_EN.unavailableNotice,
    );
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
  it("결제 폼이 있으면 언어와 상품에 상관없이 폼 위치로 간다", () => {
    for (const locale of ["ko", "en"] as const) {
      for (const product of ["luck-deep", "match-deep"] as const) {
        for (const genderPickRendered of [true, false]) {
          const href = offerCheckoutHref({ locale, product, subjectId: "s1", paywallRendered: true, genderPickRendered });
          expect(href).toBe("#paywall");
        }
      }
    }
  });

  it("결제 폼 없이 성별 고르기가 있으면 성별 고르기 자리로 간다", () => {
    for (const locale of ["ko", "en"] as const) {
      const href = offerCheckoutHref({
        locale,
        product: "luck-deep",
        subjectId: "s1",
        paywallRendered: false,
        genderPickRendered: true,
      });
      expect(href).toBe("#gender-pick");
    }
  });

  it("폼도 성별 고르기도 없으면 빈 앵커 대신 생년월일 입력 화면으로 가고 /checkout 으로 보내지 않는다", () => {
    for (const locale of ["ko", "en"] as const) {
      const luck = offerCheckoutHref({ locale, product: "luck-deep", subjectId: "s1", paywallRendered: false });
      const match = offerCheckoutHref({ locale, product: "match-deep", subjectId: "s1", paywallRendered: false });
      expect(luck).toMatch(/^(\/(ko|en))?\/birth$/);
      expect(match).toMatch(/^(\/(ko|en))?\/birth\?start=match$/);
      expect(luck.startsWith("#")).toBe(false);
      expect(`${luck}${match}`).not.toContain("/checkout");
    }
    expect(offerCheckoutHref({ locale: "en", product: "luck-deep", subjectId: "s1", paywallRendered: false })).toBe(
      "/en/birth",
    );
  });
});
