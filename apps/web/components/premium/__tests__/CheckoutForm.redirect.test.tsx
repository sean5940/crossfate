// @vitest-environment jsdom

/**
 * PC 결제창(포트원 SDK)이 응답을 돌려준 뒤 서버 액션 `confirmPayment` 의 반환값이 화면 이동으로 이어지는지 본다.
 * redirectTo 가 오면 `window.location.assign` 으로 한 번 옮겨 가고, 오류가 오면 옮겨 가지 않고 실패 안내를 보인다.
 *
 * 결제 화면은 서버 액션 모듈, 라우터 훅, 포트원 SDK 를 jsdom 에 그대로 올릴 수 없어 이 셋과 페이지 이동을 대역으로 바꾼다.
 * 환경 대역이고 판정 대상은 CheckoutForm 이 반환값을 어디로 보내느냐다.
 * 루트 vitest 설정에 globals 가 없어서 cleanup 과 전역 되돌리기를 직접 부른다.
 */

import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { withI18nProvider } from "@/components/open-step/refund-policy-page";
import { getMessages } from "@/i18n/messages";

const mocks = vi.hoisted(() => ({
  confirmPayment: vi.fn(),
  requestPayment: vi.fn(),
  push: vi.fn(),
  replace: vi.fn(),
  assign: vi.fn(),
}));

vi.setConfig({ testTimeout: 60_000 });
vi.mock("next/navigation", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useSearchParams: () => new URLSearchParams(),
  useRouter: () => ({ push: mocks.push, replace: mocks.replace }),
}));
vi.mock("@/app/actions", () => ({ confirmPayment: mocks.confirmPayment }));
vi.mock("@/components/payment/portone-loader", () => ({ loadPortOne: async () => ({ requestPayment: mocks.requestPayment }) }));
// 무료 열기 전의 유료 흐름을 본다(ADR-0069 2.8).
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));

import { CheckoutForm } from "../CheckoutForm";

const CHECKOUT = {
  storeId: "store-1",
  channelKey: "channel-1",
  paymentId: "pay-1",
  orderName: "이번 주 궁합",
  totalAmount: 1000,
  customData: "",
};

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      observe(): void {}
      unobserve(): void {}
      disconnect(): void {}
      takeRecords(): [] {
        return [];
      }
    },
  );
  Element.prototype.scrollIntoView = () => undefined;
  vi.stubGlobal("location", { origin: "http://localhost", assign: mocks.assign });
  mocks.requestPayment.mockResolvedValue({ paymentId: "pay-1" });
});
afterEach(cleanup);
afterEach(() => {
  vi.unstubAllGlobals();
  Reflect.deleteProperty(Element.prototype, "scrollIntoView");
});

/** 체크 칸을 켜고 결제 버튼이 속한 폼을 보내 서버 액션이 결제창 값을 돌려주게 한다. */
async function payThroughPopup() {
  const action = vi.fn(async () => ({ checkout: CHECKOUT }));
  const { container } = render(
    withI18nProvider(
      "ko",
      <CheckoutForm product={{ id: "luck-deep", priceLabel: "1,000원" }} targetId="r-1" action={action} live={false} />,
    ),
  );
  fireEvent.click(container.querySelector('input[name="consent"]') as HTMLInputElement);
  fireEvent.submit(container.querySelector("form") as HTMLFormElement);
  await waitFor(() => expect(mocks.confirmPayment).toHaveBeenCalledTimes(1));
  return container;
}

describe("결제창을 거친 결제 확인 뒤 이동", () => {
  it("confirmPayment 가 redirectTo 를 돌려주면 그 값 하나로 assign 을 한 번 부르고 router 로는 옮기지 않는다", async () => {
    const redirectTo = "/ko/match/m-fc-x?paid=week:2026-10-12";
    mocks.confirmPayment.mockResolvedValue({ redirectTo });

    await payThroughPopup();

    await waitFor(() => expect(mocks.assign).toHaveBeenCalledTimes(1));
    expect(mocks.assign).toHaveBeenCalledWith(redirectTo);
    expect(mocks.push).not.toHaveBeenCalled();
    expect(mocks.replace).not.toHaveBeenCalled();
  });

  it("confirmPayment 가 error 를 돌려주면 assign 을 부르지 않고 결제 실패 안내를 보인다", async () => {
    const error = getMessages("ko").ui.errors.payFailed;
    mocks.confirmPayment.mockResolvedValue({ error });

    const container = await payThroughPopup();

    await waitFor(() => expect(container.querySelector('[role="alert"]')?.textContent).toBe(error));
    expect(mocks.assign).not.toHaveBeenCalled();
    expect(mocks.push).not.toHaveBeenCalled();
    expect(mocks.replace).not.toHaveBeenCalled();
  });
});
