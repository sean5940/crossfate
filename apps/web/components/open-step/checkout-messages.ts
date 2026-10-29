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

// 스텁(TASK-0a). 값은 구현 task 가 채운다. ADR-0014 6절.
export const OPEN_STEP_CHECKOUT_MESSAGES_EN: OpenStepCheckoutMessages = {
  deliveryMethod: "",
  withdrawalNotice: "",
  anyoneOpensNotice: "",
  consentLabel: "",
  payButton: "",
};

export interface CheckoutSectionHeadings {
  deliveryHeading: string;
  withdrawalHeading: string;
}

export function getCheckoutSectionHeadings(locale: AppLocale): CheckoutSectionHeadings {
  void locale;
  return { deliveryHeading: "", withdrawalHeading: "" };
}

const DICTIONARY: Readonly<Record<string, OpenStepCheckoutDictionaryEntry>> = openStepCheckoutDictionary;

/** 사전에 없는 로캘은 한국어 문구를 돌려준다. */
export function getOpenStepCheckoutMessages(locale: string): OpenStepCheckoutMessages {
  const entry = Object.hasOwn(DICTIONARY, locale) ? DICTIONARY[locale] : undefined;
  return entry?.openStepCheckout ?? OPEN_STEP_CHECKOUT_MESSAGES_KO;
}

/** 사전에 없는 로캘은 한국어 문구를 돌려준다. */
export function getOpenStepContractMessages(locale: string): OpenStepContractMessages {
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
