import type { JSX } from "react";

import type { ReactionPrivacyMessages } from "./privacy-messages";

export interface ReactionPrivacyItemProps {
  messages: ReactionPrivacyMessages;
  clauseNumberPrefix?: string;
}

const KEY = "ux.result_expectation_gap.04.reaction_privacy";
// 약관 페이지의 다른 조항 문단과 같은 클래스다
const PARAGRAPH_CLASS = "text-[14px] leading-relaxed text-[var(--color-text)]/85";

export function ReactionPrivacyItem({ messages, clauseNumberPrefix }: ReactionPrivacyItemProps): JSX.Element {
  return (
    <section data-ux-key={`${KEY}_item`}>
      <h2 data-ux-key={`${KEY}_heading`} className="font-display text-xl font-bold text-[var(--color-gold-soft)]">
        {clauseNumberPrefix ?? ""}
        {messages.heading}
      </h2>
      <div className="mt-3 space-y-2.5">
        <p data-ux-key={`${KEY}_fields`} className={PARAGRAPH_CLASS}>
          {messages.fields}
        </p>
        {messages.analytics && (
          <p data-ux-key={`${KEY}_analytics`} className={PARAGRAPH_CLASS}>
            {messages.analytics}
          </p>
        )}
        <p data-ux-key={`${KEY}_purpose`} className={PARAGRAPH_CLASS}>
          {messages.purpose}
        </p>
        <p data-ux-key={`${KEY}_retention`} className={PARAGRAPH_CLASS}>
          {messages.retention}
        </p>
      </div>
    </section>
  );
}
