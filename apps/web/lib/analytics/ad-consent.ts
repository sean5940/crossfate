/**
 * 광고 동의 쿠키 규칙이다 (ADR-0061 2.3·6절). 쿠키 읽기·쓰기 문자열을 만드는 순수 함수만 둔다.
 * 부수 효과가 없고 서버·브라우저가 함께 쓴다. 분석 동의(`consent.ts`)와 같은 꼴이다.
 */
export type AdConsent = "granted" | "denied" | null;

export const AD_CONSENT_COOKIE = "ad_consent";

/** window CustomEvent 이름이다. detail 은 `granted`·`denied` 다. */
export const AD_CONSENT_EVENT = "ad-consent";

/** 180일이다. 분석 동의 쿠키와 같은 값이다. */
const AD_CONSENT_MAX_AGE_S = 15_552_000;

/** `granted`·`denied` 밖의 값과 쿠키가 없는 경우는 null 이다. */
export function readAdConsent(cookieString: string): AdConsent {
  for (const piece of cookieString.split(";")) {
    const trimmed = piece.trim();
    const eq = trimmed.indexOf("=");
    if (eq === -1 || trimmed.slice(0, eq) !== AD_CONSENT_COOKIE) continue;
    const value = trimmed.slice(eq + 1);
    if (value === "granted" || value === "denied") return value;
  }
  return null;
}

export function adConsentCookieString(value: "granted" | "denied", secure: boolean): string {
  const base = `${AD_CONSENT_COOKIE}=${value}; Path=/; Max-Age=${AD_CONSENT_MAX_AGE_S}; SameSite=Lax`;
  return secure ? `${base}; Secure` : base;
}
