/**
 * 시작 표시 문구. 지금은 몸체 없는 스텁이라 표는 비고 문구는 빈 문자열이다.
 */
import type { AppLocale } from "@/i18n/config";
import type { StartIntent } from "@/lib/start-intent";

export interface StartIntentMessages {
  birthTitle: string;
  birthLead: string;
  slotHeading: string;
}

export const START_INTENT_MESSAGES: Readonly<
  Record<AppLocale, Readonly<Partial<Record<StartIntent, StartIntentMessages>>>>
> = {
  ko: {},
  en: {},
};

export function getStartIntentMessages(
  locale: AppLocale,
  intent: StartIntent,
): StartIntentMessages {
  void locale;
  void intent;
  return { birthTitle: "", birthLead: "", slotHeading: "" };
}
