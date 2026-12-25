/**
 * 요청 쿠키에서 분석 동의 값을 읽는다. 값이 granted·denied 가 아니면 null 이다.
 */
import "server-only";
import { cookies } from "next/headers";
import {
  ANALYTICS_CONSENT_COOKIE,
  LEGACY_ANALYTICS_CONSENT_COOKIE,
  legacyConsent,
  type AnalyticsConsent,
} from "./consent";

export async function readConsentFromRequest(): Promise<AnalyticsConsent> {
  const jar = await cookies();
  const value = jar.get(ANALYTICS_CONSENT_COOKIE)?.value;
  if (value === "granted" || value === "denied") return value;
  return legacyConsent(jar.get(LEGACY_ANALYTICS_CONSENT_COOKIE)?.value);
}
