import { describe, expect, it, vi } from "vitest";

import type { PaymentCheckout } from "@/lib/purchase";
import { OVERSEAS_PRICE_KRW, saleContextFor } from "@/server/global-launch/sale-offer";
import type { StartCheckoutDeps } from "@/server/global-launch/start-checkout";
import { decideUnlockCheckout } from "@/server/global-launch/unlock-checkout";
import { TEST_PORTONE_CONFIG, TEST_PORTONE_CONFIG_NO_EXIMBAY } from "@/server/payment/portone-config";
import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";

vi.mock("@/server/purchases/purchase-store", () => ({ getPurchaseStore: vi.fn() }));
// 무료 열기 전의 유료 흐름을 본다(ADR-0069 2.8).
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));

const CORE_CHECKOUT: PaymentCheckout = {
  storeId: "store-core",
  channelKey: "channel-core",
  paymentId: "pay-core",
  orderName: "상품",
  totalAmount: 1000,
  customData: '{"signed":true}',
};

const INPUT = { checkout: CORE_CHECKOUT, product: "luck-deep", subjectId: "res 1", locale: "ko" } as const;

function startDeps(config = TEST_PORTONE_CONFIG) {
  const store = createMemoryPurchaseStore([]);
  const createPending = vi.spyOn(store, "createPending");
  const deps: StartCheckoutDeps = { store, config, newPaymentId: () => "pay-start" };
  return { store, createPending, deps };
}

describe("decideUnlockCheckout", () => {
  it("국내 판매면 startCheckout 을 부르지 않고 unlockCore 결제창 값에 KRW·CARD·redirectUrl 을 더해 낸다", async () => {
    const { store, createPending, deps } = startDeps();

    const decision = await decideUnlockCheckout(
      INPUT,
      saleContextFor({ country: "KR", locale: "ko", salesOpen: true }),
      deps,
    );

    expect(decision).toEqual({
      kind: "ready",
      checkout: {
        ...CORE_CHECKOUT,
        currency: "KRW",
        payMethod: "CARD",
        redirectUrl: "/api/payment/return/ko/luck-deep/res%201",
      },
    });
    expect(createPending).toHaveBeenCalledTimes(0);
    expect(store.all()).toHaveLength(0);
  });

  it("EU·영국이면 rejected sale_unavailable 이고 store 호출이 없다", async () => {
    const { createPending, deps } = startDeps();

    const decision = await decideUnlockCheckout(
      INPUT,
      saleContextFor({ country: "DE", locale: "en", salesOpen: true }),
      deps,
    );

    expect(decision).toEqual({ kind: "rejected", code: "sale_unavailable" });
    expect(createPending).toHaveBeenCalledTimes(0);
  });

  it("해외 접속은 startCheckout 을 부르지 않고 unlockCore 결제창 값을 해외 원화 2,900원·영어 결제창으로 바꿔 낸다", async () => {
    const { store, createPending, deps } = startDeps();

    const decision = await decideUnlockCheckout(
      { ...INPUT, locale: "en" },
      saleContextFor({ country: "US", locale: "en", salesOpen: true, overseasSales: true }),
      deps,
    );

    expect(decision).toEqual({
      kind: "ready",
      checkout: {
        ...CORE_CHECKOUT,
        totalAmount: OVERSEAS_PRICE_KRW,
        currency: "KRW",
        payMethod: "CARD",
        locale: "EN_US",
        redirectUrl: "/api/payment/return/en/luck-deep/res%201",
      },
    });
    expect(OVERSEAS_PRICE_KRW).toBe(2900);
    expect(createPending).toHaveBeenCalledTimes(0);
    expect(store.all()).toHaveLength(0);
  });

  it("엑심베이 키가 없어도 해외 접속은 국내 채널로 판다", async () => {
    const { deps } = startDeps(TEST_PORTONE_CONFIG_NO_EXIMBAY);

    const decision = await decideUnlockCheckout(
      INPUT,
      saleContextFor({ country: "US", locale: "ko", salesOpen: true, overseasSales: true }),
      deps,
    );

    expect(decision).toMatchObject({
      kind: "ready",
      checkout: { channelKey: "channel-core", currency: "KRW", totalAmount: OVERSEAS_PRICE_KRW },
    });
  });

  it("해외 결제 스위치가 꺼져 있으면 해외 접속은 sale_unavailable 이고 store 호출이 없다", async () => {
    const { createPending, deps } = startDeps();

    const decision = await decideUnlockCheckout(
      { ...INPUT, locale: "en", shownCurrency: "KRW", shownAmount: OVERSEAS_PRICE_KRW },
      saleContextFor({ country: "US", locale: "en", salesOpen: true, overseasSales: false }),
      deps,
    );

    expect(decision).toEqual({ kind: "rejected", code: "sale_unavailable" });
    expect(createPending).toHaveBeenCalledTimes(0);
  });

  it("영어 화면의 한국 접속은 국내 1,000원이고 결제창만 영어로 연다", async () => {
    const { deps } = startDeps();

    const decision = await decideUnlockCheckout(
      { ...INPUT, locale: "en", shownCurrency: "KRW", shownAmount: 1000 },
      saleContextFor({ country: "KR", locale: "en", salesOpen: true, overseasSales: false }),
      deps,
    );

    expect(decision).toMatchObject({
      kind: "ready",
      checkout: { totalAmount: 1000, currency: "KRW", locale: "EN_US" },
    });
  });

  it("화면이 국내 1,000원을 보였는데 서버가 해외 2,900원으로 정하면 통화가 같아도 offer_changed 로 거절한다", async () => {
    const { createPending, deps } = startDeps();

    const decision = await decideUnlockCheckout(
      { ...INPUT, locale: "en", shownCurrency: "KRW", shownAmount: 1000 },
      saleContextFor({ country: "US", locale: "en", salesOpen: true, overseasSales: true }),
      deps,
    );

    expect(decision).toEqual({ kind: "rejected", code: "offer_changed" });
    expect(createPending).toHaveBeenCalledTimes(0);
  });

  it("화면이 해외 2,900원을 보였는데 서버가 국내 1,000원으로 정하면 offer_changed 로 거절한다", async () => {
    const { deps } = startDeps();

    const decision = await decideUnlockCheckout(
      { ...INPUT, locale: "en", shownCurrency: "KRW", shownAmount: OVERSEAS_PRICE_KRW },
      saleContextFor({ country: "KR", locale: "en", salesOpen: true, overseasSales: true }),
      deps,
    );

    expect(decision).toEqual({ kind: "rejected", code: "offer_changed" });
  });

  it("화면이 US$ 를 보였는데 서버가 국내 판매로 정하면 offer_changed 로 거절하고 결제창 값을 내지 않는다", async () => {
    const { createPending, deps } = startDeps();

    const decision = await decideUnlockCheckout(
      { ...INPUT, locale: "en", shownCurrency: "USD" },
      saleContextFor({ country: "KR", locale: "en", salesOpen: true }),
      deps,
    );

    expect(decision).toEqual({ kind: "rejected", code: "offer_changed" });
    expect(createPending).toHaveBeenCalledTimes(0);
  });

  it("화면이 US$ 를 보였는데 서버가 해외 원화 판매로 정하면 구매 기록을 만들기 전에 offer_changed 로 거절한다", async () => {
    const { store, deps } = startDeps();

    const decision = await decideUnlockCheckout(
      { ...INPUT, locale: "en", shownCurrency: "USD", shownAmount: 199 },
      saleContextFor({ country: "US", locale: "en", salesOpen: true, overseasSales: true }),
      deps,
    );

    expect(decision).toEqual({ kind: "rejected", code: "offer_changed" });
    expect(store.all()).toHaveLength(0);
  });

  it("본 통화·금액과 서버 판정이 같으면 그대로 진행한다", async () => {
    const { deps } = startDeps();

    const domestic = await decideUnlockCheckout(
      { ...INPUT, shownCurrency: "KRW", shownAmount: 1000 },
      saleContextFor({ country: "KR", locale: "ko", salesOpen: true, overseasSales: true }),
      deps,
    );
    const overseas = await decideUnlockCheckout(
      { ...INPUT, locale: "en", shownCurrency: "KRW", shownAmount: OVERSEAS_PRICE_KRW },
      saleContextFor({ country: "US", locale: "en", salesOpen: true, overseasSales: true }),
      deps,
    );

    expect(domestic).toMatchObject({ kind: "ready", checkout: { currency: "KRW", totalAmount: 1000 } });
    expect(overseas).toMatchObject({ kind: "ready", checkout: { currency: "KRW", totalAmount: OVERSEAS_PRICE_KRW } });
  });

  it("판매 불가 접속은 본 통화와 상관없이 sale_unavailable 이다", async () => {
    const { deps } = startDeps();

    const decision = await decideUnlockCheckout(
      { ...INPUT, locale: "en", shownCurrency: "USD" },
      saleContextFor({ country: "DE", locale: "en", salesOpen: true }),
      deps,
    );

    expect(decision).toEqual({ kind: "rejected", code: "sale_unavailable" });
  });

  it("스위치가 꺼지면 EU 접속도 국내 결제창 값을 그대로 쓴다", async () => {
    const { createPending, deps } = startDeps();

    const decision = await decideUnlockCheckout(
      INPUT,
      saleContextFor({ country: "DE", locale: "ko", salesOpen: false }),
      deps,
    );

    expect(decision).toMatchObject({ kind: "ready", checkout: { paymentId: "pay-core", currency: "KRW" } });
    expect(createPending).toHaveBeenCalledTimes(0);
  });
});
