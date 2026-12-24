// 문구는 i18n/result-reaction.json 에서 읽는다. ko/ui.json 에 키를 더하면 UiMessages 타입 때문에 로캘 파일 아홉 개를 함께 고쳐야 해서 따로 뒀다.
import type { Locale as AppLocale } from "@crossfate/narrate";

import dictionary from "@/i18n/result-reaction.json";
import { localeClientCopy } from "@/i18n/locale-client";

export interface ReactionMessages {
  heading: string;
  yes: string;
  no: string;
  saved: string;
  clearHint: string;
  processing: string;
  errorServer: string;
  errorOffline: string;
}

export const REACTION_MESSAGES_KO: ReactionMessages = dictionary.ko;

export const REACTION_MESSAGES_EN: ReactionMessages = dictionary.en;

/** 번역이 없는 언어는 영어 문구를 돌려준다. */
export function getReactionMessages(locale: AppLocale): ReactionMessages {
  if (locale === "ko") return REACTION_MESSAGES_KO;
  return localeClientCopy(locale)?.reaction ?? REACTION_MESSAGES_EN;
}
