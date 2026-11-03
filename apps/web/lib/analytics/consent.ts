/**
 * 분석 동의 쿠키 규칙. 쿠키 읽기·쓰기 문자열을 만드는 순수 함수만 둔다.
 * 부수 효과가 없고 서버·브라우저가 함께 쓴다.
 */
export const ANALYTICS_CONSENT_COOKIE = "analytics_consent";
export const ANALYTICS_CONSENT_MAX_AGE_S = 15_552_000;
export const ANALYTICS_CONSENT_EVENT = "analytics-consent";
export const CONSENT_ACCEPT_SELECTOR = "[data-sdlc-consent=accept]";

export type AnalyticsConsent = "granted" | "denied" | null;

function cookieEntries(cookieString: string): Array<[string, string]> {
  return cookieString
    .split("; ")
    .filter((piece) => piece !== "")
    .map((piece) => {
      const eq = piece.indexOf("=");
      return eq === -1 ? [piece, ""] : [piece.slice(0, eq), piece.slice(eq + 1)];
    });
}

export function readAnalyticsConsent(cookieString: string): AnalyticsConsent {
  for (const [name, value] of cookieEntries(cookieString)) {
    if (name === ANALYTICS_CONSENT_COOKIE && (value === "granted" || value === "denied")) {
      return value;
    }
  }
  return null;
}

export function consentCookieString(
  value: "granted" | "denied",
  secure: boolean,
): string {
  const base = `${ANALYTICS_CONSENT_COOKIE}=${value}; Path=/; Max-Age=${ANALYTICS_CONSENT_MAX_AGE_S}; SameSite=Lax`;
  return secure ? `${base}; Secure` : base;
}

export function gaCookieNames(cookieString: string): string[] {
  return cookieEntries(cookieString)
    .map(([name]) => name)
    .filter((name) => name.startsWith("_ga"));
}
