/**
 * 동의 배너와 쿠키 설정 단추 문구. 번역이 없는 언어는 영어 문구를 쓴다.
 */
import type { AppLocale } from "@/i18n/config";
import { PRIVACY_SLUG } from "@/i18n/legal/editions";
import { localeClientCopy } from "@/i18n/locale-client";
import { legalPath } from "@/i18n/public-path";

export interface ConsentMessages {
  regionLabel: string;
  text: string;
  privacyLink: string;
  accept: string;
  reject: string;
  cookieSettings: string;
}

export const CONSENT_MESSAGES_KO: ConsentMessages = {
  regionLabel: "분석 쿠키 동의",
  text: "어떤 기능이 많이 쓰이는지 세려고 Google Analytics 쿠키를 써요. 허용하면 결과 유형과 결과 문장에 고른 답도 함께 보내요. 허용할 때만 켜져요.",
  privacyLink: "개인정보처리방침에서 자세히 보기",
  accept: "분석 쿠키 허용",
  reject: "허용 안 함",
  cookieSettings: "쿠키 설정",
};

export const CONSENT_MESSAGES_EN: ConsentMessages = {
  regionLabel: "Analytics cookie consent",
  text: "We use Google Analytics cookies to count which features get used. If you allow them, we also send your result type and the answers you choose on result sentences. They only turn on if you allow them.",
  privacyLink: "Details in our privacy policy",
  accept: "Allow analytics",
  reject: "Don't allow",
  cookieSettings: "Cookie settings",
};

export function getConsentMessages(locale: AppLocale): ConsentMessages {
  if (locale === "ko") return CONSENT_MESSAGES_KO;
  return localeClientCopy(locale)?.consent ?? CONSENT_MESSAGES_EN;
}

export function privacyGa4Href(locale: AppLocale): string {
  return `${legalPath(locale, PRIVACY_SLUG)}#google-analytics`;
}
