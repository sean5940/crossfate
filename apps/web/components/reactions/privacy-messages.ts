// TASK-0a 스텁. 몸체는 구현 task 가 채운다(ADR-0020 6절).
import type { Locale as AppLocale } from "@crossfate/narrate";

export interface ReactionPrivacyMessages {
  heading: string;
  fields: string;
  purpose: string;
  retention: string;
}

export const REACTION_PRIVACY_MESSAGES = {} as Readonly<Record<AppLocale, ReactionPrivacyMessages>>;

export function getReactionPrivacyMessages(_locale: AppLocale): ReactionPrivacyMessages {
  return { heading: "", fields: "", purpose: "", retention: "" };
}
