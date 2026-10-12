/**
 * 환불 정책 페이지에 더할 열어보기 약관 절 컴포넌트다 (ADR-0003 6절 `OpenStepTermsSection`).
 *
 * 지금은 스텁이다. 제목과 조항 없이 빈 `<section />` 만 그린다.
 * 구현 task 는 `messages` 의 제목과 조항 세 개를 채우고 각 요소에 UX Key(`ux.open_to_unlock.03.*`)를 단다.
 */

/* eslint-disable @typescript-eslint/no-unused-vars -- 스텁이다. 구현 task 가 인자를 쓰면 이 줄을 지운다 */

import type { JSX } from "react";

import type { OpenStepTermsMessages } from "./terms-messages";

export interface OpenStepTermsSectionProps {
  messages: OpenStepTermsMessages;
}

export function OpenStepTermsSection(props: OpenStepTermsSectionProps): JSX.Element {
  return <section />;
}
