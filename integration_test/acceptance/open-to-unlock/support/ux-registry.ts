/**
 * brief.md 5.1~5.5 의 UX Key 50개(10/21 승인 판이 5.3 에 이전 판 접힘 Key 둘을 더함)와 5.7 UXDR-0002 의 문구를 글자 그대로 옮긴 상수다.
 *
 * 구현이 쓰는 `uxKey`·문구 상수와 먼저 견주는 함수 넷을 함께 둔다.
 * 시험 파일은 UX Key 를 쓰기 전에 `expectUxKeysMatchRegistry()` 를 부르고 문구를 쓰기 전에 해당 대조 함수를 부른다.
 * 구현이 정본과 어긋나면 그 시험은 본 단언까지 가지 못하고 이 대조에서 assertion 으로 멈춘다.
 *
 * `expectMessagesMatchUxdr()` 는 `OPEN_STEP_MESSAGES_KO` 에서 문구가 바뀌지 않은 다섯 칸(`tocHeading`·`openButton`·`opening`·`errorServer`·`errorOffline`)만 견준다.
 * 첫 판에는 여섯 칸 전체를 견줬다. 그 뒤 안내 문구(`notice`)가 UXDR-0002 새 문구로 바뀌고 `anyoneOpensNotice` 칸이 생겨 칸 전체 대조는 관측이 안 바뀐 시험까지 깨뜨린다.
 * 바뀐 두 칸은 `expectNoticeMessagesMatchUxdr()` 가 견준다. 안내 문구를 단언하는 시험이 둘 다 부른다.
 * 누구나 열기 고지 문구(UXDR-0003)는 `ux-copy.ts` 에 있다.
 *
 * 상수가 brief.md 원문과 같은지는 `support-ux-registry.test.ts` 가 따로 확인한다.
 * 목차 머리말(`tocHeading`)은 UXDR-0002 표에 없다. 화면 명세 default 원문의 「`목차` 머리말」 이 정본이다.
 * 약관 문구는 화면 명세 default 의 요약 문장이 아니라 UXDR-0002 표의 약관 절 제목과 문장 1·2·3 이 정본이다.
 */

import { expect } from "vitest";

import { getOpenStepMessages, OPEN_STEP_MESSAGES_KO } from "@/components/open-step/messages";
import { OPEN_STEP_TERMS_MESSAGES_KO, getOpenStepTermsMessages } from "@/components/open-step/terms-messages";
import { UX_KEY_ATTR, uxKey, type OpenStepElement, type OpenStepScreen } from "@/components/open-step/ux-key";

import { UXDR_0003 } from "./ux-copy";

/** brief.md 5.1(화면 01)·5.2(화면 02)·5.3(화면 03)·5.4(화면 04)·5.5(화면 05) 표의 `uxkey:` 값이다. 표 순서 그대로다. */
export const UX_KEY_REGISTRY = [
  "uxkey:ux.open_to_unlock.01.report_area",
  "uxkey:ux.open_to_unlock.01.report_title",
  "uxkey:ux.open_to_unlock.01.toc_heading",
  "uxkey:ux.open_to_unlock.01.toc",
  "uxkey:ux.open_to_unlock.01.toc_item",
  "uxkey:ux.open_to_unlock.01.pre_open_notice",
  "uxkey:ux.open_to_unlock.01.anyone_opens_notice",
  "uxkey:ux.open_to_unlock.01.open_button",
  "uxkey:ux.open_to_unlock.01.open_progress",
  "uxkey:ux.open_to_unlock.01.open_error",
  "uxkey:ux.open_to_unlock.01.section_title",
  "uxkey:ux.open_to_unlock.01.section_body",
  "uxkey:ux.open_to_unlock.02.report_area",
  "uxkey:ux.open_to_unlock.02.report_title",
  "uxkey:ux.open_to_unlock.02.toc_heading",
  "uxkey:ux.open_to_unlock.02.toc",
  "uxkey:ux.open_to_unlock.02.toc_item",
  "uxkey:ux.open_to_unlock.02.pre_open_notice",
  "uxkey:ux.open_to_unlock.02.anyone_opens_notice",
  "uxkey:ux.open_to_unlock.02.open_button",
  "uxkey:ux.open_to_unlock.02.open_progress",
  "uxkey:ux.open_to_unlock.02.open_error",
  "uxkey:ux.open_to_unlock.02.section_title",
  "uxkey:ux.open_to_unlock.02.section_body",
  "uxkey:ux.open_to_unlock.02.match_paid_items",
  "uxkey:ux.open_to_unlock.02.match_score",
  "uxkey:ux.open_to_unlock.02.match_card",
  "uxkey:ux.open_to_unlock.02.match_card_label",
  "uxkey:ux.open_to_unlock.02.match_card_text",
  "uxkey:ux.open_to_unlock.02.match_advice_heading",
  "uxkey:ux.open_to_unlock.02.match_advice",
  "uxkey:ux.open_to_unlock.03.open_terms",
  "uxkey:ux.open_to_unlock.03.open_terms_heading",
  "uxkey:ux.open_to_unlock.03.clause_open_start",
  "uxkey:ux.open_to_unlock.03.clause_refund_window",
  "uxkey:ux.open_to_unlock.03.clause_toc_preview",
  "uxkey:ux.open_to_unlock.03.refund_clause_open_timing",
  "uxkey:ux.open_to_unlock.03.refund_clause_withdrawal_limit",
  "uxkey:ux.open_to_unlock.03.terms_clause_content_kind",
  "uxkey:ux.open_to_unlock.03.terms_clause_withdrawal_limit",
  "uxkey:ux.open_to_unlock.03.previous_versions",
  "uxkey:ux.open_to_unlock.03.previous_versions_label",
  "uxkey:ux.open_to_unlock.04.delivery_method",
  "uxkey:ux.open_to_unlock.04.withdrawal_notice",
  "uxkey:ux.open_to_unlock.04.anyone_opens_notice",
  "uxkey:ux.open_to_unlock.04.consent_checkbox",
  "uxkey:ux.open_to_unlock.04.consent_label",
  "uxkey:ux.open_to_unlock.04.pay_button",
  "uxkey:ux.open_to_unlock.05.delivery_method_label",
  "uxkey:ux.open_to_unlock.05.delivery_method",
] as const;

/** brief.md 5.7 UXDR-0002 표의 문구다. 열기 전 화면 문구 여섯 칸과 약관 네 칸이다. */
export const UXDR_0002 = {
  tocHeading: "목차",
  notice: "열어보면 단순 변심으로는 환불할 수 없어요. 열어보기를 누르는 순간 리포트 제공이 시작돼요.",
  openButton: "열어보기",
  opening: "여는 중…",
  errorServer: "리포트를 열지 못했어요. 열어보기를 다시 눌러 주세요.",
  errorOffline: "인터넷에 연결되어 있지 않아 리포트를 열지 못했어요. 연결을 확인하고 열어보기를 다시 눌러 주세요.",
  termsHeading: "유료 리포트 열어보기와 환불",
  termsClauseOpenStart: "유료 리포트는 열어보기를 누르는 때 디지털 콘텐츠 제공이 시작되며, 그 뒤에는 단순 변심으로는 청약철회(환불)를 할 수 없습니다.",
  termsClauseRefundWindow:
    "열어보기를 누르지 않은 리포트는 결제가 확인된 날의 다음 날을 1일로 세어 7일째 되는 날이 끝날 때(한국 시각 23:59:59)까지 문의하시면 결제 금액 전액을 환불해 드립니다. 기간은 문의를 접수한 시각을 기준으로 판단하며, 문의한 뒤 환불 처리 전에 열어보기를 누르면 환불되지 않습니다.",
  termsClauseTocPreview: "열어보기를 누르기 전에는 리포트의 목차(섹션 제목)를 미리 보여 드립니다.",
} as const;

type TermsElement =
  | "open_terms"
  | "open_terms_heading"
  | "clause_open_start"
  | "clause_refund_window"
  | "clause_toc_preview"
  | "refund_clause_open_timing"
  | "refund_clause_withdrawal_limit"
  | "terms_clause_content_kind"
  | "terms_clause_withdrawal_limit";

type CheckoutElement = "delivery_method" | "withdrawal_notice" | "anyone_opens_notice" | "consent_checkbox" | "consent_label" | "pay_button";

type ContractElement = "delivery_method_label" | "delivery_method";

/** 화면 01 과 02 가 함께 쓰는 요소 열두 개다. */
const REPORT_AREA_ELEMENTS: readonly OpenStepElement[] = [
  "report_area",
  "report_title",
  "toc_heading",
  "toc",
  "toc_item",
  "pre_open_notice",
  "anyone_opens_notice",
  "open_button",
  "open_progress",
  "open_error",
  "section_title",
  "section_body",
];

/** 화면 02 에만 있는 궁합 유료 항목 요소 일곱 개다. */
const MATCH_PAID_ELEMENTS: readonly OpenStepElement[] = [
  "match_paid_items",
  "match_score",
  "match_card",
  "match_card_label",
  "match_card_text",
  "match_advice_heading",
  "match_advice",
];

/** `uxkey:` 를 뗀 값이다. 시험이 `data-ux-key` 로 요소를 찾을 때 쓴다. 화면 03·04·05 는 `uxKey` 의 화면 타입 밖이라 이 함수의 요소 이름을 받는다. */
export function registryKey(screen: OpenStepScreen, element: OpenStepElement): string;
export function registryKey(screen: "03", element: TermsElement): string;
export function registryKey(screen: "04", element: CheckoutElement): string;
export function registryKey(screen: "05", element: ContractElement): string;
export function registryKey(screen: string, element: string): string {
  return `ux.open_to_unlock.${screen}.${element}`;
}

/** 화면 01 의 요소 열두 개와 화면 02 의 요소 열아홉 개를 레지스트리와 `uxKey` 결과에 견주고 속성 이름도 본다. */
export function expectUxKeysMatchRegistry(): void {
  expect(UX_KEY_ATTR).toBe("data-ux-key");
  const screens: ReadonlyArray<readonly [OpenStepScreen, readonly OpenStepElement[]]> = [
    ["01", REPORT_AREA_ELEMENTS],
    ["02", [...REPORT_AREA_ELEMENTS, ...MATCH_PAID_ELEMENTS]],
  ];
  for (const [screen, elements] of screens) {
    for (const element of elements) {
      const expected = registryKey(screen, element);
      expect(UX_KEY_REGISTRY, `레지스트리의 ${expected}`).toContain(`uxkey:${expected}`);
      expect(uxKey(screen, element), `uxKey(${screen}, ${element})`).toBe(expected);
    }
  }
}

/** `OPEN_STEP_MESSAGES_KO` 에서 문구가 바뀌지 않은 다섯 칸만 UXDR-0002 문구와 견준다. 바뀐 `notice`·`anyoneOpensNotice` 는 `expectNoticeMessagesMatchUxdr()` 가 맡는다. */
export function expectMessagesMatchUxdr(): void {
  const { tocHeading, openButton, opening, errorServer, errorOffline } = OPEN_STEP_MESSAGES_KO;
  expect({ tocHeading, openButton, opening, errorServer, errorOffline }).toEqual({
    tocHeading: UXDR_0002.tocHeading,
    openButton: UXDR_0002.openButton,
    opening: UXDR_0002.opening,
    errorServer: UXDR_0002.errorServer,
    errorOffline: UXDR_0002.errorOffline,
  });
}

/** 열기 전 안내 문구(UXDR-0002)와 누구나 열기 고지(UXDR-0003) 두 칸을 상수와 견준다. 지원하지 않는 로캘은 영어로 나오는지도 본다. */
export function expectNoticeMessagesMatchUxdr(): void {
  const expected = { notice: UXDR_0002.notice, anyoneOpensNotice: UXDR_0003.anyoneOpensNotice };
  const sources = [
    ["OPEN_STEP_MESSAGES_KO", OPEN_STEP_MESSAGES_KO],
    ["getOpenStepMessages('ko')", getOpenStepMessages("ko")],
  ] as const;
  for (const [label, messages] of sources) {
    expect({ notice: messages.notice, anyoneOpensNotice: messages.anyoneOpensNotice }, label).toEqual(expected);
  }
  expect(getOpenStepMessages("xx"), "getOpenStepMessages('xx')").toEqual(getOpenStepMessages("en"));
}

/** `OPEN_STEP_TERMS_MESSAGES_KO` 네 칸을 UXDR-0002 약관 문구와 견준다. 지원하지 않는 로캘은 한국어로 돌아오는지도 본다. */
export function expectTermsMessagesMatchUxdr(): void {
  const expected = {
    heading: UXDR_0002.termsHeading,
    clauseOpenStart: UXDR_0002.termsClauseOpenStart,
    clauseRefundWindow: UXDR_0002.termsClauseRefundWindow,
    clauseTocPreview: UXDR_0002.termsClauseTocPreview,
  };
  expect(OPEN_STEP_TERMS_MESSAGES_KO).toEqual(expected);
  expect(getOpenStepTermsMessages("ko")).toEqual(expected);
  expect(getOpenStepTermsMessages("xx")).toEqual(expected);
}
