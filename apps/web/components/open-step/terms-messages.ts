/**
 * 환불 정책 페이지에 더할 열어보기 약관 절의 문구 모음이다 (ADR-0003 6절 `OpenStepTermsMessages`·`OPEN_STEP_TERMS_MESSAGES_KO`·`getOpenStepTermsMessages`).
 *
 * 지금은 스텁이다. 네 칸이 모두 빈 문자열이다. 실제 문구는 약관 절을 만드는 task 가 채운다.
 * `getOpenStepTermsMessages` 는 로캘과 상관없이 `OPEN_STEP_TERMS_MESSAGES_KO` 를 돌려준다.
 */

/* eslint-disable @typescript-eslint/no-unused-vars -- 스텁이다. 구현 task 가 인자를 쓰면 이 줄을 지운다 */

export interface OpenStepTermsMessages {
  heading: string;
  clauseOpenStart: string;
  clauseRefundWindow: string;
  clauseTocPreview: string;
}

export const OPEN_STEP_TERMS_MESSAGES_KO: OpenStepTermsMessages = {
  heading: "",
  clauseOpenStart: "",
  clauseRefundWindow: "",
  clauseTocPreview: "",
};

/** 구현 task 는 메시지 사전의 `openStepTerms.*` 를 읽고 없는 로캘은 ko 로 돌린다. */
export function getOpenStepTermsMessages(locale: string): OpenStepTermsMessages {
  return OPEN_STEP_TERMS_MESSAGES_KO;
}
