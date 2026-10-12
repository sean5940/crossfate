/**
 * 환불 정책 페이지에 더할 열어보기 약관 절의 문구 모음이다 (ADR-0003 6절 `OpenStepTermsMessages`·`OPEN_STEP_TERMS_MESSAGES_KO`·`getOpenStepTermsMessages`).
 *
 * 문구는 `i18n/legal/open-step-terms.json` 에서 읽는다. 약관은 나라 법에 맞춰 따로 쓰므로(ADR-0004) 로캘 키는 그 나라 판을 켤 때 더한다.
 * 사전에 없는 로캘은 한국어 문구로 돌린다.
 */

import termsDictionary from "@/i18n/legal/open-step-terms.json";

export interface OpenStepTermsMessages {
  heading: string;
  clauseOpenStart: string;
  clauseRefundWindow: string;
  clauseTocPreview: string;
}

export const OPEN_STEP_TERMS_MESSAGES_KO: OpenStepTermsMessages = termsDictionary.ko;

const DICTIONARY: Readonly<Record<string, OpenStepTermsMessages>> = termsDictionary;

export function getOpenStepTermsMessages(locale: string): OpenStepTermsMessages {
  const messages = Object.hasOwn(DICTIONARY, locale) ? DICTIONARY[locale] : undefined;
  return messages ?? OPEN_STEP_TERMS_MESSAGES_KO;
}
