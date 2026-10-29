// 시그니처는 ADR-0013 6절 그대로.
// 값은 화면 명세(UXDR-0014 2절) 원문이다. ui.json 사전에 두면 나머지 일곱 언어 사전과
// 번역 검사(scripts/i18n/check-locale)가 같은 키를 요구해 이 task 범위를 넘으므로 상수로 둔다.
import type { AppLocale } from "@/i18n/config";

export interface UnconfirmedMessages {
  notice: string;
  contactLabel: string;
}

export const UNCONFIRMED_MESSAGES_EN: UnconfirmedMessages = {
  notice: "We couldn't confirm your payment. This isn't anything you did wrong. Contact us and we'll look into it for you.",
  contactLabel: "Contact us:",
};

export const UNCONFIRMED_MESSAGES_KO: UnconfirmedMessages = {
  notice: "결제를 확인하지 못했어요. 손님 잘못이 아니에요. 문의하시면 확인해 드릴게요.",
  contactLabel: "문의:",
};

/** en 이면 영어 문구를 내고 그 밖의 언어는 한국어로 물러선다(`getMessages` 와 같은 규칙). */
export function getUnconfirmedMessages(locale: AppLocale): UnconfirmedMessages {
  return locale === "en" ? UNCONFIRMED_MESSAGES_EN : UNCONFIRMED_MESSAGES_KO;
}
