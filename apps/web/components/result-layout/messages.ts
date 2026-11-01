// TASK-0a 스텁. 몸체는 구현 task 가 채운다(ADR-0016 6절).
import type { Locale as AppLocale } from "@crossfate/narrate";

export interface ResultLayoutMessages {
  fortuneSummaryTitle: string;
  personalityTitle: string;
  loading: string;
}

export const RESULT_LAYOUT_MESSAGES_KO: ResultLayoutMessages = {
  fortuneSummaryTitle: "",
  personalityTitle: "",
  loading: "",
};

export const RESULT_LAYOUT_MESSAGES_EN: ResultLayoutMessages = {
  fortuneSummaryTitle: "",
  personalityTitle: "",
  loading: "",
};

export function getResultLayoutMessages(_locale: AppLocale): ResultLayoutMessages {
  return { fortuneSummaryTitle: "", personalityTitle: "", loading: "" };
}
