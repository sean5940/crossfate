/**
 * 미리보기 스모크 (ADR-0043 2.4). 라벨 표와 구매 버튼 키는 실제 값이고 `evaluateSmoke`·
 * `createBrowserSmokeDriver` 는 스텁이다. 본문은 TASK-1 이 채운다.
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

/** 늘 넷이고 위 순서다. 스텁은 빈 목록을 돌려준다. */
export function evaluateSmoke(_observations: SmokeObservations): SmokeCheck[] {
  return [];
}

/** throw 하지 않는다. 실패는 관측값으로 낸다. */
export interface SmokeDriver {
  observe(baseUrl: string): Promise<SmokeObservations>;
}

/** Playwright 드라이버다. CI 에서 돌지 않는다. 스텁은 모든 관측이 null 이다. */
export function createBrowserSmokeDriver(): SmokeDriver {
  return {
    observe: () =>
      Promise.resolve({
        home: { status: null },
        result: { status: null },
        checkout: { status: null, purchaseButtonVisible: false },
      }),
  };
}
