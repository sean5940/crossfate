/* eslint-disable @typescript-eslint/no-unused-vars -- 스텁이라 locale 을 아직 읽지 않는다. 구현 task 가 사전을 읽게 만들면서 이 줄을 지운다. */
/**
 * 결제 화면과 계약 내용 화면에 들어가는 열어보기 문구 모음이다 (ADR-0004 6절 `OpenStepCheckoutMessages`·`OpenStepContractMessages`).
 *
 * 지금은 스텁이다. 문구 상수의 칸은 모두 빈 문자열이고 로캘과 관계없이 한국어 상수를 돌려준다.
 * 문구 값은 구현 task 가 UXDR-0003 의 글자 그대로 채우고 메시지 사전도 그때 읽게 만든다.
 * 값이 정해진 `OPEN_STEP_RETIRED_PHRASES_KO` 만 지금 채워 둔다.
 */

export interface OpenStepCheckoutMessages {
  deliveryMethod: string;
  withdrawalNotice: string;
  anyoneOpensNotice: string;
  consentLabel: string;
  payButton: string;
}

export const OPEN_STEP_CHECKOUT_MESSAGES_KO: OpenStepCheckoutMessages = {
  deliveryMethod: "",
  withdrawalNotice: "",
  anyoneOpensNotice: "",
  consentLabel: "",
  payButton: "",
};

export function getOpenStepCheckoutMessages(locale: string): OpenStepCheckoutMessages {
  return OPEN_STEP_CHECKOUT_MESSAGES_KO;
}

export interface OpenStepContractMessages {
  deliveryMethodLabel: string;
  deliveryMethod: string;
}

export const OPEN_STEP_CONTRACT_MESSAGES_KO: OpenStepContractMessages = {
  deliveryMethodLabel: "",
  deliveryMethod: "",
};

export function getOpenStepContractMessages(locale: string): OpenStepContractMessages {
  return OPEN_STEP_CONTRACT_MESSAGES_KO;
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
