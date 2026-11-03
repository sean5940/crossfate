/**
 * 동의 배너 문구. 지금은 몸체 없는 스텁이라 문구가 모두 빈 문자열이다.
 */
import type { AppLocale } from "@/i18n/config";

export interface ConsentMessages {
  regionLabel: string;
  text: string;
  privacyLink: string;
  accept: string;
  reject: string;
  cookieSettings: string;
}

const EMPTY_CONSENT_MESSAGES: ConsentMessages = {
  regionLabel: "",
  text: "",
  privacyLink: "",
  accept: "",
  reject: "",
  cookieSettings: "",
};

export const CONSENT_MESSAGES_KO: ConsentMessages = { ...EMPTY_CONSENT_MESSAGES };

export const CONSENT_MESSAGES_EN: ConsentMessages = { ...EMPTY_CONSENT_MESSAGES };

export function getConsentMessages(locale: AppLocale): ConsentMessages {
  void locale;
  return CONSENT_MESSAGES_KO;
}

export function privacyGa4Href(locale: AppLocale): string {
  void locale;
  return "";
}
