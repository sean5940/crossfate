/**
 * brief.md 5.8(UXDR-0003)과 5.9(UXDR-0004) 표의 문구를 글자 그대로 옮긴 상수다.
 *
 * UXDR-0003 은 누구나 열기 고지(리포트 자리와 결제 화면 둘)와 결제 화면 다섯 요소와 계약 내용 화면 제공 방법 칸의 문구다.
 * UXDR-0004 는 약관·환불 정책 기존 조항에서 고친 문장 넷과 환불 기간을 날 단위로 적은 구절이다.
 * 화면에 남아 있으면 안 되는 옛 문구 셋(결제 화면)과 옛 문장 다섯(약관)도 함께 둔다.
 *
 * 대조 함수 셋은 구현이 쓰는 문구 상수가 이 상수와 같은지 먼저 견준다. 시험 파일은 문구를 쓰기 전에 해당 함수를 부른다.
 * 구현이 정본과 어긋나거나 아직 빈 문자열이면 본 단언까지 가지 못하고 이 대조에서 assertion 으로 멈춘다.
 *
 * 상수가 brief.md 원문과 같은지는 `support-ux-copy.test.ts` 가 따로 확인한다.
 * 계약 내용 화면 제공 방법 칸은 에픽 epic-20261104 이 해요체로 바꿔서 대조 함수가 `CONTRACT_DELIVERY_METHOD_HAEYO_KO` 와 견준다.
 * 리포트 자리 고지(화면 01·02)와 결제 화면 고지(화면 04)는 말투와 문장이 달라 칸을 따로 둔다.
 * 계약 내용 화면의 제공 방법 칸 이름(`deliveryMethodLabel`)은 brief.md 에 값이 없다. 비어 있지 않은지만 본다.
 */

import { expect } from "vitest";

import {
  getOpenStepCheckoutMessages,
  getOpenStepContractMessages,
  OPEN_STEP_CHECKOUT_MESSAGES_KO,
  OPEN_STEP_CONTRACT_MESSAGES_KO,
  OPEN_STEP_RETIRED_PHRASES_KO,
} from "@/components/open-step/checkout-messages";
import {
  getOpenStepLegalClauseMessages,
  OPEN_STEP_LEGAL_CLAUSE_MESSAGES_KO,
  OPEN_STEP_RETIRED_LEGAL_SENTENCES_KO,
} from "@/components/open-step/legal-clause-messages";

/** brief.md 5.8 UXDR-0003 표의 문구다. 리포트 자리 고지 하나와 결제 화면 다섯 칸과 계약 내용 화면 한 칸이다. */
export const UXDR_0003 = {
  anyoneOpensNotice: "이 결과 링크를 가진 사람은 누구나 열 수 있고, 누가 열든 그때부터 단순 변심으로는 환불할 수 없어요.",
  checkout: {
    deliveryMethod:
      "결제가 확인되면 이 화면에 리포트 목차와 열어보기 버튼이 보입니다. 열어보기를 눌러야 리포트 본문이 열리며, 그때 리포트 제공이 시작됩니다.",
    withdrawalNotice:
      "열어보기를 누르기 전에는 결제가 확인된 날의 다음 날을 1일로 세어 7일째 되는 날이 끝날 때(한국 시각 23:59:59)까지 문의하시면 결제 금액 전액을 환불해 드립니다. 열어보기를 누른 뒤에는 단순 변심으로는 환불할 수 없습니다.",
    anyoneOpensNotice:
      "결제가 확인되면 이 결과 링크를 가진 사람은 누구나 어느 브라우저에서나 열어보기를 누를 수 있으며, 누가 열든 그때부터 단순 변심으로는 환불할 수 없습니다.",
    consentLabel: "열어보기를 누르면 리포트 제공이 시작되며, 그 뒤에는 단순 변심으로는 청약철회(환불)를 할 수 없다는 데 동의합니다.",
    payButton: "결제하기",
  },
  contract: {
    deliveryMethod:
      "결제가 확인되면 리포트 화면에 목차와 열어보기 버튼이 보이며, 열어보기를 눌러야 리포트 본문이 열립니다. 열어보기를 누르는 때 리포트 제공이 시작됩니다.",
  },
} as const;

/**
 * 계약 내용 화면 제공 방법 칸(`ux.open_to_unlock.05.delivery_method`)의 해요체 판 글이다.
 * 에픽 epic-20261104 이 이 칸의 뜻·낱말을 두고 문장 끝만 해요체로 바꿨다. 글은 그 에픽 brief.md 「보이는 문구」 표의 「제공 방법 칸 문장」 행을 글자 그대로 옮겼다.
 * `UXDR_0003.contract.deliveryMethod` 는 open-to-unlock brief.md 5.8 원문 대조(`support-ux-copy.test.ts`)에 계속 쓰므로 그대로 둔다.
 */
export const CONTRACT_DELIVERY_METHOD_HAEYO_KO =
  "결제가 확인되면 리포트 화면에 목차와 열어보기 버튼이 보이고, 열어보기를 눌러야 리포트 본문이 열려요. 열어보기를 누르는 때 리포트 제공이 시작돼요.";

/** brief.md 5.9 UXDR-0004 표의 「고친 문장」 칸 넷과 「두 페이지의 168시간 표현」 행의 고친 구절이다. */
export const UXDR_0004 = {
  refundClauseOpenTiming:
    "리포트는 결제가 확인된 뒤 리포트 화면에서 열어보기를 눌러야 열립니다. 열어보기를 누르는 때 디지털 콘텐츠 제공이 시작된 것으로 봅니다.",
  refundClauseWithdrawalLimit: "열어보기를 눌러 리포트를 연 뒤에는 단순 변심에 의한 청약철회가 제한됩니다(전자상거래법 제17조 제2항 제5호).",
  termsClauseContentKind: "리포트는 결제가 확인된 뒤 열어보기를 눌러야 화면에 열리는 디지털 콘텐츠입니다.",
  termsClauseWithdrawalLimit:
    "리포트는 열어보기를 누르는 때 제공이 시작되므로, 열어보기를 눌러 리포트를 연 뒤에는 단순 변심에 의한 청약철회가 제한됩니다.",
  refundWindowPhrase: "결제가 확인된 날의 다음 날을 1일로 세어 7일째 되는 날이 끝날 때(한국 시각 23:59:59)까지",
} as const;

/** 결제 화면 어디에도 남아 있으면 안 되는 옛 문구 셋이다. brief.md 5.8 표의 이유 칸이 「지목된」 문구로 가리킨다. 끝 마침표는 없다. */
export const AC_RETIRED_PHRASES = ["결제하면 바로 이 화면에서 볼 수 있습니다", "결제하고 열어보기", "결제해 리포트가 열린 뒤에는"] as const;

/**
 * 약관 두 페이지 어디에도 남아 있으면 안 되는 옛 문장 다섯이다. brief.md 5.9 표의 「지금 문장」 칸 순서를 따른다.
 * 앞의 둘은 환불 정책 「리포트가 열리는 때」 한 칸에 이어서 적힌 두 문장이다. 끝 마침표는 없다.
 */
export const AC_RETIRED_LEGAL_SENTENCES = [
  "리포트는 결제가 끝나는 즉시 열립니다",
  "결제가 끝나면 디지털 콘텐츠 제공이 시작된 것으로 봅니다",
  "결제가 끝나면 단순 변심에 의한 청약철회가 제한됩니다",
  "리포트는 결제가 끝나는 즉시 화면에 열리는 디지털 콘텐츠입니다",
  "리포트는 결제와 동시에 제공이 시작되므로 단순 변심에 의한 청약철회가 제한됩니다",
] as const;

/** 결제 화면 문구 다섯 칸과 옛 문구 셋을 상수와 견준다. 지원하지 않는 로캘은 한국어로 돌아오는지도 본다. */
export function expectCheckoutMessagesMatchUxdr(): void {
  expect(OPEN_STEP_CHECKOUT_MESSAGES_KO, "OPEN_STEP_CHECKOUT_MESSAGES_KO").toEqual(UXDR_0003.checkout);
  expect(getOpenStepCheckoutMessages("ko"), "getOpenStepCheckoutMessages('ko')").toEqual(UXDR_0003.checkout);
  expect(getOpenStepCheckoutMessages("xx"), "getOpenStepCheckoutMessages('xx')").toEqual(UXDR_0003.checkout);
  expect(OPEN_STEP_RETIRED_PHRASES_KO, "OPEN_STEP_RETIRED_PHRASES_KO").toEqual([...AC_RETIRED_PHRASES]);
}

/** 계약 내용 화면 제공 방법 문구를 해요체 판 상수와 견주고 칸 이름은 비어 있지 않은지만 본다. */
export function expectContractMessagesMatchUxdr(): void {
  expect(OPEN_STEP_CONTRACT_MESSAGES_KO.deliveryMethod, "OPEN_STEP_CONTRACT_MESSAGES_KO.deliveryMethod").toBe(CONTRACT_DELIVERY_METHOD_HAEYO_KO);
  expect(OPEN_STEP_CONTRACT_MESSAGES_KO.deliveryMethodLabel, "OPEN_STEP_CONTRACT_MESSAGES_KO.deliveryMethodLabel").not.toBe("");
  for (const locale of ["ko", "xx"]) {
    expect(getOpenStepContractMessages(locale), `getOpenStepContractMessages('${locale}')`).toEqual({
      deliveryMethodLabel: OPEN_STEP_CONTRACT_MESSAGES_KO.deliveryMethodLabel,
      deliveryMethod: CONTRACT_DELIVERY_METHOD_HAEYO_KO,
    });
  }
}

/** 약관 기존 조항의 고친 문장 넷과 환불 기간 구절을 상수와 견주고 옛 문장 다섯도 견준다. 지원하지 않는 로캘은 한국어로 돌아오는지도 본다. */
export function expectLegalClauseMessagesMatchUxdr(): void {
  expect(OPEN_STEP_LEGAL_CLAUSE_MESSAGES_KO, "OPEN_STEP_LEGAL_CLAUSE_MESSAGES_KO").toEqual(UXDR_0004);
  expect(getOpenStepLegalClauseMessages("ko"), "getOpenStepLegalClauseMessages('ko')").toEqual(UXDR_0004);
  expect(getOpenStepLegalClauseMessages("xx"), "getOpenStepLegalClauseMessages('xx')").toEqual(UXDR_0004);
  expect(OPEN_STEP_RETIRED_LEGAL_SENTENCES_KO, "OPEN_STEP_RETIRED_LEGAL_SENTENCES_KO").toEqual([...AC_RETIRED_LEGAL_SENTENCES]);
}
