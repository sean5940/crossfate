/**
 * 약관에서 고친 문장 하나를 그리는 컴포넌트다 (ADR-0003 6절 `OpenStepClauseSentence`).
 *
 * element 에 맞는 문구 칸 하나를 UX Key 와 함께 그린다. 훅이 없는 표시 컴포넌트다.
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

const FIELD_OF: Readonly<Record<OpenStepLegalClauseElement, keyof OpenStepLegalClauseMessages>> = {
  refund_clause_open_timing: "refundClauseOpenTiming",
  refund_clause_withdrawal_limit: "refundClauseWithdrawalLimit",
  terms_clause_content_kind: "termsClauseContentKind",
  terms_clause_withdrawal_limit: "termsClauseWithdrawalLimit",
};

export function OpenStepClauseSentence({ element, messages, as }: OpenStepClauseSentenceProps): JSX.Element {
  const Tag = as ?? "span";
  return <Tag data-ux-key={`ux.open_to_unlock.03.${element}`}>{messages[FIELD_OF[element]]}</Tag>;
}
