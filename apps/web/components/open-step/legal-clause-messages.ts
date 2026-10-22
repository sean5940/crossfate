/**
 * 약관에서 고친 문장과 환불 기간 구절의 문구 모음이다 (ADR-0003 6절 `OpenStepLegalClauseMessages`·`OPEN_STEP_LEGAL_CLAUSE_MESSAGES_KO`·`getOpenStepLegalClauseMessages`).
 *
 * 문구는 `i18n/legal/open-step-legal.json` 에서 읽는다. 값은 UXDR-0004 표의 글자 그대로다.
 * `refundClauseWithdrawalLimit` 은 운영 약관이 문장 뒤에 붙여 온 법 조항 괄호를 마침표 앞에 담아 "…(전자상거래법 제17조 제2항 제5호)." 로 끝난다.
 * 약관 페이지는 이 문장 뒤에 괄호나 마침표를 따로 붙이지 않는다.
 * 약관은 나라 법에 맞춰 따로 쓰므로(ADR-0004) 로캘 키는 그 나라 판을 켤 때 더한다. 사전에 없는 로캘은 한국어 문구로 돌린다.
 * 이 파일은 약관 배포 가지에 따로 옮겨질 수 있어서 열어보기 모듈(`./ux-key`·`./messages` 등)을 가져오지 않는다.
 */

import legalDictionary from "@/i18n/legal/open-step-legal.json";

export interface OpenStepLegalClauseMessages {
  refundClauseOpenTiming: string;
  refundClauseWithdrawalLimit: string;
  termsClauseContentKind: string;
  termsClauseWithdrawalLimit: string;
  refundWindowPhrase: string;
}

export const OPEN_STEP_LEGAL_CLAUSE_MESSAGES_KO: OpenStepLegalClauseMessages = legalDictionary.ko;

const DICTIONARY: Readonly<Record<string, OpenStepLegalClauseMessages>> = legalDictionary;

export function getOpenStepLegalClauseMessages(locale: string): OpenStepLegalClauseMessages {
  const messages = Object.hasOwn(DICTIONARY, locale) ? DICTIONARY[locale] : undefined;
  return messages ?? OPEN_STEP_LEGAL_CLAUSE_MESSAGES_KO;
}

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
