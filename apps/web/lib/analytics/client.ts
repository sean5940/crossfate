/**
 * 브라우저 쪽 이벤트 전송. 동의, 측정 ID, 허용 매개변수, 주소 지우기를 모두 거친 뒤에만 gtag 로 보낸다.
 */
import { getConsent, subscribeConsent } from "./consent-client";
import {
  pageKind,
  sanitizeEventParams,
  sanitizePageUrl,
  type AnalyticsEventName,
  type AnalyticsEventParamMap,
  type CheckoutProduct,
} from "./events";
import { currentMeasurementId, setActiveMeasurementId } from "./measurement-id";

export const ANALYTICS_HANDOFF_TIMEOUT_MS = 300;

type GtagFn = (...args: unknown[]) => void;

/** 이벤트가 난 화면이다. 줄에 두었다가 다른 화면에서 보내도 난 화면으로 적는다. */
interface EventPage {
  href: string;
  referrer: string;
  path: string;
}

interface QueuedEvent {
  name: AnalyticsEventName;
  params: Record<string, string>;
  page: EventPage;
}

let queue: QueuedEvent[] = [];
let loaded = false;
let siteOrigin: string | null = null;
let unsubscribe: (() => void) | null = null;

export function isGtagLoaded(): boolean {
  return loaded;
}

export function markGtagLoaded(): void {
  loaded = true;
}

export function setAnalyticsSiteOrigin(origin: string): void {
  siteOrigin = origin;
}

function currentGtag(): GtagFn | null {
  const gtag = (window as unknown as { gtag?: unknown }).gtag;
  return typeof gtag === "function" ? (gtag as GtagFn) : null;
}

function currentPage(): EventPage {
  return { href: window.location.href, referrer: document.referrer, path: window.location.pathname };
}

function send(
  gtag: GtagFn,
  name: AnalyticsEventName,
  clean: Record<string, string>,
  page: EventPage,
  extra?: Record<string, unknown>,
): void {
  const origin = siteOrigin ?? window.location.origin;
  gtag("event", name, {
    ...clean,
    page_location: sanitizePageUrl(page.href, origin),
    page_referrer: sanitizePageUrl(page.referrer, origin),
    page_title: pageKind(page.path),
    ...extra,
  });
}

/** 동의를 고르기 전의 줄은 화면을 떠나면 버린다(ADR-0024 2.4). 문서를 새로 열지 않고 옮겨도 같다. */
function dropOtherPages(): void {
  queue = queue.filter((item) => item.page.path === window.location.pathname);
}

function ensureConsentSubscription(): void {
  if (unsubscribe !== null) return;
  unsubscribe = subscribeConsent((value) => {
    if (value === "denied") queue.length = 0;
    else if (value === "granted") {
      dropOtherPages();
      flushQueuedEvents();
    }
  });
}

/** 보낼 수 있는 상태면 gtag 를 돌려주고, 아니면 줄에 넣어야 하는지에 따라 null 을 돌려준다. */
function prepare<E extends AnalyticsEventName>(
  name: E,
  params: AnalyticsEventParamMap[E],
): { gtag: GtagFn | null; clean: Record<string, string> } | null {
  if (typeof window === "undefined") return null;
  if (currentMeasurementId() === null) return null;
  const clean = sanitizeEventParams(name, params);
  if (clean === null) return null;
  const consent = getConsent();
  if (consent === "denied") {
    queue.length = 0;
    return null;
  }
  if (consent === null) {
    dropOtherPages();
    queue.push({ name, params: clean, page: currentPage() });
    ensureConsentSubscription();
    return null;
  }
  const gtag = currentGtag();
  if (gtag === null) {
    // 허용했지만 로더가 아직 돌지 않았다. 그 사이 거두면 구독이 줄을 비운다
    queue.push({ name, params: clean, page: currentPage() });
    ensureConsentSubscription();
  }
  return { gtag, clean };
}

/** `transport: 'beacon'` 이면 gtag 에 `transport_type: 'beacon'` 을 붙인다. 페이지를 떠나는 순간에 보내는 이벤트에 쓴다. */
export function trackEvent<E extends AnalyticsEventName>(
  name: E,
  params: AnalyticsEventParamMap[E],
  options?: { transport?: "beacon" },
): void {
  try {
    const ready = prepare(name, params);
    if (ready?.gtag) {
      send(ready.gtag, name, ready.clean, currentPage(), options?.transport === "beacon" ? { transport_type: "beacon" } : undefined);
    }
  } catch {
    // 지표 전송 실패는 화면 동작에 영향을 주지 않는다
  }
}

export function trackEventThen<E extends AnalyticsEventName>(
  name: E,
  params: AnalyticsEventParamMap[E],
  next: () => void,
  timeoutMs: number = ANALYTICS_HANDOFF_TIMEOUT_MS,
): void {
  let done = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const finish = () => {
    if (done) return;
    done = true;
    if (timer !== undefined) clearTimeout(timer);
    next();
  };

  try {
    const ready = prepare(name, params);
    if (ready?.gtag) {
      send(ready.gtag, name, ready.clean, currentPage(), {
        event_callback: finish,
        event_timeout: timeoutMs,
        transport_type: "beacon",
      });
      if (!done) timer = setTimeout(finish, timeoutMs);
      return;
    }
  } catch {
    // 전송이 던져도 이동은 이어 간다
  }
  finish();
}

export function openCheckoutWithTracking(
  product: CheckoutProduct,
  open: () => void,
): void {
  trackEventThen("purchase_button_click", { product }, open);
}

export function flushQueuedEvents(): void {
  if (typeof window === "undefined") return;
  if (getConsent() !== "granted") return;
  const gtag = currentGtag();
  if (gtag === null) return;
  while (queue.length > 0) {
    const item = queue.shift();
    if (item === undefined) break;
    try {
      send(gtag, item.name, item.params, item.page);
    } catch {
      // 한 건이 실패해도 나머지는 계속 보낸다
    }
  }
}

export function resetAnalyticsForTest(): void {
  queue = [];
  loaded = false;
  siteOrigin = null;
  setActiveMeasurementId(null);
  unsubscribe?.();
  unsubscribe = null;
}
