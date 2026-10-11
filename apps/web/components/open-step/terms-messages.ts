/* eslint-disable @typescript-eslint/no-unused-vars -- 스텁: 구현이 인자를 쓰면 이 줄을 지운다 */
/**
 * 약관 페이지에 붙는 열어보기 절의 문구.
 *
 * 네 칸은 절 제목(`heading`)과 문장 셋이다. 문장은 열기 시작(`clauseOpenStart`)과
 * 환불 기간(`clauseRefundWindow`)과 목차 미리보기(`clauseTocPreview`)를 말한다. 한국어
 * 값은 UXDR-0002 2절의 약관 절 제목과 문장 1·2·3 과 글자 그대로 같아야 한다. 약관은
 * 나라 × 언어 판이라 환불 정책 문서(`apps/web/i18n/legal/KR.ko.json` 의 `refund`)의
 * `openStepTerms` 키를 읽는다.
 *
 * 약관 문서를 읽는 `getOpenStepTermsMessages` 는 서버 페이지가 불러 결과를 prop 으로
 * 넘긴다.
 *
 * 이 파일은 스텁이다. 네 칸이 모두 빈 문자열이고 `getOpenStepTermsMessages` 는 로캘과
 * 상관없이 이 상수를 돌려준다. 약관 문서에 문구를 넣는 일은 구현 task 가 맡는다.
 */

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

/** 약관 문서의 `openStepTerms.*` 를 읽어야 한다. 없는 로캘은 한국어를 쓴다. */
export function getOpenStepTermsMessages(locale: string): OpenStepTermsMessages {
  return OPEN_STEP_TERMS_MESSAGES_KO;
}
