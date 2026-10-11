/* eslint-disable @typescript-eslint/no-unused-vars -- 스텁: 구현이 인자를 쓰면 이 줄을 지운다 */
/**
 * 환불 정책 약관 페이지에 붙는 열어보기 절.
 *
 * 기존 환불 조항 뒤에 절 제목과 문장 셋을 그려야 한다. 요소마다 `data-ux-key` 를 단다.
 * 절은 `ux.open_to_unlock.03.open_terms` 이고 제목은 `.open_terms_heading` 이고 문장은
 * `.clause_open_start`·`.clause_refund_window`·`.clause_toc_preview` 다.
 *
 * 이 파일은 스텁이다. 빈 `<section>` 만 그리고 `messages` 를 쓰지 않는다. 약관 페이지에서
 * 부르지 않는다.
 */

import type { JSX } from "react";

import type { OpenStepTermsMessages } from "./terms-messages";

export interface OpenStepTermsSectionProps {
  messages: OpenStepTermsMessages;
}

export function OpenStepTermsSection(props: OpenStepTermsSectionProps): JSX.Element {
  return <section data-ux-key="ux.open_to_unlock.03.open_terms" />;
}
