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

/** 문구가 없는 언어는 영어 문구를 준다. 지금 처리방침이 열린 판은 한국어 판과 공통 영어 판뿐이다. */
export function getReactionPrivacyMessages(locale: AppLocale): ReactionPrivacyMessages {
  return REACTION_PRIVACY_MESSAGES[locale] ?? messages.en;
}
