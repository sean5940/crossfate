// @vitest-environment jsdom
/**
 * CheckoutPayFlow 를 직접 마운트해 결제 버튼을 누른 뒤의 진행 중 표시, 실패 안내, 결제 불가 안내를 본다.
 * 결제 시작(start)과 결제창(opener)은 대역이다. 누름 한 번에 각각 한 번만 불리는지도 센다.
 */

import { act, cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

// 무료 열기 전의 유료 흐름을 본다(ADR-0069 2.8).
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));

import { OPEN_STEP_CHECKOUT_MESSAGES_EN } from "@/components/open-step/checkout-messages";

import { CheckoutPayFlow } from "../CheckoutPayFlow";
import { CHECKOUT_PAYMENT_MESSAGES_EN } from "../checkout-payment-messages";
import type { CheckoutStartOutcome } from "../checkout-start-outcome";
import type { PaymentWindowOpener, PaymentWindowResult } from "../payment-window";
import { uxKeyGL } from "../ux-key";

const PAY_BUTTON = "ux.open_to_unlock.04.pay_button";
const CONSENT = "ux.open_to_unlock.04.consent_checkbox";
const CONSENT_LABEL = "ux.open_to_unlock.04.consent_label";
const PROGRESS = uxKeyGL("04", "pay_progress");
const ERROR = uxKeyGL("04", "pay_error");
const UNAVAILABLE = uxKeyGL("04", "eu_unavailable_notice");
const UNAVAILABLE_TEXT = "Not available in your region.";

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

afterEach(cleanup);

function opener(results: PaymentWindowResult[]) {
  const open = vi.fn(async (): Promise<PaymentWindowResult> => {
    const next = results.shift();
    return next ?? new Promise<PaymentWindowResult>(() => {});
  });
  return { open } satisfies PaymentWindowOpener;
}

function mount(props: Partial<Parameters<typeof CheckoutPayFlow>[0]> & { start: () => Promise<CheckoutStartOutcome> }) {
  const view = render(
    <CheckoutPayFlow
      checkoutMessages={OPEN_STEP_CHECKOUT_MESSAGES_EN}
      messages={CHECKOUT_PAYMENT_MESSAGES_EN}
      unavailableMessage={UNAVAILABLE_TEXT}
      onPaid={() => undefined}
      {...props}
    />,
  );
  const root = view.container;
  const byKey = (key: string) => root.querySelector<HTMLElement>(`[data-ux-key="${key}"]`);
  const button = () => byKey(PAY_BUTTON) as HTMLButtonElement;
  const check = () => fireEvent.click(byKey(CONSENT) as HTMLInputElement);
  return { byKey, button, check };
}

describe("CheckoutPayFlow", () => {
  it("동의 칸을 체크하기 전에는 결제 버튼이 막혀 있고 체크하면 눌린다", () => {
    const { button, check } = mount({ start: async () => READY });
    expect(button().disabled).toBe(true);
    check();
    expect(button().disabled).toBe(false);
  });

  it("결제 버튼을 누르면 버튼이 막히고 버튼 안에 진행 중 표시가 보인다", () => {
    const { button, byKey, check } = mount({ start: () => new Promise(() => {}) });
    check();
    fireEvent.click(button());

    const progress = byKey(PROGRESS);
    expect(progress?.getAttribute("role")).toBe("status");
    expect(progress?.textContent).toBe(CHECKOUT_PAYMENT_MESSAGES_EN.progress);
    expect(button().contains(progress)).toBe(true);
    expect(button().disabled).toBe(true);
    expect(button().getAttribute("aria-busy")).toBe("true");
  });

  it("같은 틱에 결제 버튼을 두 번 눌러도 결제 시작은 한 번이다", () => {
    const start = vi.fn(() => new Promise<CheckoutStartOutcome>(() => {}));
    const { button, check } = mount({ start });
    check();
    act(() => {
      button().click();
      button().click();
    });
    expect(start).toHaveBeenCalledTimes(1);
  });

  it("결제창이 닫히면 결제 버튼 바로 다음에 실패 안내가 보이고 다시 누르면 사라진 채 결제창이 또 열린다", async () => {
    const win = opener([{ kind: "failed", code: "X" }]);
    const start = vi.fn(async () => READY);
    const { button, byKey, check } = mount({ start, opener: win });
    check();
    fireEvent.click(button());

    await waitFor(() => expect(byKey(ERROR)).not.toBeNull());
    const error = byKey(ERROR) as HTMLElement;
    expect(error.getAttribute("role")).toBe("alert");
    expect(error.textContent).toBe(CHECKOUT_PAYMENT_MESSAGES_EN.error);
    expect(button().nextElementSibling).toBe(error);
    expect(button().disabled).toBe(false);

    fireEvent.click(button());
    expect(byKey(ERROR)).toBeNull();
    await waitFor(() => expect(win.open).toHaveBeenCalledTimes(2));
    expect(start).toHaveBeenCalledTimes(2);
  });

  it("결제 불가 밖의 코드로 거절되면 실패 안내만 보이고 결제창은 열리지 않는다", async () => {
    const win = opener([]);
    const { button, byKey, check } = mount({ start: async () => ({ kind: "rejected", code: "store_failed" }), opener: win });
    check();
    fireEvent.click(button());

    await waitFor(() => expect(byKey(ERROR)).not.toBeNull());
    expect(byKey(UNAVAILABLE)).toBeNull();
    expect(win.open).not.toHaveBeenCalled();
  });

  it("결제 불가로 거절되면 결제 불가 안내만 남고 체크 칸과 결제 버튼과 진행 표시와 실패 안내는 없다", async () => {
    const win = opener([]);
    const start = vi.fn(async (): Promise<CheckoutStartOutcome> => ({ kind: "rejected", code: "sale_unavailable" }));
    const { button, byKey, check } = mount({ start, opener: win });
    check();
    fireEvent.click(button());

    await waitFor(() => expect(byKey(UNAVAILABLE)).not.toBeNull());
    const notice = byKey(UNAVAILABLE) as HTMLElement;
    expect(notice.getAttribute("role")).toBe("status");
    expect(notice.textContent).toBe(UNAVAILABLE_TEXT);
    for (const key of [CONSENT, CONSENT_LABEL, PAY_BUTTON, PROGRESS, ERROR]) expect(byKey(key)).toBeNull();
    expect(win.open).not.toHaveBeenCalled();
    expect(start).toHaveBeenCalledTimes(1);
  });

  it("결제창에서 결제가 끝나면 결제 번호와 함께 onPaid 가 한 번 불린다", async () => {
    const onPaid = vi.fn();
    const win = opener([{ kind: "paid", paymentId: "pay-9" }]);
    const { button, check } = mount({ start: async () => READY, opener: win, onPaid });
    check();
    fireEvent.click(button());

    await waitFor(() => expect(onPaid).toHaveBeenCalledTimes(1));
    expect(onPaid).toHaveBeenCalledWith({ paymentId: "pay-9" });
  });

  it("beforeStart 가 거부하면 결제 시작이 불리지 않는다", () => {
    const start = vi.fn(async () => READY);
    const { button, check } = mount({ start, beforeStart: () => false });
    check();
    fireEvent.click(button());
    expect(start).not.toHaveBeenCalled();
    expect(button().disabled).toBe(false);
  });

  it("모바일 결제창에서 실패로 돌아온 화면은 누르기 전부터 실패 안내가 보인다", () => {
    const { byKey } = mount({ start: async () => READY, payFailedBack: true });
    expect(byKey(ERROR)?.textContent).toBe(CHECKOUT_PAYMENT_MESSAGES_EN.error);
  });
});
