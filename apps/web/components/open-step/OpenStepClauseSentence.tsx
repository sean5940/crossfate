/**
 * 약관에서 고친 문장 하나를 그리는 컴포넌트다 (ADR-0003 6절 `OpenStepClauseSentence`).
 *
 * element 가 가리키는 칸의 문장 하나만 UX Key 속성과 함께 그린다. 기본은 `span` 이라 문단 안에 끼워 넣을 수 있다. `as="p"` 는 문장이 문단 하나일 때 쓴다.
 * 서버에서 한 번 그리는 표시 컴포넌트라 상태도 훅도 없다.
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

/** UX Key 속성 이름과 화면 03(약관) 접두어다. `./ux-key` 를 가져올 수 없어서 이 파일 안에 둔다. */
const UX_KEY_ATTR = "data-ux-key";
const UX_KEY_PREFIX = "ux.open_to_unlock.03.";

/** element 마다 메시지 모듈의 어느 칸을 그리는지 짝지은 표다. */
const SENTENCE_FIELD: Record<OpenStepLegalClauseElement, keyof OpenStepLegalClauseMessages> = {
  refund_clause_open_timing: "refundClauseOpenTiming",
  refund_clause_withdrawal_limit: "refundClauseWithdrawalLimit",
  terms_clause_content_kind: "termsClauseContentKind",
  terms_clause_withdrawal_limit: "termsClauseWithdrawalLimit",
};

/** 약관 페이지의 이웃 문단과 같은 클래스다. */
const PARAGRAPH_CLASS = "text-[14px] leading-relaxed text-[var(--color-text)]/85";

export function OpenStepClauseSentence({ element, messages, as = "span" }: OpenStepClauseSentenceProps): JSX.Element {
  const keyAttr = { [UX_KEY_ATTR]: `${UX_KEY_PREFIX}${element}` };
  const sentence = messages[SENTENCE_FIELD[element]];
  if (as === "p") {
    return (
      <p className={PARAGRAPH_CLASS} {...keyAttr}>
        {sentence}
      </p>
    );
  }
  return <span {...keyAttr}>{sentence}</span>;
}
