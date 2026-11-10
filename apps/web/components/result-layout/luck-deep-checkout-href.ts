// 시그니처는 ADR-0027 6절 그대로. 몸체는 아직 비운 스텁이다(TASK-21 이 채운다).
//
// 결과 페이지의 luck-deep 진입이 가리킬 판매 자리 앵커 주소와 그 페이지가 실제로 그린 판매 자리를 한 곳에서 낸다.
// 스텁 기본값은 새 판 인수 시험이 assertion 으로 실패하게 하는 값이다. 기대값을 넣지 않는다.
import type { BirthInput } from "@crossfate/engines";

import type { AppLocale } from "@/i18n/config";

/** 진입이 가리키는 자리. 결제 구획·성별 고르기·생년월일 입력이다. */
export type LuckDeepCheckoutAnchor = "checkout_section" | "gender_select" | "birth_input";

/**
 * 지금 `offerCheckoutHref`(`components/global-launch/offer-href.ts`)가 읽는 값이다.
 * ADR 원문 칸 넷에 그 함수가 성별 고르기 자리를 고를 때 읽는 `genderPickRendered` 를 더했다.
 * 결과 페이지는 `genderPickShown` 을 이 칸에 넘긴다.
 */
export interface LuckDeepCheckoutHrefInput {
  locale: AppLocale;
  resultId: string;
  input: BirthInput;
  /** 같은 페이지에 결제 구획(`#paywall`)이 그려지는가. */
  paywallRendered: boolean;
  /** 같은 페이지에 성별 고르기가 그려지는가. `offerCheckoutHref` 입력과 같은 칸이다. */
  genderPickRendered?: boolean;
}

export function luckDeepCheckoutAnchorOf(_input: LuckDeepCheckoutHrefInput): LuckDeepCheckoutAnchor {
  return "birth_input";
}

export function luckDeepCheckoutHref(_input: LuckDeepCheckoutHrefInput): string {
  return "";
}

/** 그 페이지가 실제로 그린 luck-deep 판매 자리다. 국내 판매의 결제 구획·국내 판매의 성별 고르기·국내 밖 판매의 구매 버튼이다. */
export type LuckDeepSaleSpot = "checkout_section" | "gender_select" | "offer_buy_button";

/**
 * 지금 결과 페이지가 판매 자리를 고르는 값이다.
 * 결과 페이지의 `showOffer` 는 `showOffer`, `paywallShown` 은 `paywallRendered`, `genderPickShown` 은 `genderSelectRendered` 로 넘긴다.
 */
export interface LuckDeepSaleSpotInput {
  showOffer: boolean;
  paywallRendered: boolean;
  genderSelectRendered: boolean;
}

/** 아무 판매 자리도 그리지 않으면 null 이다. */
export function luckDeepSaleSpotOf(_input: LuckDeepSaleSpotInput): LuckDeepSaleSpot | null {
  return null;
}
