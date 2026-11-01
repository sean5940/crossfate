// TASK-0a 스텁. 몸체는 구현 task 가 채운다(ADR-0017 6절).
import type { Locale as AppLocale } from "@crossfate/narrate";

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

export const REACTION_MESSAGES_KO: ReactionMessages = {
  heading: "",
  yes: "",
  no: "",
  saved: "",
  clearHint: "",
  processing: "",
  errorServer: "",
  errorOffline: "",
};

export const REACTION_MESSAGES_EN: ReactionMessages = {
  heading: "",
  yes: "",
  no: "",
  saved: "",
  clearHint: "",
  processing: "",
  errorServer: "",
  errorOffline: "",
};

export function getReactionMessages(_locale: AppLocale): ReactionMessages {
  return {
    heading: "",
    yes: "",
    no: "",
    saved: "",
    clearHint: "",
    processing: "",
    errorServer: "",
    errorOffline: "",
  };
}
