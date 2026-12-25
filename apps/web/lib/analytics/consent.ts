/**
 * 분석 동의 쿠키 규칙. 쿠키 읽기·쓰기 문자열을 만드는 순수 함수만 둔다.
 * 부수 효과가 없고 서버·브라우저가 함께 쓴다.
 */
export const ANALYTICS_CONSENT_COOKIE = "analytics_consent_2";
/**
 * 예전 동의 쿠키 이름. 보내는 항목을 더 자세히 알리면서 이름을 바꿔 허용했던 사람에게도 다시 묻는다.
 * 예전에 거부한 선택은 그대로 따르고 새로 고르면 이 쿠키를 지운다.
 */
export const LEGACY_ANALYTICS_CONSENT_COOKIE = "analytics_consent";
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

/** 예전 쿠키의 값에서 지금도 따르는 선택. 거부만 따른다. */
export function legacyConsent(value: string | undefined): AnalyticsConsent {
  return value === "denied" ? "denied" : null;
}

export function readAnalyticsConsent(cookieString: string): AnalyticsConsent {
  const entries = cookieEntries(cookieString);
  for (const [name, value] of entries) {
    if (name === ANALYTICS_CONSENT_COOKIE && (value === "granted" || value === "denied")) {
      return value;
    }
  }
  return legacyConsent(entries.find(([name]) => name === LEGACY_ANALYTICS_CONSENT_COOKIE)?.[1]);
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
