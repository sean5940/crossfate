/**
 * 분석 동의 쿠키 규칙. 지금은 몸체 없는 스텁이라 상수만 ADR 값이고 함수는 기본값을 돌려준다.
 * 부수 효과가 없고 서버·브라우저가 함께 쓴다.
 */
export const ANALYTICS_CONSENT_COOKIE = "analytics_consent";
export const ANALYTICS_CONSENT_MAX_AGE_S = 15_552_000;
export const ANALYTICS_CONSENT_EVENT = "analytics-consent";
export const CONSENT_ACCEPT_SELECTOR = "[data-sdlc-consent=accept]";

export type AnalyticsConsent = "granted" | "denied" | null;

export function readAnalyticsConsent(cookieString: string): AnalyticsConsent {
  void cookieString;
  return null;
}

export function consentCookieString(
  value: "granted" | "denied",
  secure: boolean,
): string {
  void value;
  void secure;
  return "";
}

export function gaCookieNames(cookieString: string): string[] {
  void cookieString;
  return [];
}
