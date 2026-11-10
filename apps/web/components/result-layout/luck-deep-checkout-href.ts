// 시그니처는 ADR-0027 6절 그대로다.
//
// 결과 페이지의 luck-deep 진입이 가리킬 판매 자리 앵커 주소와 그 페이지가 실제로 그린 판매 자리를 한 곳에서 낸다.
// 주소는 새 셈이 아니라 구매 버튼이 쓰는 `offerCheckoutHref` 를 luck-deep 으로 부른 값이라 두 주소가 어긋나지 않는다.
import type { BirthInput } from "@crossfate/engines";
import type { Locale as SupportedLocale } from "@crossfate/narrate";

import { offerCheckoutHref } from "@/components/global-launch/offer-href";

/** 진입이 가리키는 자리. 결제 구획·성별 고르기·생년월일 입력이다. */
export type LuckDeepCheckoutAnchor = "checkout_section" | "gender_select" | "birth_input";

/**
 * 지금 `offerCheckoutHref`(`components/global-launch/offer-href.ts`)가 읽는 값이다.
 * ADR 원문 칸 넷에 그 함수가 성별 고르기 자리를 고를 때 읽는 `genderPickRendered` 를 더했다.
 * 결과 페이지는 `genderPickShown` 을 이 칸에 넘긴다. `input` 은 주소 셈에 쓰이지 않는다.
 */
export interface LuckDeepCheckoutHrefInput {
  locale: SupportedLocale;
  resultId: string;
  input: BirthInput;
  /** 같은 페이지에 결제 구획(`#paywall`)이 그려지는가. */
  paywallRendered: boolean;
  /** 같은 페이지에 성별 고르기가 그려지는가. `offerCheckoutHref` 입력과 같은 칸이다. */
  genderPickRendered?: boolean;
}

/** 진입과 구매 버튼이 같이 가는 주소다. `offerCheckoutHref` 를 luck-deep 으로 부른 값 그대로다. */
export function luckDeepCheckoutHref(input: LuckDeepCheckoutHrefInput): string {
  return offerCheckoutHref({
    locale: input.locale,
    product: "luck-deep",
    subjectId: input.resultId,
    paywallRendered: input.paywallRendered,
    genderPickRendered: input.genderPickRendered,
  });
}

/** 주소가 가리키는 자리 이름이다. 결제 구획이 먼저, 성별 고르기가 다음, 둘 다 없으면 생년월일 입력이다. */
export function luckDeepCheckoutAnchorOf(input: LuckDeepCheckoutHrefInput): LuckDeepCheckoutAnchor {
  if (input.paywallRendered) return "checkout_section";
  if (input.genderPickRendered === true) return "gender_select";
  return "birth_input";
}

/** 그 페이지가 실제로 그린 luck-deep 판매 자리다. 국내 판매의 결제 구획·국내 판매의 성별 고르기·국내 밖 판매의 구매 버튼이다. */
export type LuckDeepSaleSpot = "checkout_section" | "gender_select" | "offer_buy_button";

/**
 * 지금 결과 페이지가 판매 자리를 고르는 값이다.
 * `showOffer` 에는 페이지의 `showOffer` 가 아니라 유료 안내 자리가 구매 버튼을 실제로 그리는지를 넘긴다
 * (`paidSlotShown && showOffer && offer.kind === "sell"`). 판매가 닫힌 로캘은 `showOffer` 만 참이어도 유료 안내 자리가 통째로 빠진다.
 * `paywallShown` 은 `paywallRendered`. `genderPickShown` 은 `genderSelectRendered` 로 넘긴다.
 */
export interface LuckDeepSaleSpotInput {
  showOffer: boolean;
  paywallRendered: boolean;
  genderSelectRendered: boolean;
}

/**
 * 구매 버튼 → 결제 구획 → 성별 고르기 순으로 본다. 국내 밖 접속 첫 결과는 결제 구획과 구매 버튼이 한 페이지에 함께 그려진다.
 * 이때 판매 자리는 구매 버튼이다(두 갈래의 주소는 `#paywall` 로 같다). 아무 판매 자리도 그리지 않으면 null 이다.
 */
export function luckDeepSaleSpotOf(input: LuckDeepSaleSpotInput): LuckDeepSaleSpot | null {
  if (input.showOffer) return "offer_buy_button";
  if (input.paywallRendered) return "checkout_section";
  if (input.genderSelectRendered) return "gender_select";
  return null;
}
