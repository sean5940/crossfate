/**
 * 결제 화면과 계약 내용 화면에 들어가는 열어보기 문구 모음이다 (ADR-0004 6절 `OpenStepCheckoutMessages`·`OpenStepContractMessages`).
 *
 * 문구는 `i18n/open-step-checkout.json` 에서 읽고 UXDR-0003 의 글자 그대로다.
 * 환불할 수 없다는 안내가 든 문구라 다른 로캘을 켤 때는 그 나라 말로 옮긴 항목을 사전에 더한다. 사전에 없는 로캘은 한국어 문구로 돌린다.
 */

import type { AppLocale } from "@/i18n/config";
import openStepCheckoutDictionary from "@/i18n/open-step-checkout.json";

export interface OpenStepCheckoutMessages {
  deliveryMethod: string;
  withdrawalNotice: string;
  anyoneOpensNotice: string;
  consentLabel: string;
  payButton: string;
}

export interface OpenStepContractMessages {
  deliveryMethodLabel: string;
  deliveryMethod: string;
}

interface OpenStepCheckoutDictionaryEntry {
  openStepCheckout: OpenStepCheckoutMessages;
  openStepContract: OpenStepContractMessages;
  checkoutFold?: CheckoutFoldMessages;
}

export const OPEN_STEP_CHECKOUT_MESSAGES_KO: OpenStepCheckoutMessages = openStepCheckoutDictionary.ko.openStepCheckout;

export const OPEN_STEP_CONTRACT_MESSAGES_KO: OpenStepContractMessages = openStepCheckoutDictionary.ko.openStepContract;

/** UX-global-launch-04 3절 영어 값이다. ADR-0014 6절. */
export const OPEN_STEP_CHECKOUT_MESSAGES_EN: OpenStepCheckoutMessages = {
  deliveryMethod:
    "Once payment is confirmed, your result page shows the report's contents and an Open report button. The report opens, and delivery starts, only when you tap Open report.",
  withdrawalNotice:
    "Before you tap Open report, you can get a full refund by contacting us by the end of day 7 (23:59:59 KST, Korea time), counting the day after payment is confirmed as day 1. After you tap Open report, no refund is available for a change of mind.",
  anyoneOpensNotice:
    "Once payment is confirmed, anyone with this result link can tap Open report in any browser, and once anyone opens it, no refund is available for a change of mind.",
  consentLabel:
    "I agree that delivery starts when Open report is tapped and that I can't cancel for a refund for a change of mind after that.",
  payButton: "Pay now",
};

/**
 * 영어 계약 내용(영수증)의 "제공 방법" 칸이다. 새 문구를 쓰지 않고 이미 있는 영어 문구를 그대로 쓴다.
 * 칸 이름은 en 사전의 영수증 칸 이름(`receipt.delivery`)이고 값은 결제 화면의 영어 제공 방법 문장이다.
 */
export const OPEN_STEP_CONTRACT_MESSAGES_EN: OpenStepContractMessages = {
  deliveryMethodLabel: "How it's delivered",
  deliveryMethod: OPEN_STEP_CHECKOUT_MESSAGES_EN.deliveryMethod,
};

export interface CheckoutSectionHeadings {
  deliveryHeading: string;
  withdrawalHeading: string;
}

/** ko 는 이 에픽 전에 머리말이 없었으므로 빈 문자열이다. */
export function getCheckoutSectionHeadings(locale: AppLocale): CheckoutSectionHeadings {
  if (locale === "en") {
    return { deliveryHeading: "How the report is delivered", withdrawalHeading: "Cancellation and refunds" };
  }
  return { deliveryHeading: "", withdrawalHeading: "" };
}

const DICTIONARY: Readonly<Record<string, OpenStepCheckoutDictionaryEntry>> = openStepCheckoutDictionary;

/** 사전에 없는 로캘은 한국어 문구를 돌려준다. */
export function getOpenStepCheckoutMessages(locale: string): OpenStepCheckoutMessages {
  if (locale === "en") return OPEN_STEP_CHECKOUT_MESSAGES_EN;
  const entry = Object.hasOwn(DICTIONARY, locale) ? DICTIONARY[locale] : undefined;
  return entry?.openStepCheckout ?? OPEN_STEP_CHECKOUT_MESSAGES_KO;
}

/** 사전에 없는 로캘은 한국어 문구를 돌려준다. */
export function getOpenStepContractMessages(locale: string): OpenStepContractMessages {
  if (locale === "en") return OPEN_STEP_CONTRACT_MESSAGES_EN;
  const entry = Object.hasOwn(DICTIONARY, locale) ? DICTIONARY[locale] : undefined;
  return entry?.openStepContract ?? OPEN_STEP_CONTRACT_MESSAGES_KO;
}

/**
 * 결제 화면 어디에도 남아 있으면 안 되는 옛 문구 셋이다 (AC-open-to-unlock-034).
 * 화면 글에서 부분 문자열로 찾으므로 끝 마침표를 붙이지 않았다.
 */
export const OPEN_STEP_RETIRED_PHRASES_KO: readonly string[] = [
  "결제하면 바로 이 화면에서 볼 수 있습니다",
  "결제하고 열어보기",
  "결제해 리포트가 열린 뒤에는",
];

/** 결제 전 안내 접힘에 쓰는 문구 여섯 칸이다 (ADR-0023 6절). */
export interface CheckoutFoldMessages {
  foldOpen: string;
  foldClose: string;
  deliveryMethodHeading: string;
  withdrawalHeading: string;
  anyoneOpensHeading: string;
  refundLink: string;
  /**
   * 참이면 접힘 안 청약철회 안내 칸에 앞 문장만이 아니라 원문 전체를 둔다. 제한 사실 문장은 그래도 접힘 밖에 따로 보인다.
   * 영어 결제 화면과 luck-deep·match-deep 한국어 결제 화면(`components/checkout/checkout-page.tsx`)이 켠다.
   * 영어 청약철회 안내 칸은 UX-global-launch-04 원문 그대로여야 하고(TC-global-launch-028) 한국어 결제 화면은 판 표의
   * 청약철회 안내 전체를 둔다(TC-epic-20261104-017). 결과·궁합 화면 안 결제 구획과 기간 상품 결제 화면의 한국어 판은 켜지 않는다.
   */
  keepFullWithdrawalNotice?: boolean;
}

export const CHECKOUT_FOLD_MESSAGES_KO: CheckoutFoldMessages = openStepCheckoutDictionary.ko.checkoutFold;

/**
 * 영어 결제 화면의 접힘 문구다. 어느 명세에도 영어 값이 없어 이 task 에서 정했다.
 * 두 소제목은 이미 영어 결제 화면에 있던 머리말(`getCheckoutSectionHeadings("en")`)과 같은 글이다.
 * 영어 화면에는 한글이 없어야 해서 한국어로 돌리지 않는다(TC-global-launch-003·006).
 */
export const CHECKOUT_FOLD_MESSAGES_EN: CheckoutFoldMessages = {
  foldOpen: "Show details before you pay",
  foldClose: "Hide details before you pay",
  deliveryMethodHeading: "How the report is delivered",
  withdrawalHeading: "Cancellation and refunds",
  anyoneOpensHeading: "Who can open it",
  refundLink: "View refund policy",
  keepFullWithdrawalNotice: true,
};

/** 사전에 접힘 문구가 없는 로캘은 한국어 문구를 돌려준다. */
export function getCheckoutFoldMessages(locale: string): CheckoutFoldMessages {
  if (locale === "en") return CHECKOUT_FOLD_MESSAGES_EN;
  const entry = Object.hasOwn(DICTIONARY, locale) ? DICTIONARY[locale] : undefined;
  return entry?.checkoutFold ?? CHECKOUT_FOLD_MESSAGES_KO;
}

/**
 * 청약철회 안내를 마지막 마침표 뒤 공백에서 둘로 나눈다.
 * 앞 문장은 마침표를 남기고, 합치면 `beforeOpen + " " + restriction` 이 원문이다.
 */
export function splitWithdrawalNotice(withdrawalNotice: string): { beforeOpen: string; restriction: string } {
  const index = withdrawalNotice.lastIndexOf(". ");
  if (index < 0) {
    throw new Error("청약철회 안내에 문장을 나눌 마침표 뒤 공백이 없습니다.");
  }
  return { beforeOpen: withdrawalNotice.slice(0, index + 1), restriction: withdrawalNotice.slice(index + 2) };
}

const KO_WITHDRAWAL_PARTS = splitWithdrawalNotice(OPEN_STEP_CHECKOUT_MESSAGES_KO.withdrawalNotice);

export const CHECKOUT_RESTRICTION_SENTENCE_KO = KO_WITHDRAWAL_PARTS.restriction;

function splitSentences(text: string): string[] {
  return text.split(/(?<=\.) /);
}

/** 접힘 안에 두는 문장 목록이다. 제공 방법 문장들, 청약철회 앞 문장, 누구나 열기 고지 순서다. */
export const CHECKOUT_FOLDED_SENTENCES_KO: readonly string[] = [
  ...splitSentences(OPEN_STEP_CHECKOUT_MESSAGES_KO.deliveryMethod),
  KO_WITHDRAWAL_PARTS.beforeOpen,
  ...splitSentences(OPEN_STEP_CHECKOUT_MESSAGES_KO.anyoneOpensNotice),
];
