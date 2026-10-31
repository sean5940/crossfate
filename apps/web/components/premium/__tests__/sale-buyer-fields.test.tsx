// @vitest-environment jsdom
/**
 * 실제 결제(live) 결제 구획의 구매자 정보 칸이 판매 채널마다 어떻게 갈리는지 본다.
 *
 * 국내 판매(KG이니시스)는 이 에픽 전처럼 이름·휴대폰·이메일 칸을 그리고 한국 휴대폰 꼴이 아니면 결제를 시작하지 않는다.
 * 해외 판매(엑심베이)는 구매자 칸을 그리지 않는다. 한국 휴대폰 꼴("010-1234-5678")만 받는 전화 칸이 있으면
 * 해외 손님이 결제를 시작하지 못한다. 포트원 엑심베이 연동 문서는 `customer.phoneNumber` 를 선택 칸으로 둔다.
 * 라우터 훅·서버 액션 모듈·IntersectionObserver 는 화면을 그리기 위한 환경 대역이다.
 */

import { products } from "@crossfate/narrate";
import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { FormState } from "@/app/actions";
import { Paywall } from "@/components/Paywall";
import type { CheckoutStartOutcome } from "@/components/global-launch/checkout-start-outcome";
import { withI18nProvider } from "@/components/open-step/refund-policy-page";
import { resolveSaleOffer, saleContextFor } from "@/server/global-launch/sale-offer";

vi.setConfig({ testTimeout: 60_000 });
vi.mock("next/navigation", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useSearchParams: () => new URLSearchParams(),
}));
vi.mock("@/app/actions", () => ({ confirmPayment: async () => ({}) }));

const PAY_BUTTON = "ux.open_to_unlock.04.pay_button";
const CONSENT = "ux.open_to_unlock.04.consent_checkbox";

beforeEach(() => {
  vi.stubEnv("ENABLED_LOCALES", "ko,en");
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
  Element.prototype.scrollIntoView = vi.fn();
});
afterEach(cleanup);
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  Reflect.deleteProperty(Element.prototype, "scrollIntoView");
});

function mountLive(input: { country: string; locale: "ko" | "en" }) {
  const sale = resolveSaleOffer(
    saleContextFor({ country: input.country, locale: input.locale, globalLaunch: true }),
    "luck-deep",
  );
  // 결제 시작은 거절로 끝내 결제창을 열지 않는다. 시험은 시작이 불렸는지만 본다.
  const start = vi.fn(async (): Promise<CheckoutStartOutcome> => ({ kind: "rejected", code: "unknown" }));
  const view = render(
    withI18nProvider(
      input.locale,
      <Paywall
        product={products(input.locale)["luck-deep"]}
        targetId="subject-buyer-fields"
        action={async (): Promise<FormState> => ({})}
        notice=""
        live
        payerName=""
        sale={sale}
        payFlowDeps={{ start }}
      />,
    ),
  );
  const byKey = (key: string) => view.container.querySelector<HTMLElement>(`[data-ux-key="${key}"]`);
  const pay = () => {
    fireEvent.click(byKey(CONSENT) as HTMLInputElement);
    fireEvent.click(byKey(PAY_BUTTON) as HTMLButtonElement);
  };
  return { sale, start, container: view.container, pay };
}

describe("해외 판매(엑심베이) 결제 구획의 구매자 칸", () => {
  it("US 접속 영어 결제 구획에는 전화 칸과 한국 휴대폰 예시가 없다", () => {
    const { sale, container } = mountLive({ country: "US", locale: "en" });

    expect(sale).toMatchObject({ kind: "sell", channel: "eximbay", currency: "USD" });
    expect(container.querySelector("#payer-phone")).toBeNull();
    expect(container.querySelector('input[type="tel"]')).toBeNull();
    expect(container.textContent ?? "").not.toContain("010-1234-5678");
  });

  it("US 접속 영어 결제 구획은 전화번호 없이 결제를 시작한다", async () => {
    const { start, pay } = mountLive({ country: "US", locale: "en" });

    pay();

    await waitFor(() => expect(start).toHaveBeenCalledTimes(1));
  });
});

describe("국내 판매(KG이니시스) 결제 구획의 구매자 칸", () => {
  it("KR 접속 한국어 결제 구획은 이 에픽 전처럼 휴대폰 칸을 그린다", () => {
    const { sale, container } = mountLive({ country: "KR", locale: "ko" });

    expect(sale).toMatchObject({ kind: "sell", channel: "domestic", currency: "KRW" });
    expect(container.querySelector("#payer-phone")).not.toBeNull();
  });

  it("KR 접속 한국어 결제 구획은 구매자 칸을 비우면 결제를 시작하지 않는다", async () => {
    const { start, pay } = mountLive({ country: "KR", locale: "ko" });

    pay();

    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(start).not.toHaveBeenCalled();
  });
});
