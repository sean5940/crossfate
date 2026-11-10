/**
 * luck-deep 진입 주소와 판매 자리 판정을 본다(task V2).
 * 진입 주소는 구매 버튼 주소(`offerCheckoutHref`)와 글자 그대로 같아야 한다.
 * 판매 자리는 구매 버튼이 결제 구획보다 먼저다.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { offerCheckoutHref } from "@/components/global-launch/offer-href";
import {
  luckDeepCheckoutAnchorOf,
  luckDeepCheckoutHref,
  luckDeepSaleSpotOf,
  type LuckDeepCheckoutHrefInput,
} from "@/components/result-layout/luck-deep-checkout-href";

const INPUT = { date: "1990-01-01" };

function hrefInput(
  locale: LuckDeepCheckoutHrefInput["locale"],
  paywallRendered: boolean,
  genderPickRendered?: boolean,
): LuckDeepCheckoutHrefInput {
  return { locale, resultId: "result-1", input: INPUT, paywallRendered, genderPickRendered };
}

describe("luck-deep 진입 주소", () => {
  beforeEach(() => {
    vi.stubEnv("GLOBAL_LAUNCH", "");
  });
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("결제 구획이 그려지면 성별 고르기가 함께 그려져도 #paywall 로 간다", () => {
    expect(luckDeepCheckoutHref(hrefInput("ko", true, true))).toBe("#paywall");
  });

  it("결제 구획 없이 성별 고르기만 그려지면 #gender-pick 으로 간다", () => {
    expect(luckDeepCheckoutHref(hrefInput("ko", false, true))).toBe("#gender-pick");
  });

  it("결제 구획도 성별 고르기도 없으면 한국어는 /birth 로 간다", () => {
    expect(luckDeepCheckoutHref(hrefInput("ko", false))).toBe("/birth");
  });

  it("ko·en·ja 어느 로캘이든 세 페이지 상태 모두 구매 버튼 주소와 글자 그대로 같다", () => {
    const states: Array<[boolean, boolean | undefined]> = [
      [true, false],
      [false, true],
      [false, undefined],
    ];
    const actual: string[] = [];
    const expected: string[] = [];
    for (const locale of ["ko", "en", "ja"] as const) {
      for (const [paywallRendered, genderPickRendered] of states) {
        actual.push(luckDeepCheckoutHref(hrefInput(locale, paywallRendered, genderPickRendered)));
        expected.push(
          offerCheckoutHref({ locale, product: "luck-deep", subjectId: "result-1", paywallRendered, genderPickRendered }),
        );
      }
    }
    expect(actual).toEqual(expected);
  });
});

describe("luck-deep 진입이 가리키는 자리 이름", () => {
  it("결제 구획과 성별 고르기가 함께 그려지면 결제 구획이다", () => {
    expect(luckDeepCheckoutAnchorOf(hrefInput("ko", true, true))).toBe("checkout_section");
  });

  it("결제 구획 없이 성별 고르기만 그려지면 성별 고르기다", () => {
    expect(luckDeepCheckoutAnchorOf(hrefInput("ko", false, true))).toBe("gender_select");
  });

  it("성별 고르기 칸을 넘기지 않고 결제 구획도 없으면 생년월일 입력이다", () => {
    expect(luckDeepCheckoutAnchorOf(hrefInput("ko", false))).toBe("birth_input");
  });
});

describe("luck-deep 판매 자리", () => {
  it("구매 버튼과 결제 구획이 한 페이지에 함께 그려지면 구매 버튼이다", () => {
    expect(luckDeepSaleSpotOf({ showOffer: true, paywallRendered: true, genderSelectRendered: false })).toBe(
      "offer_buy_button",
    );
  });

  it("구매 버튼이 없고 결제 구획과 성별 고르기가 함께 그려지면 결제 구획이다", () => {
    expect(luckDeepSaleSpotOf({ showOffer: false, paywallRendered: true, genderSelectRendered: true })).toBe(
      "checkout_section",
    );
  });

  it("구매 버튼과 결제 구획이 없고 성별 고르기만 그려지면 성별 고르기다", () => {
    expect(luckDeepSaleSpotOf({ showOffer: false, paywallRendered: false, genderSelectRendered: true })).toBe(
      "gender_select",
    );
  });

  it("아무 판매 자리도 그려지지 않으면 null 이다", () => {
    expect(luckDeepSaleSpotOf({ showOffer: false, paywallRendered: false, genderSelectRendered: false })).toBeNull();
  });
});
