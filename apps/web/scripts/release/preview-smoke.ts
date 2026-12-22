/**
 * 미리보기 스모크 (ADR-0043 2.4).
 */

export type SmokeCheckId = "home" | "result" | "checkout" | "checkout_purchase_button";

export const SMOKE_CHECK_LABELS_KO: Record<SmokeCheckId, string> = {
  home: "홈",
  result: "결과 화면",
  checkout: "결제 화면",
  checkout_purchase_button: "결제 화면 구매 버튼",
};

/** 결제 화면 구매 버튼의 `data-ux-key` 값이다(`components/checkout/CheckoutScreen.tsx`). */
export const CHECKOUT_PURCHASE_BUTTON_KEY = "ux.open_to_unlock.04.pay_button";

/** `status` 가 null 이면 응답 없음이나 출처 벗어남이다. */
export interface PageObservation {
  status: number | null;
}

export interface SmokeObservations {
  home: PageObservation;
  result: PageObservation;
  checkout: PageObservation & { purchaseButtonVisible: boolean };
}

export interface SmokeCheck {
  id: SmokeCheckId;
  ok: boolean;
  detail: string;
}

function pageCheck(id: SmokeCheckId, observation: PageObservation): SmokeCheck {
  const { status } = observation;
  const label = SMOKE_CHECK_LABELS_KO[id];
  if (status === null) return { id, ok: false, detail: `${label}: 응답 없음` };
  if (status >= 500) return { id, ok: false, detail: `${label}: 상태 ${status}` };
  return { id, ok: true, detail: `${label}: 상태 ${status}` };
}

/**
 * 늘 넷이고 위 순서다. 응답 없음·500 이상만 실패다. 구매 버튼은 보임·안 보임을 적기만 한다.
 * 서비스를 무료로 풀어(ADR-0069 2.8) 결제 화면에 구매 버튼이 없는 것이 정상이라 실패로 세지 않는다.
 */
export function evaluateSmoke(observations: SmokeObservations): SmokeCheck[] {
  const button = observations.checkout.purchaseButtonVisible;
  const label = SMOKE_CHECK_LABELS_KO.checkout_purchase_button;
  return [
    pageCheck("home", observations.home),
    pageCheck("result", observations.result),
    pageCheck("checkout", observations.checkout),
    { id: "checkout_purchase_button", ok: true, detail: `${label}: ${button ? "보임" : "안 보임"}` },
  ];
}

/** throw 하지 않는다. 실패는 관측값으로 낸다. */
export interface SmokeDriver {
  observe(baseUrl: string): Promise<SmokeObservations>;
}

// Playwright 드라이버(`createBrowserSmokeDriver`)는 `browser-smoke-driver.ts` 로 옮겼다(ADR-0058 6절).
