/**
 * brief.md 5.1~5.3 의 UX Key 27개와 5.5 UXDR-0002 의 문구를 글자 그대로 옮긴 상수다.
 *
 * 구현이 쓰는 `uxKey`·문구 상수와 먼저 견주는 함수 셋을 함께 둔다.
 * 시험 파일은 UX Key 를 쓰기 전에 `expectUxKeysMatchRegistry()` 를 부르고
 * 문구를 쓰기 전에 `expectMessagesMatchUxdr()` 를 부른다. 약관은 `expectTermsMessagesMatchUxdr()` 다.
 * 구현이 정본과 어긋나면 그 시험은 본 단언까지 가지 못하고 이 대조에서 assertion 으로 멈춘다.
 *
 * 상수가 brief.md 원문과 같은지는 `support-ux-registry.test.ts` 가 따로 확인한다.
 * 목차 머리말(`tocHeading`)은 UXDR-0002 표에 없다. 화면 명세 default 원문의 「`목차` 머리말」 이 정본이다.
 * 약관 문구는 화면 명세 default 의 요약 문장이 아니라 UXDR-0002 표의 약관 절 제목과 문장 1·2·3 이 정본이다.
 */

import { expect } from "vitest";

import { OPEN_STEP_MESSAGES_KO } from "@/components/open-step/messages";
import { OPEN_STEP_TERMS_MESSAGES_KO, getOpenStepTermsMessages } from "@/components/open-step/terms-messages";
import { UX_KEY_ATTR, uxKey, type OpenStepElement, type OpenStepScreen } from "@/components/open-step/ux-key";

/** brief.md 5.1(화면 01)·5.2(화면 02)·5.3(화면 03) 표의 `uxkey:` 값이다. */
export const UX_KEY_REGISTRY = [
  "uxkey:ux.open_to_unlock.01.report_area",
  "uxkey:ux.open_to_unlock.01.report_title",
  "uxkey:ux.open_to_unlock.01.toc_heading",
  "uxkey:ux.open_to_unlock.01.toc",
  "uxkey:ux.open_to_unlock.01.toc_item",
  "uxkey:ux.open_to_unlock.01.pre_open_notice",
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
  "uxkey:ux.open_to_unlock.02.open_button",
  "uxkey:ux.open_to_unlock.02.open_progress",
  "uxkey:ux.open_to_unlock.02.open_error",
  "uxkey:ux.open_to_unlock.02.section_title",
  "uxkey:ux.open_to_unlock.02.section_body",
  "uxkey:ux.open_to_unlock.03.open_terms",
  "uxkey:ux.open_to_unlock.03.open_terms_heading",
  "uxkey:ux.open_to_unlock.03.clause_open_start",
  "uxkey:ux.open_to_unlock.03.clause_refund_window",
  "uxkey:ux.open_to_unlock.03.clause_toc_preview",
] as const;

/** brief.md 5.5 UXDR-0002 표의 문구다. 열기 전 화면 문구 여섯 칸과 약관 네 칸이다. */
export const UXDR_0002 = {
  tocHeading: "목차",
  notice: "열어보면 환불할 수 없어요. 열어보기를 누르는 순간 리포트 제공이 시작돼요.",
  openButton: "열어보기",
  opening: "여는 중…",
  errorServer: "리포트를 열지 못했어요. 열어보기를 다시 눌러 주세요.",
  errorOffline: "인터넷에 연결되어 있지 않아 리포트를 열지 못했어요. 연결을 확인하고 열어보기를 다시 눌러 주세요.",
  termsHeading: "유료 리포트 열어보기와 환불",
  termsClauseOpenStart: "유료 리포트는 열어보기를 누르는 때 디지털 콘텐츠 제공이 시작되며, 그 뒤에는 청약철회(환불)를 할 수 없습니다.",
  termsClauseRefundWindow:
    "열어보기를 누르지 않은 리포트는 결제 확인 시각부터 168시간(7일) 이내에 문의하시면 결제 금액 전액을 환불해 드립니다. 기간은 문의를 접수한 시각을 기준으로 판단하며, 문의한 뒤 환불 처리 전에 열어보기를 누르면 환불되지 않습니다.",
  termsClauseTocPreview: "열어보기를 누르기 전에는 리포트의 목차(섹션 제목)를 미리 보여 드립니다.",
} as const;

type TermsElement = "open_terms" | "open_terms_heading" | "clause_open_start" | "clause_refund_window" | "clause_toc_preview";

const OPEN_STEP_ELEMENTS: readonly OpenStepElement[] = [
  "report_area",
  "report_title",
  "toc_heading",
  "toc",
  "toc_item",
  "pre_open_notice",
  "open_button",
  "open_progress",
  "open_error",
  "section_title",
  "section_body",
];

/** `uxkey:` 를 뗀 값이다. 시험이 `data-ux-key` 로 요소를 찾을 때 쓴다. 화면 03 은 약관 절 요소를 받는다. */
export function registryKey(screen: OpenStepScreen, element: OpenStepElement): string;
export function registryKey(screen: "03", element: TermsElement): string;
export function registryKey(screen: string, element: string): string {
  return `ux.open_to_unlock.${screen}.${element}`;
}

/** 화면 01·02 의 요소 22개를 `uxKey` 결과와 견주고 속성 이름도 본다. */
export function expectUxKeysMatchRegistry(): void {
  expect(UX_KEY_ATTR).toBe("data-ux-key");
  for (const screen of ["01", "02"] as const) {
    for (const element of OPEN_STEP_ELEMENTS) {
      expect(uxKey(screen, element), `uxKey(${screen}, ${element})`).toBe(registryKey(screen, element));
    }
  }
}

/** `OPEN_STEP_MESSAGES_KO` 여섯 칸을 UXDR-0002 문구와 견준다. */
export function expectMessagesMatchUxdr(): void {
  expect(OPEN_STEP_MESSAGES_KO).toEqual({
    tocHeading: UXDR_0002.tocHeading,
    notice: UXDR_0002.notice,
    openButton: UXDR_0002.openButton,
    opening: UXDR_0002.opening,
    errorServer: UXDR_0002.errorServer,
    errorOffline: UXDR_0002.errorOffline,
  });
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
