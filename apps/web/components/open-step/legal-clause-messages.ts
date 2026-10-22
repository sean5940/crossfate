/* eslint-disable @typescript-eslint/no-unused-vars -- 스텁이라 locale 을 아직 읽지 않는다. 구현 task 가 사전을 읽게 만들면서 이 줄을 지운다. */
/**
 * 약관에서 고친 문장과 환불 기간 구절의 문구 모음이다 (ADR-0003 6절 `OpenStepLegalClauseMessages`·`OPEN_STEP_LEGAL_CLAUSE_MESSAGES_KO`·`getOpenStepLegalClauseMessages`).
 *
 * 지금은 스텁이다. 다섯 칸이 모두 빈 문자열이고 로캘과 관계없이 한국어 상수를 돌려준다. 문장 값은 약관 task 가 UXDR-0004 의 글자 그대로 채운다.
 * 이 파일은 약관 배포 가지에 따로 옮겨질 수 있어서 열어보기 모듈(`./ux-key`·`./messages` 등)을 가져오지 않는다.
 * 새 절과 고친 문장을 두는 유일한 약관 판은 OPEN_STEP_LEGAL_EDITION 이다. 그 문구 값은 KR.ko.json 이 아니라 옆 별도 파일 `open-step-legal.json` 에 둔다. getter 가 그 파일을 읽게 하는 일은 약관 task 몫이다. 다른 판은 이 에픽에서 바꾸지 않는다 (ADR-0003 6절).
 */

export interface OpenStepLegalClauseMessages {
  refundClauseOpenTiming: string;
  refundClauseWithdrawalLimit: string;
  termsClauseContentKind: string;
  termsClauseWithdrawalLimit: string;
  refundWindowPhrase: string;
}

export const OPEN_STEP_LEGAL_CLAUSE_MESSAGES_KO: OpenStepLegalClauseMessages = {
  refundClauseOpenTiming: "",
  refundClauseWithdrawalLimit: "",
  termsClauseContentKind: "",
  termsClauseWithdrawalLimit: "",
  refundWindowPhrase: "",
};

export function getOpenStepLegalClauseMessages(locale: string): OpenStepLegalClauseMessages {
  return OPEN_STEP_LEGAL_CLAUSE_MESSAGES_KO;
}

/** 새 절·고친 문장을 두는 유일한 약관 판이다 (`${country}.${locale}`). 문구는 `KR.ko.json` 이 아니라 옆 별도 파일 둘에 둔다. 다른 판은 이 에픽에서 바꾸지 않는다. */
export const OPEN_STEP_LEGAL_EDITION = "KR.ko";

/**
 * 결제가 끝나는 때를 제공 시작이나 청약철회 기준으로 쓰던 옛 약관 문장 다섯이다 (AC-open-to-unlock-041).
 * 끝 마침표를 붙이지 않았다. 약관 화면의 글에서 부분 문자열로 찾기 때문이다.
 */
export const OPEN_STEP_RETIRED_LEGAL_SENTENCES_KO: readonly string[] = [
  "리포트는 결제가 끝나는 즉시 열립니다",
  "결제가 끝나면 디지털 콘텐츠 제공이 시작된 것으로 봅니다",
  "결제가 끝나면 단순 변심에 의한 청약철회가 제한됩니다",
  "리포트는 결제가 끝나는 즉시 화면에 열리는 디지털 콘텐츠입니다",
  "리포트는 결제와 동시에 제공이 시작되므로 단순 변심에 의한 청약철회가 제한됩니다",
];
