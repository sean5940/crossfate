/**
 * 결제 화면 법 고지 문구의 판 (ADR-0029 6절). 부수 효과가 없다.
 *
 * 판 목록과 새 판 상수는 ADR 이 정한 값이고 함수는 이후 task 가 채우는 기본값 스텁이다.
 * 스텁은 어느 시각에도 지금 판(`open-to-unlock`)의 문구를 내서 화면 출력을 바꾸지 않는다.
 * 새 판 문구 상수는 빈 문자열이라 어느 화면도 읽지 않는다.
 */
import type { PremiumProduct } from "@/server/purchases/purchase-store";

import { OPEN_STEP_CHECKOUT_MESSAGES_KO, getOpenStepCheckoutMessages } from "./checkout-messages";
import type { OpenStepCheckoutMessages } from "./checkout-messages";

export type CheckoutLegalEditionId = "open-to-unlock" | "haeyo-2026";

/** `liveAt` 은 오프셋이 붙은 ISO 8601 이다. */
export interface CheckoutLegalEdition {
  id: CheckoutLegalEditionId;
  liveAt: string;
  messages: Readonly<Record<PremiumProduct, OpenStepCheckoutMessages>>;
}

/**
 * haeyo-2026 판이 서는 시각이다. 지금 값은 task 명세가 정한 미래 자리값이고 실제 값은 배포 PR 이 정한다(ADR-0030 2절 확인 8).
 */
export const HAEYO_EDITION_LIVE_AT = "2026-12-31T23:00:00+09:00";

const EMPTY_MESSAGES: OpenStepCheckoutMessages = {
  deliveryMethod: "",
  withdrawalNotice: "",
  anyoneOpensNotice: "",
  consentLabel: "",
  payButton: "",
};

/** UX-epic-20261104-04 3절 글자 그대로 채우는 일은 이후 task 가 한다. 지금은 빈 문자열이다. */
export const CHECKOUT_LEGAL_MESSAGES_HAEYO_KO: Readonly<Record<PremiumProduct, OpenStepCheckoutMessages>> = {
  "luck-deep": EMPTY_MESSAGES,
  "match-deep": EMPTY_MESSAGES,
};

const OPEN_TO_UNLOCK_EDITION: CheckoutLegalEdition = {
  id: "open-to-unlock",
  // open-to-unlock 판이 선 실제 시각은 Source 에 없다. 첫 판이라 어느 시각이든 이 판이 골라지므로 임시값을 뒀다.
  liveAt: "1970-01-01T00:00:00+09:00",
  messages: {
    "luck-deep": OPEN_STEP_CHECKOUT_MESSAGES_KO,
    "match-deep": OPEN_STEP_CHECKOUT_MESSAGES_KO,
  },
};

/** `liveAt` 오름차순이다. */
export const CHECKOUT_LEGAL_EDITIONS: readonly CheckoutLegalEdition[] = [
  OPEN_TO_UNLOCK_EDITION,
  { id: "haeyo-2026", liveAt: HAEYO_EDITION_LIVE_AT, messages: CHECKOUT_LEGAL_MESSAGES_HAEYO_KO },
];

/** 스텁이다. `liveAt <= at` 인 가장 늦은 판을 고르는 일은 이후 task 가 채운다. 지금은 첫 판을 낸다. */
export function checkoutLegalEditionAt(at: Date): CheckoutLegalEdition {
  void at;
  return OPEN_TO_UNLOCK_EDITION;
}

/** 스텁이다. 동의 체크 시각으로 판을 읽는 일은 이후 task 가 채운다. */
export function consentEditionAt(checkedAt: Date): CheckoutLegalEditionId {
  void checkedAt;
  return "open-to-unlock";
}

/** 스텁이다. 판 표에서 고르는 일은 이후 task 가 채운다. 지금은 로캘 문구를 그대로 낸다. */
export function getCheckoutLegalMessages(locale: string, product: PremiumProduct, at: Date): OpenStepCheckoutMessages {
  void product;
  void at;
  return getOpenStepCheckoutMessages(locale);
}

export interface LegalNoticePair {
  slot: "restriction" | "consentLabel" | "withdrawalNotice" | "deliveryMethod" | "anyoneOpensNotice";
  product: PremiumProduct;
  before: string;
  after: string;
  keep: readonly string[];
}

/** 두 상품 곱하기 다섯 자리 목록은 이후 task 가 채운다. */
export const LEGAL_NOTICE_PAIRS_KO: readonly LegalNoticePair[] = [];

/** 스텁이다. 끝 부호를 뗀 끝 글자가 '요' 인지 보는 일은 이후 task 가 채운다. */
export function endsWithHaeyo(sentence: string): boolean {
  void sentence;
  return false;
}
