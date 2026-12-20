// @vitest-environment jsdom
/**
 * CheckoutPayFlow 가 결제창을 열기 전에 구매 버튼 이벤트를 보내는 갈래를 본다.
 * 지표 대상 상품을 넘기지 않으면 이벤트 없이 바로 열고, 넘기면 이벤트를 보낸 뒤 한 번만 연다.
 * 결제 시작(start)과 결제창(opener)은 대역이고 gtag 는 시험 도움 모듈이 놓는 대역이다.
 */

import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

// 무료 열기 전의 유료 흐름을 본다(ADR-0069 2.8).
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));

import { OPEN_STEP_CHECKOUT_MESSAGES_EN } from "@/components/open-step/checkout-messages";
import { resetAnalyticsForTest } from "@/lib/analytics/client";
import { resetConsentForTest } from "@/lib/analytics/consent-client";
import { installGtagProbe } from "@/lib/analytics/__tests__/gtag-probe";

import { CheckoutPayFlow } from "../CheckoutPayFlow";
import { CHECKOUT_PAYMENT_MESSAGES_EN } from "../checkout-payment-messages";
import type { CheckoutStartOutcome } from "../checkout-start-outcome";
import type { PaymentWindowOpener, PaymentWindowResult } from "../payment-window";
import { uxKeyGL } from "../ux-key";

const PAY_BUTTON = "ux.open_to_unlock.04.pay_button";
const CONSENT = "ux.open_to_unlock.04.consent_checkbox";
const ERROR = uxKeyGL("04", "pay_error");

const READY: CheckoutStartOutcome = {
  kind: "ready",
  checkout: {
    storeId: "s",
    channelKey: "c",
    paymentId: "p",
    orderName: "o",
    totalAmount: 1.99,
    currency: "USD",
    redirectUrl: "/r",
    customData: "",
  },
};

let probe: ReturnType<typeof installGtagProbe> | null = null;

afterEach(() => {
  cleanup();
  probe?.restore();
  probe = null;
  resetAnalyticsForTest();
  resetConsentForTest();
});

function mount(trackedProduct: "luck-deep" | undefined, open: PaymentWindowOpener["open"]) {
  const win = { open: vi.fn(open) } satisfies PaymentWindowOpener;
  const view = render(
    <CheckoutPayFlow
      checkoutMessages={OPEN_STEP_CHECKOUT_MESSAGES_EN}
      messages={CHECKOUT_PAYMENT_MESSAGES_EN}
      unavailableMessage="Not available in your region."
      onPaid={() => undefined}
      start={async () => READY}
      opener={win}
      trackedProduct={trackedProduct}
    />,
  );
  const byKey = (key: string) => view.container.querySelector<HTMLElement>(`[data-ux-key="${key}"]`);
  fireEvent.click(byKey(CONSENT) as HTMLInputElement);
  fireEvent.click(byKey(PAY_BUTTON) as HTMLButtonElement);
  return { win, byKey };
}

const pending = (): Promise<PaymentWindowResult> => new Promise(() => {});

describe("CheckoutPayFlow 구매 버튼 이벤트", () => {
  it("지표 대상 상품을 넘기지 않고 결제 버튼을 누르면 이벤트 없이 결제창이 한 번 열린다", async () => {
    probe = installGtagProbe({ consent: "granted" });
    const { win } = mount(undefined, pending);

    await waitFor(() => expect(win.open).toHaveBeenCalledTimes(1));
    expect(probe.calls).toHaveLength(0);
  });

  it("지표 대상 상품을 넘기고 결제 버튼을 누르면 구매 버튼 이벤트가 한 건 나가고 결제창이 한 번 열린다", async () => {
    probe = installGtagProbe({ consent: "granted" });
    const { win } = mount("luck-deep", pending);

    await waitFor(() => expect(win.open).toHaveBeenCalledTimes(1));
    expect(probe.calls.map((call) => call.name)).toEqual(["purchase_button_click"]);
  });

  it("지표 대상 상품을 넘긴 채 결제창 열기가 바로 던지면 실패 안내가 보이고 결제창 호출은 한 번이다", async () => {
    probe = installGtagProbe({ consent: "granted" });
    const { win, byKey } = mount("luck-deep", () => {
      throw new Error("열기 실패");
    });

    await waitFor(() => expect(byKey(ERROR)).not.toBeNull());
    expect(win.open).toHaveBeenCalledTimes(1);
  });
});
