import type { JSX } from "react";

import type { ReactionPrivacyMessages } from "./privacy-messages";

export interface ReactionPrivacyItemProps {
  messages: ReactionPrivacyMessages;
  clauseNumberPrefix?: string;
}

const KEY = "ux.result_expectation_gap.04.reaction_privacy";

export function ReactionPrivacyItem({ messages, clauseNumberPrefix }: ReactionPrivacyItemProps): JSX.Element {
  return (
    <section data-ux-key={`${KEY}_item`}>
      <h2 data-ux-key={`${KEY}_heading`} className="font-display text-xl font-bold text-[var(--color-gold-soft)]">
        {clauseNumberPrefix ?? ""}
        {messages.heading}
      </h2>
      <div className="mt-3 space-y-2.5">
        <p data-ux-key={`${KEY}_fields`} className="text-[14px] leading-relaxed text-[var(--color-text)]/85">
          {messages.fields}
        </p>
        <p data-ux-key={`${KEY}_purpose`} className="text-[14px] leading-relaxed text-[var(--color-text)]/85">
          {messages.purpose}
        </p>
        <p data-ux-key={`${KEY}_retention`} className="text-[14px] leading-relaxed text-[var(--color-text)]/85">
          {messages.retention}
        </p>
      </div>
    </section>
  );
}
