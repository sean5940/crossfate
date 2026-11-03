/**
 * 브라우저 쪽 이벤트 전송. 지금은 몸체 없는 스텁이라 아무것도 보내지 않고 콜백도 부르지 않는다.
 */
import type {
  AnalyticsEventName,
  AnalyticsEventParamMap,
  CheckoutProduct,
} from "./events";

export const ANALYTICS_HANDOFF_TIMEOUT_MS = 300;

export function trackEvent<E extends AnalyticsEventName>(
  name: E,
  params: AnalyticsEventParamMap[E],
): void {
  void name;
  void params;
}

export function trackEventThen<E extends AnalyticsEventName>(
  name: E,
  params: AnalyticsEventParamMap[E],
  next: () => void,
  timeoutMs?: number,
): void {
  void name;
  void params;
  void next;
  void timeoutMs;
}

export function openCheckoutWithTracking(
  product: CheckoutProduct,
  open: () => void,
): void {
  void product;
  void open;
}

export function flushQueuedEvents(): void {}

export function resetAnalyticsForTest(): void {}
