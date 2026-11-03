/**
 * 브라우저 쪽 분석 동의 저장·철회. 읽기 쪽(getConsent·subscribeConsent)만 채웠고 쓰기 쪽은 아직 아무것도 하지 않는다.
 */
import {
  ANALYTICS_CONSENT_EVENT,
  readAnalyticsConsent,
  type AnalyticsConsent,
} from "./consent";

/** 쿠키를 쓸 수 없을 때 이 화면 경로에서만 유효한 동의. 값은 setConsent(TASK-6)가 채우고 여기서는 읽기만 한다. */
let memoryConsent: { value: "granted" | "denied"; pathname: string } | null = null;

const unsubscribers = new Set<() => void>();

export function getConsent(): AnalyticsConsent {
  if (typeof window === "undefined") return null;
  const fromCookie = readAnalyticsConsent(document.cookie);
  if (fromCookie !== null) return fromCookie;
  if (memoryConsent !== null && memoryConsent.pathname === window.location.pathname) {
    return memoryConsent.value;
  }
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
  if (typeof window === "undefined") return () => {};
  const handler = () => listener(getConsent());
  window.addEventListener(ANALYTICS_CONSENT_EVENT, handler);
  const unsubscribe = () => {
    window.removeEventListener(ANALYTICS_CONSENT_EVENT, handler);
    unsubscribers.delete(unsubscribe);
  };
  unsubscribers.add(unsubscribe);
  return unsubscribe;
}

export function resetConsentForTest(): void {
  for (const unsubscribe of [...unsubscribers]) unsubscribe();
  memoryConsent = null;
}
