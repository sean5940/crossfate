/**
 * 브라우저 쪽 분석 동의 저장·철회. 동의는 쿠키에만 저장하고 웹 저장소에는 쓰지 않는다.
 * 거부를 고르면 분석이 웹 저장소에 남긴 값을 지운다.
 */
import {
  ANALYTICS_CONSENT_EVENT,
  consentCookieString,
  gaCookieNames,
  LEGACY_ANALYTICS_CONSENT_COOKIE,
  readAnalyticsConsent,
  type AnalyticsConsent,
} from "./consent";
import { currentMeasurementId, setActiveMeasurementId } from "./measurement-id";
import { ANALYTICS_STORAGE_KEYS } from "./storage-keys";

/** 쿠키 설정 단추가 배너를 다시 열 때 내는 알림 이름. detail 에 `{ returnFocusTo }` 를 싣는다. */
export const ANALYTICS_CONSENT_OPEN_EVENT = "analytics-consent-open";

/** 쿠키를 쓸 수 없을 때 이 화면 경로에서만 유효한 동의. setConsent 가 채우고 getConsent 가 같은 경로에서만 읽는다. */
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
  const previous = getConsent();
  if (value === "denied") {
    if (previous === "granted") withdrawAnalytics(currentMeasurementId());
    // 동의 쿠키가 사라지거나 이름이 바뀐 뒤에도 GA 쿠키와 저장소 값은 남는다. 그래서 앞 선택을 보지 않고 거부면 늘 지운다.
    clearGaCookies();
    clearAnalyticsStorage();
  }
  let persisted = false;
  try {
    document.cookie = consentCookieString(value, window.location.protocol === "https:");
    persisted = readAnalyticsConsent(document.cookie) === value;
    if (persisted) document.cookie = `${LEGACY_ANALYTICS_CONSENT_COOKIE}=; Max-Age=0; Path=/`;
  } catch {
    persisted = false;
  }
  memoryConsent = persisted ? null : { value, pathname: window.location.pathname };
  window.dispatchEvent(new CustomEvent(ANALYTICS_CONSENT_EVENT, { detail: value }));
  return { persisted };
}

/** GA4 가 이 측정 ID 로 더 보내지 않도록 gtag.js 가 읽는 끄기 표지를 켠다. 측정 ID 가 없으면 아무것도 하지 않는다. */
export function disableGaCollection(measurementId: string | null): void {
  if (measurementId === null) return;
  (window as unknown as Record<string, unknown>)[`ga-disable-${measurementId}`] = true;
}

export function withdrawAnalytics(measurementId: string | null): void {
  disableGaCollection(measurementId);
  clearGaCookies();
}

/** 분석을 허용한 뒤에만 쓰는 저장소 값을 지운다. 다른 기능이 쓰는 값은 그대로 둔다. */
function clearAnalyticsStorage(): void {
  const removals = [
    () => window.localStorage.removeItem(ANALYTICS_STORAGE_KEYS.typeSeen),
    () => window.sessionStorage.removeItem(ANALYTICS_STORAGE_KEYS.entryView),
  ];
  for (const remove of removals) {
    try {
      remove();
    } catch {
      // 저장소 접근이 막힌 브라우저에는 쓴 값도 없다.
    }
  }
}

/** 호스트 이름의 상위 도메인 후보. 라벨이 둘 이상인 접미만 낸다(IP 주소·localhost·최상위 한 라벨은 빈 배열). */
export function cookieDomainCandidates(hostname: string): string[] {
  if (hostname.includes(":") || /^\d+(\.\d+){3}$/.test(hostname)) return [];
  const labels = hostname.split(".");
  const candidates: string[] = [];
  for (let start = 0; start <= labels.length - 2; start += 1) {
    candidates.push(labels.slice(start).join("."));
  }
  return candidates;
}

export function clearGaCookies(): void {
  try {
    const domains = cookieDomainCandidates(window.location.hostname);
    for (const name of gaCookieNames(document.cookie)) {
      document.cookie = `${name}=; Max-Age=0; Path=/`;
      for (const domain of domains) {
        document.cookie = `${name}=; Max-Age=0; Path=/; Domain=${domain}`;
      }
    }
  } catch {
    // 쿠키 접근이 막힌 브라우저에서는 지울 것도 읽을 것도 없다.
  }
}

export function openConsentBanner(returnFocusTo?: HTMLElement | null): void {
  window.dispatchEvent(
    new CustomEvent(ANALYTICS_CONSENT_OPEN_EVENT, { detail: { returnFocusTo: returnFocusTo ?? null } }),
  );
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
  setActiveMeasurementId(null);
}
