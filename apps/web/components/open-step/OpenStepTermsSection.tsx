/**
 * 환불 정책 페이지에 더하는 열어보기 약관 절 컴포넌트다 (ADR-0003 6절 `OpenStepTermsSection`).
 *
 * 제목 하나와 조항 세 개를 정해진 순서로 그린다. 서버에서 한 번 그리는 표시 컴포넌트라 상태도 훅도 없다.
 * 클래스는 같은 페이지의 이웃 절과 같다. 이웃 절과 달리 제목 앞에 번호를 붙이지 않는다(UXDR-0002 가 제목 문자열을 정했다).
 */

import type { JSX, ReactNode } from "react";

import type { OpenStepTermsMessages } from "./terms-messages";

// 이 파일은 약관 배포 가지에 따로 옮겨질 수 있어서 열어보기 모듈(`./ux-key` 등)을 가져오지 않는다.
const UX_KEY_ATTR = "data-ux-key";

export interface OpenStepTermsSectionProps {
  messages: OpenStepTermsMessages;
  children?: ReactNode;
}

/** 화면 03(약관 절)의 UX Key 다섯이다. `uxKey` 는 화면 01·02 만 받아서 이 파일 안에 둔다. */
const TERMS_UX_KEY = {
  section: "ux.open_to_unlock.03.open_terms",
  heading: "ux.open_to_unlock.03.open_terms_heading",
  openStart: "ux.open_to_unlock.03.clause_open_start",
  refundWindow: "ux.open_to_unlock.03.clause_refund_window",
  tocPreview: "ux.open_to_unlock.03.clause_toc_preview",
} as const;

const keyAttr = (key: string) => ({ [UX_KEY_ATTR]: key });

const CLAUSE_CLASS = "text-[14px] leading-relaxed text-[var(--color-text)]/85";

export function OpenStepTermsSection({ messages, children }: OpenStepTermsSectionProps): JSX.Element {
  return (
    <section {...keyAttr(TERMS_UX_KEY.section)}>
      <h2
        className="font-display text-xl font-bold text-[var(--color-gold-soft)]"
        {...keyAttr(TERMS_UX_KEY.heading)}
      >
        {messages.heading}
      </h2>
      <div className="mt-3 space-y-2.5">
        <p className={CLAUSE_CLASS} {...keyAttr(TERMS_UX_KEY.openStart)}>
          {messages.clauseOpenStart}
        </p>
        <p className={CLAUSE_CLASS} {...keyAttr(TERMS_UX_KEY.refundWindow)}>
          {messages.clauseRefundWindow}
        </p>
        <p className={CLAUSE_CLASS} {...keyAttr(TERMS_UX_KEY.tocPreview)}>
          {messages.clauseTocPreview}
        </p>
      </div>
      {children}
    </section>
  );
}
