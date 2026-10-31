import { describe, expect, it, vi } from "vitest";

import type { PaymentCheckout } from "@/lib/purchase";
import { saleContextFor } from "@/server/global-launch/sale-offer";
import type { StartCheckoutDeps } from "@/server/global-launch/start-checkout";
import { decideUnlockCheckout } from "@/server/global-launch/unlock-checkout";
import { TEST_PORTONE_CONFIG, TEST_PORTONE_CONFIG_NO_EXIMBAY } from "@/server/payment/portone-config";
import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";

vi.mock("@/server/purchases/purchase-store", () => ({ getPurchaseStore: vi.fn() }));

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
      saleContextFor({ country: "KR", locale: "ko", globalLaunch: true }),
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
      saleContextFor({ country: "DE", locale: "en", globalLaunch: true }),
      deps,
    );

    expect(decision).toEqual({ kind: "rejected", code: "sale_unavailable" });
    expect(createPending).toHaveBeenCalledTimes(0);
  });

  it("해외 접속은 unlockCore 값 대신 엑심베이 ready 를 낸다", async () => {
    const { store, deps } = startDeps();

    const decision = await decideUnlockCheckout(
      { ...INPUT, locale: "en" },
      saleContextFor({ country: "US", locale: "en", globalLaunch: true }),
      deps,
    );

    expect(decision.kind).toBe("ready");
    if (decision.kind !== "ready") return;
    expect(decision.checkout).toMatchObject({
      paymentId: "pay-start",
      channelKey: "channel-eximbay-test",
      currency: "USD",
      totalAmount: 199,
    });
    expect(store.all()).toHaveLength(1);
  });

  it("엑심베이 키가 없는 해외 접속은 channel_unavailable 이다", async () => {
    const { deps } = startDeps(TEST_PORTONE_CONFIG_NO_EXIMBAY);

    const decision = await decideUnlockCheckout(
      INPUT,
      saleContextFor({ country: "US", locale: "ko", globalLaunch: true }),
      deps,
    );

    expect(decision).toEqual({ kind: "rejected", code: "channel_unavailable" });
  });

  it("화면이 US$ 를 보였는데 서버가 국내 판매로 정하면 offer_changed 로 거절하고 결제창 값을 내지 않는다", async () => {
    const { createPending, deps } = startDeps();

    const decision = await decideUnlockCheckout(
      { ...INPUT, locale: "en", shownCurrency: "USD" },
      saleContextFor({ country: "KR", locale: "en", globalLaunch: true }),
      deps,
    );

    expect(decision).toEqual({ kind: "rejected", code: "offer_changed" });
    expect(createPending).toHaveBeenCalledTimes(0);
  });

  it("화면이 원화를 보였는데 서버가 해외 판매로 정하면 구매 기록을 만들기 전에 offer_changed 로 거절한다", async () => {
    const { store, deps } = startDeps();

    const decision = await decideUnlockCheckout(
      { ...INPUT, locale: "en", shownCurrency: "KRW" },
      saleContextFor({ country: "US", locale: "en", globalLaunch: true }),
      deps,
    );

    expect(decision).toEqual({ kind: "rejected", code: "offer_changed" });
    expect(store.all()).toHaveLength(0);
  });

  it("본 통화와 서버 판정이 같으면 그대로 진행한다", async () => {
    const { deps } = startDeps();

    const domestic = await decideUnlockCheckout(
      { ...INPUT, shownCurrency: "KRW" },
      saleContextFor({ country: "KR", locale: "ko", globalLaunch: true }),
      deps,
    );
    const overseas = await decideUnlockCheckout(
      { ...INPUT, locale: "en", shownCurrency: "USD" },
      saleContextFor({ country: "US", locale: "en", globalLaunch: true }),
      deps,
    );

    expect(domestic).toMatchObject({ kind: "ready", checkout: { currency: "KRW" } });
    expect(overseas).toMatchObject({ kind: "ready", checkout: { currency: "USD" } });
  });

  it("판매 불가 접속은 본 통화와 상관없이 sale_unavailable 이다", async () => {
    const { deps } = startDeps();

    const decision = await decideUnlockCheckout(
      { ...INPUT, locale: "en", shownCurrency: "USD" },
      saleContextFor({ country: "DE", locale: "en", globalLaunch: true }),
      deps,
    );

    expect(decision).toEqual({ kind: "rejected", code: "sale_unavailable" });
  });

  it("스위치가 꺼지면 EU 접속도 국내 결제창 값을 그대로 쓴다", async () => {
    const { createPending, deps } = startDeps();

    const decision = await decideUnlockCheckout(
      INPUT,
      saleContextFor({ country: "DE", locale: "ko", globalLaunch: false }),
      deps,
    );

    expect(decision).toMatchObject({ kind: "ready", checkout: { paymentId: "pay-core", currency: "KRW" } });
    expect(createPending).toHaveBeenCalledTimes(0);
  });
});
