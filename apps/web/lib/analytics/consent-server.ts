/**
 * 요청 쿠키에서 분석 동의 값을 읽는다. 값이 granted·denied 가 아니면 null 이다.
 */
import "server-only";
import { cookies } from "next/headers";
import { ANALYTICS_CONSENT_COOKIE, type AnalyticsConsent } from "./consent";

export async function readConsentFromRequest(): Promise<AnalyticsConsent> {
  const value = (await cookies()).get(ANALYTICS_CONSENT_COOKIE)?.value;
  return value === "granted" || value === "denied" ? value : null;
}
