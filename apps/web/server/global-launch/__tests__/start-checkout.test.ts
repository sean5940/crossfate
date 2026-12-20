import { beforeEach, describe, expect, it, vi } from "vitest";

import { saleContextFor } from "@/server/global-launch/sale-offer";
import { startCheckout, type StartCheckoutDeps } from "@/server/global-launch/start-checkout";
import {
  TEST_PORTONE_CONFIG,
  TEST_PORTONE_CONFIG_NO_EXIMBAY,
} from "@/server/payment/portone-config";
import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";

const spies = vi.hoisted(() => ({
  getPortOneConfig: vi.fn(),
  getPurchaseStore: vi.fn(),
}));

vi.mock("@/server/payment/portone-config", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  getPortOneConfig: spies.getPortOneConfig,
}));
vi.mock("@/server/purchases/purchase-store", () => ({ getPurchaseStore: spies.getPurchaseStore }));
// 무료 열기 전의 유료 흐름을 본다(ADR-0069 2.8).
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));

const INPUT = { product: "luck-deep", subjectId: "res-1", locale: "en" } as const;
const US = saleContextFor({ country: "US", locale: "en", salesOpen: true, overseasSales: true });
const GB = saleContextFor({ country: "GB", locale: "en", salesOpen: true });

let seq = 0;
function depsWith(
  store: ReturnType<typeof createMemoryPurchaseStore>,
  config = TEST_PORTONE_CONFIG,
): StartCheckoutDeps {
  return { store, config, newPaymentId: () => `pay-${++seq}` };
}

beforeEach(() => {
  spies.getPortOneConfig.mockReset();
  spies.getPurchaseStore.mockReset();
});

describe("startCheckout", () => {
  it("판매 불가면 store 를 부르지 않고 sale_unavailable 이다", async () => {
    const store = createMemoryPurchaseStore([]);
    const createPending = vi.spyOn(store, "createPending");

    const result = await startCheckout(INPUT, GB, depsWith(store));

    expect(result).toEqual({ status: "rejected", code: "sale_unavailable" });
    expect(createPending).toHaveBeenCalledTimes(0);
  });

  it("해외 결제 스위치가 꺼져 있으면 해외 접속은 store 를 부르지 않고 sale_unavailable 이다", async () => {
    const store = createMemoryPurchaseStore([]);
    const createPending = vi.spyOn(store, "createPending");

    const closed = saleContextFor({ country: "US", locale: "en", salesOpen: true, overseasSales: false });
    const result = await startCheckout(INPUT, closed, depsWith(store));

    expect(result).toEqual({ status: "rejected", code: "sale_unavailable" });
    expect(createPending).toHaveBeenCalledTimes(0);
  });

  it("해외 판매는 국내 채널로 가므로 엑심베이 키가 없어도 국내 채널 키로 ready 다", async () => {
    const store = createMemoryPurchaseStore([]);

    const result = await startCheckout(INPUT, US, depsWith(store, TEST_PORTONE_CONFIG_NO_EXIMBAY));

    expect(result).toMatchObject({ status: "ready", checkout: { channelKey: "channel-domestic-test", currency: "KRW" } });
  });

  it("createPending 이 던지면 store_failed 이다", async () => {
    const store = createMemoryPurchaseStore([]);
    store.failNext("createPending");

    const result = await startCheckout(INPUT, US, depsWith(store));

    expect(result).toEqual({ status: "rejected", code: "store_failed" });
  });

  it("빈 subjectId 는 invalid_input 이고 store 를 부르지 않는다", async () => {
    const store = createMemoryPurchaseStore([]);
    const createPending = vi.spyOn(store, "createPending");

    const result = await startCheckout({ ...INPUT, subjectId: "  " }, US, depsWith(store));

    expect(result).toEqual({ status: "rejected", code: "invalid_input" });
    expect(createPending).toHaveBeenCalledTimes(0);
  });

  it("ready 는 createPending 을 한 번만 부르고 paymentKey 가 checkout.paymentId 와 같다", async () => {
    const store = createMemoryPurchaseStore([]);
    const createPending = vi.spyOn(store, "createPending");

    const result = await startCheckout(INPUT, US, depsWith(store));

    expect(result.status).toBe("ready");
    expect(createPending).toHaveBeenCalledTimes(1);
    const rows = store.all();
    expect(rows).toHaveLength(1);
    if (result.status !== "ready") return;
    expect(rows[0]?.paymentKey).toBe(result.checkout.paymentId);
    expect(rows[0]?.id).toBe(result.purchaseId);
    expect(rows[0]).toMatchObject({ payChannel: "domestic", currency: "KRW", amount: 2900 });
  });

  it("같은 대상으로 두 번 시작해도 구매 기록은 한 행이다", async () => {
    const store = createMemoryPurchaseStore([]);

    await startCheckout(INPUT, US, depsWith(store));
    await startCheckout(INPUT, US, depsWith(store));

    expect(store.all()).toHaveLength(1);
  });

  it("paymentId 를 뺀 국내 checkout 이 salesOpen:false 결과와 같다", async () => {
    const input = { product: "match-deep", subjectId: "m-1", locale: "ko" } as const;
    const kr = await startCheckout(
      input,
      saleContextFor({ country: "KR", locale: "ko", salesOpen: true }),
      depsWith(createMemoryPurchaseStore([])),
    );
    const off = await startCheckout(
      input,
      saleContextFor({ country: "US", locale: "ko", salesOpen: false }),
      depsWith(createMemoryPurchaseStore([])),
    );

    if (kr.status !== "ready" || off.status !== "ready") throw new Error("국내 결제 시작이 ready 가 아니다");
    const { paymentId: krPaymentId, ...krRest } = kr.checkout;
    const { paymentId: offPaymentId, ...offRest } = off.checkout;
    expect(krPaymentId).not.toBe(offPaymentId);
    expect(krRest).toEqual(offRest);
    expect(krRest).toMatchObject({ currency: "KRW", payMethod: "CARD" });
  });

  it("판매 불가 요청은 getPortOneConfig 와 getPurchaseStore 를 부르지 않는다", async () => {
    const result = await startCheckout(INPUT, GB);

    expect(result).toEqual({ status: "rejected", code: "sale_unavailable" });
    expect(spies.getPortOneConfig).toHaveBeenCalledTimes(0);
    expect(spies.getPurchaseStore).toHaveBeenCalledTimes(0);
  });

  it("판매 가능 요청은 deps 를 빼면 getPortOneConfig 와 getPurchaseStore 를 한 번씩 부른다", async () => {
    const store = createMemoryPurchaseStore([]);
    spies.getPortOneConfig.mockReturnValue(TEST_PORTONE_CONFIG);
    spies.getPurchaseStore.mockReturnValue(store);

    const result = await startCheckout(INPUT, US);

    expect(result.status).toBe("ready");
    expect(spies.getPortOneConfig).toHaveBeenCalledTimes(1);
    expect(spies.getPurchaseStore).toHaveBeenCalledTimes(1);
    expect(store.all()).toHaveLength(1);
  });
});
