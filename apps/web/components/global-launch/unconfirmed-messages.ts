// 스텁(TASK-0a). 몸체는 구현 task 가 채운다. 시그니처는 ADR-0013 6절 그대로.
import type { AppLocale } from "@/i18n/config";

export interface UnconfirmedMessages {
  notice: string;
  contactLabel: string;
}

export const UNCONFIRMED_MESSAGES_EN: UnconfirmedMessages = { notice: "", contactLabel: "" };

export const UNCONFIRMED_MESSAGES_KO: UnconfirmedMessages = { notice: "", contactLabel: "" };

export function getUnconfirmedMessages(locale: AppLocale): UnconfirmedMessages {
  void locale;
  return UNCONFIRMED_MESSAGES_KO;
}
