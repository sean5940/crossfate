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

/** 결제 전 안내 접힘에 쓰는 문구 여섯 칸이다 (ADR-0023 6절). 스텁이라 값은 비어 있다. */
export interface CheckoutFoldMessages {
  foldOpen: string;
  foldClose: string;
  deliveryMethodHeading: string;
  withdrawalHeading: string;
  anyoneOpensHeading: string;
  refundLink: string;
}

export const CHECKOUT_FOLD_MESSAGES_KO: CheckoutFoldMessages = {
  foldOpen: "",
  foldClose: "",
  deliveryMethodHeading: "",
  withdrawalHeading: "",
  anyoneOpensHeading: "",
  refundLink: "",
};

export function getCheckoutFoldMessages(locale: string): CheckoutFoldMessages {
  void locale;
  return CHECKOUT_FOLD_MESSAGES_KO;
}

export function splitWithdrawalNotice(withdrawalNotice: string): { beforeOpen: string; restriction: string } {
  void withdrawalNotice;
  return { beforeOpen: "", restriction: "" };
}

export const CHECKOUT_RESTRICTION_SENTENCE_KO = "";

export const CHECKOUT_FOLDED_SENTENCES_KO: readonly string[] = [];
