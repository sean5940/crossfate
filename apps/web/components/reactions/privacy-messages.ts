import type { Locale as AppLocale } from "@crossfate/narrate";

import revised from "@/i18n/legal/privacy-2027-sections.json";
import messages from "@/i18n/legal/result-reaction-privacy.json";
import { PRIVACY_2027_EFFECTIVE_DATE } from "@/lib/legal";

export interface ReactionPrivacyMessages {
  heading: string;
  fields: string;
  purpose: string;
  retention: string;
  /** 2027년 1월 판부터 있는 문단이다. 분석 쿠키를 허용했을 때 바깥으로 가는 것을 적는다. */
  analytics?: string;
}

export const REACTION_PRIVACY_MESSAGES: Readonly<Partial<Record<AppLocale, ReactionPrivacyMessages>>> = {
  ko: messages.ko,
  en: messages.en,
};

/** 문구가 없는 언어는 영어 문구를 준다. 지금 처리방침이 열린 판은 한국어 판과 공통 영어 판뿐이다. */
export function getReactionPrivacyMessages(locale: AppLocale): ReactionPrivacyMessages {
  return REACTION_PRIVACY_MESSAGES[locale] ?? messages.en;
}

/** 본문으로 보이는 처리방침 판의 적용일에 맞는 문구다. */
export function reactionPrivacyMessagesAt(locale: AppLocale, updatedAt: string): ReactionPrivacyMessages {
  const base = getReactionPrivacyMessages(locale);
  if (updatedAt < PRIVACY_2027_EFFECTIVE_DATE) return base;
  return { ...base, ...revised[locale === "ko" ? "ko" : "en"].reaction };
}
