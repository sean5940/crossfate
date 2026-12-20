// @vitest-environment jsdom
/**
 * 판매 제안 결제 구획(SaleCheckoutForm)이 서버 액션 응답을 읽는 갈래를 본다.
 * 결제창 없이 구매를 기록하는 개발용 어댑터의 빈 응답과 거절 응답에서 화면이 어떻게 되는지 확인한다.
 * 라우터 훅·서버 액션 모듈·IntersectionObserver 는 화면을 그리기 위한 환경 대역이고 판정하는 협력자가 아니다.
 * 서버 액션은 시험마다 다른 응답을 돌려주는 대역을 `action` 으로 직접 넘긴다.
 */

import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// 무료 열기 전의 유료 흐름을 본다(ADR-0069 2.8).
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));

import { Paywall } from "@/components/Paywall";
import { withI18nProvider } from "@/components/open-step/refund-policy-page";
import { uxKeyGL } from "@/components/global-launch/ux-key";
import { resolveSaleOffer, saleContextFor } from "@/server/global-launch/sale-offer";
import { products } from "@crossfate/narrate";
import type { FormState } from "@/app/actions";

vi.setConfig({ testTimeout: 60_000 });
vi.mock("next/navigation", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useSearchParams: () => new URLSearchParams(),
}));
vi.mock("@/app/actions", () => ({ confirmPayment: async () => ({}) }));

const PAY_BUTTON = "ux.open_to_unlock.04.pay_button";
const CONSENT = "ux.open_to_unlock.04.consent_checkbox";
const PAY_ERROR = uxKeyGL("04", "pay_error");

const scrollIntoView = vi.fn();

beforeEach(() => {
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
  scrollIntoView.mockClear();
  Element.prototype.scrollIntoView = scrollIntoView;
});
afterEach(cleanup);
afterEach(() => {
  vi.unstubAllGlobals();
  Reflect.deleteProperty(Element.prototype, "scrollIntoView");
});

function mountWith(action: () => Promise<FormState>) {
  const sale = resolveSaleOffer(saleContextFor({ country: "KR", locale: "ko", salesOpen: true }), "luck-deep");
  const view = render(
    withI18nProvider(
      "ko",
      <Paywall
        product={products("ko")["luck-deep"]}
        targetId="subject-sale-form"
        action={action}
        notice=""
        live={false}
        payerName=""
        sale={sale}
      />,
    ),
  );
  const byKey = (key: string) => view.container.querySelector<HTMLElement>(`[data-ux-key="${key}"]`);
  const pay = () => {
    fireEvent.click(byKey(CONSENT) as HTMLInputElement);
    fireEvent.click(byKey(PAY_BUTTON) as HTMLButtonElement);
  };
  return { byKey, pay };
}

describe("SaleCheckoutForm 서버 액션 응답", () => {
  it("결제창 값도 오류도 없는 응답이면 실패 안내 없이 진행 중 상태를 유지한다", async () => {
    const action = vi.fn(async (): Promise<FormState> => ({}));
    const { byKey, pay } = mountWith(action);

    pay();
    await waitFor(() => expect(action).toHaveBeenCalledTimes(1));
    // 응답을 읽은 뒤 상태가 바뀔 시간을 준다.
    await new Promise((resolve) => setTimeout(resolve, 50));

    expect(byKey(PAY_ERROR)).toBeNull();
    expect((byKey(PAY_BUTTON) as HTMLButtonElement).getAttribute("aria-busy")).toBe("true");
  });

  it("오류가 있는 응답이면 실패 안내가 뜨고 그 안내를 화면 가운데로 옮긴다", async () => {
    const { byKey, pay } = mountWith(async () => ({ error: "거절" }));

    pay();

    await waitFor(() => expect(byKey(PAY_ERROR)).not.toBeNull());
    // 스크롤은 안내가 그려진 뒤 useEffect 에서 부른다. 부하가 크면 effect 가 DOM 커밋보다 늦게 돌아 곧장 단언하면 간헐 실패한다.
    await waitFor(() => expect(scrollIntoView).toHaveBeenCalledWith({ block: "center" }));
  });
});
