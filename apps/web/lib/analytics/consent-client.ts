/**
 * 브라우저 쪽 분석 동의 저장·철회. 지금은 몸체 없는 스텁이라 아무것도 하지 않는다.
 */
import type { AnalyticsConsent } from "./consent";

export function getConsent(): AnalyticsConsent {
  return null;
}

export function setConsent(value: "granted" | "denied"): { persisted: boolean } {
  void value;
  return { persisted: false };
}

export function withdrawAnalytics(measurementId: string | null): void {
  void measurementId;
}

export function clearGaCookies(): void {}

export function openConsentBanner(returnFocusTo?: HTMLElement | null): void {
  void returnFocusTo;
}

export function subscribeConsent(
  listener: (value: AnalyticsConsent) => void,
): () => void {
  void listener;
  return () => {};
}

export function resetConsentForTest(): void {}
