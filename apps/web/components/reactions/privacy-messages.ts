import type { Locale as AppLocale } from "@crossfate/narrate";

import messages from "@/i18n/legal/result-reaction-privacy.json";

export interface ReactionPrivacyMessages {
  heading: string;
  fields: string;
  purpose: string;
  retention: string;
}

export const REACTION_PRIVACY_MESSAGES: Readonly<Partial<Record<AppLocale, ReactionPrivacyMessages>>> = {
  ko: messages.ko,
  en: messages.en,
};

export function getReactionPrivacyMessages(locale: AppLocale): ReactionPrivacyMessages {
  return REACTION_PRIVACY_MESSAGES[locale] ?? messages.en;
}
