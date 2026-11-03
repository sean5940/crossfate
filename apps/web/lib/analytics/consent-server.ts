/**
 * 요청 쿠키에서 분석 동의 값을 읽는다. 지금은 몸체 없는 스텁이라 늘 null 이다.
 */
import "server-only";
import type { AnalyticsConsent } from "./consent";

export function readConsentFromRequest(): Promise<AnalyticsConsent> {
  return Promise.resolve(null);
}
