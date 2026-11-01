// TASK-0a 스텁. 몸체는 구현 task 가 채운다(ADR-0016 6절).
import type { JSX } from "react";
import type { Locale as AppLocale } from "@crossfate/narrate";

import type { ReactionMessages } from "@/components/reactions/messages";
import type { ResultBodyModel } from "@/server/result-view/assemble";

export interface ResultBodyProps {
  model: ResultBodyModel;
  resultId: string;
  locale: AppLocale;
  paidSlot: JSX.Element;
  customSectionBodies: Readonly<Record<string, JSX.Element>>;
  reactionMessages: ReactionMessages;
}

export function ResultBody(_props: ResultBodyProps): JSX.Element {
  return <></>;
}
