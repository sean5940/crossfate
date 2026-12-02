/**
 * 브라우저 쪽 광고 동의 읽기·쓰기·구독이다 (ADR-0061 2.3·6절). 'use client' 쪽에서만 부른다.
 * window 가 없으면 null 을 내거나 아무것도 하지 않는다. 쿠키에만 저장한다.
 */
import { AD_CONSENT_EVENT, adConsentCookieString, readAdConsent, type AdConsent } from "./ad-consent";

const unsubscribers = new Set<() => void>();

export function getAdConsent(): AdConsent {
  if (typeof window === "undefined") return null;
  try {
    return readAdConsent(document.cookie);
  } catch {
    return null;
  }
}

/** 쿠키를 쓰고 `ad-consent` 를 낸다. 쿠키가 막혀 남지 않았으면 `persisted` 가 false 다. */
export function setAdConsent(value: "granted" | "denied"): { persisted: boolean } {
  if (typeof window === "undefined") return { persisted: false };
  let persisted = false;
  try {
    document.cookie = adConsentCookieString(value, window.location.protocol === "https:");
    persisted = readAdConsent(document.cookie) === value;
  } catch {
    persisted = false;
  }
  window.dispatchEvent(new CustomEvent(AD_CONSENT_EVENT, { detail: value }));
  return { persisted };
}

/** 바뀔 때마다 이벤트의 detail 값을 넘긴다. 돌려받은 함수를 부르면 구독을 푼다. */
export function subscribeAdConsent(listener: (value: AdConsent) => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = (event: Event) => {
    const detail = (event as CustomEvent<unknown>).detail;
    listener(detail === "granted" || detail === "denied" ? detail : getAdConsent());
  };
  window.addEventListener(AD_CONSENT_EVENT, handler);
  const unsubscribe = () => {
    window.removeEventListener(AD_CONSENT_EVENT, handler);
    unsubscribers.delete(unsubscribe);
  };
  unsubscribers.add(unsubscribe);
  return unsubscribe;
}

/** 시험 사이에 남은 구독을 모두 푼다. 쿠키는 건드리지 않는다(`seedAdConsentForTest(null)` 이 지운다). */
export function resetAdConsentForTest(): void {
  for (const unsubscribe of [...unsubscribers]) unsubscribe();
}
