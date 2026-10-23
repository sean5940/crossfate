/* eslint-disable @typescript-eslint/no-unused-vars -- 약관은 지금 KR.ko 판 하나라 locale 을 읽지 않는다. */
/**
 * 환불 정책 페이지에 더할 열어보기 약관 절의 문구 모음이다 (ADR-0003 6절 `OpenStepTermsMessages`·`OPEN_STEP_TERMS_MESSAGES_KO`·`getOpenStepTermsMessages`).
 *
 * 문구는 `i18n/legal/open-step-terms.json` 에서 읽는다. 약관은 나라 법에 맞춰 따로 쓰므로(ADR-0004) 그 나라 판을 켤 때 로캘별 문구를 더한다.
 * 지금은 locale 과 상관없이 KR.ko 판 값을 돌려준다.
 */

import termsDictionary from "@/i18n/legal/open-step-terms.json";

export interface OpenStepTermsMessages {
  heading: string;
  clauseOpenStart: string;
  clauseRefundWindow: string;
  clauseTocPreview: string;
}

export const OPEN_STEP_TERMS_MESSAGES_KO: OpenStepTermsMessages = termsDictionary;

export function getOpenStepTermsMessages(locale: string): OpenStepTermsMessages {
  return OPEN_STEP_TERMS_MESSAGES_KO;
}
