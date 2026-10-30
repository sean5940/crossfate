// 공통 영어 약관 페이지의 본문 컨테이너와 끝 요소 셋이다 (UX-global-launch-05).
import type { JSX, ReactNode } from "react";

import { uxKeyGL } from "./ux-key";

const CLAUSE_CLASS = "text-[14px] leading-relaxed text-[var(--color-text)]/85";

export function LegalBody(props: { children: ReactNode }): JSX.Element {
  return (
    <div className="mt-10 space-y-8" data-ux-key={uxKeyGL("05", "legal_body")}>
      {props.children}
    </div>
  );
}

export function RefundSameCurrencySentence(props: { text: string }): JSX.Element {
  return (
    <p className={`mt-2.5 ${CLAUSE_CLASS}`} data-ux-key={uxKeyGL("05", "refund_same_currency")}>
      {props.text}
    </p>
  );
}

export function GoverningLawClause(props: { heading: string; text: string }): JSX.Element {
  return (
    <section>
      <h2 className="font-display text-xl font-bold text-[var(--color-gold-soft)]">{props.heading}</h2>
      <div className="mt-3 space-y-2.5">
        <p className={CLAUSE_CLASS} data-ux-key={uxKeyGL("05", "governing_law")}>
          {props.text}
        </p>
      </div>
    </section>
  );
}
