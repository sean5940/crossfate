// TASK-0a 스텁. 몸체는 구현 task 가 채운다(ADR-0020 6절).
import type { JSX } from "react";

import type { ReactionPrivacyMessages } from "./privacy-messages";

export interface ReactionPrivacyItemProps {
  messages: ReactionPrivacyMessages;
  clauseNumberPrefix?: string;
}

export function ReactionPrivacyItem(_props: ReactionPrivacyItemProps): JSX.Element {
  return <></>;
}
