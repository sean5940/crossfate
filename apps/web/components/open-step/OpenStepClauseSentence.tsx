/* eslint-disable @typescript-eslint/no-unused-vars -- 스텁이라 props 를 아직 읽지 않는다. 구현 task 가 문장을 그리게 만들면서 이 줄을 지운다. */
/**
 * 약관에서 고친 문장 하나를 그리는 컴포넌트다 (ADR-0003 6절 `OpenStepClauseSentence`).
 *
 * 지금은 스텁이라 아무것도 그리지 않는다(빈 Fragment). 훅이 없는 표시 컴포넌트로 만들 예정이다.
 * 이 파일은 약관 배포 가지에 따로 옮겨질 수 있어서 열어보기 모듈(`./ux-key`·`./messages` 등)을 가져오지 않는다.
 */

import type { JSX } from "react";

import type { OpenStepLegalClauseMessages } from "./legal-clause-messages";

export type OpenStepLegalClauseElement =
  | "refund_clause_open_timing"
  | "refund_clause_withdrawal_limit"
  | "terms_clause_content_kind"
  | "terms_clause_withdrawal_limit";

export interface OpenStepClauseSentenceProps {
  element: OpenStepLegalClauseElement;
  messages: OpenStepLegalClauseMessages;
  as?: "span" | "p";
}

export function OpenStepClauseSentence(props: OpenStepClauseSentenceProps): JSX.Element {
  return <></>;
}
