/**
 * 약관에서 고친 문장 하나를 그리는 컴포넌트다 (ADR-0003 6절 `OpenStepClauseSentence`).
 *
 * element 마다 메시지 모듈의 칸 하나를 UX Key 와 함께 그린다. 기본은 문단 안에 끼우는 `span` 이고 `as="p"` 면 문단 하나(`p`)다.
 * 훅이 없는 표시 컴포넌트다.
 * 이 파일은 약관 배포 가지에 따로 옮겨질 수 있어서 열어보기 모듈(`./ux-key`·`./messages` 등)을 가져오지 않는다.
 * 그래서 Key 속성 이름과 접두어를 이 파일 안에 둔다.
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

const UX_KEY_ATTR = "data-ux-key";
const UX_KEY_PREFIX = "ux.open_to_unlock.03.";

/** element 마다 메시지 모듈의 어느 칸을 그리는지 짝지은 표다. */
const SENTENCE_FIELD: Record<
  OpenStepLegalClauseElement,
  Exclude<keyof OpenStepLegalClauseMessages, "refundWindowPhrase">
> = {
  refund_clause_open_timing: "refundClauseOpenTiming",
  refund_clause_withdrawal_limit: "refundClauseWithdrawalLimit",
  terms_clause_content_kind: "termsClauseContentKind",
  terms_clause_withdrawal_limit: "termsClauseWithdrawalLimit",
};

/** 이웃 문단과 같은 클래스다. */
const PARAGRAPH_CLASS = "text-[14px] leading-relaxed text-[var(--color-text)]/85";

export function OpenStepClauseSentence({ element, messages, as }: OpenStepClauseSentenceProps): JSX.Element {
  const keyAttr = { [UX_KEY_ATTR]: `${UX_KEY_PREFIX}${element}` };
  const text = messages[SENTENCE_FIELD[element]];
  if (as === "p") {
    return (
      <p className={PARAGRAPH_CLASS} {...keyAttr}>
        {text}
      </p>
    );
  }
  return <span {...keyAttr}>{text}</span>;
}
