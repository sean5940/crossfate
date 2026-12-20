import { describe, expect, it, vi } from "vitest";

import type { PaymentConfig } from "@/lib/payment/config";
import type { FetchPaymentResult } from "@/lib/payment/portoneClient";
import type { PortonePayment } from "@/lib/payment/verify";
import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";
import type { PeriodProduct, PurchaseRecord, PurchaseStore } from "@/server/purchases/purchase-store";

import {
  approvePeriodPayment,
  canShowPeriodCheckout,
  confirmPeriodCheckout,
  startPeriodCheckout,
} from "./period-checkout";
import type { ConfirmPeriodCheckoutDeps, StartPeriodCheckoutDeps } from "./period-checkout";
import type { CheckoutRequest } from "./payment-requester";
import { confirmPeriodPayment, precheckPeriodPayment } from "./start-purchase";
import type { StartPeriodPurchaseResult } from "./start-purchase";

vi.mock("@/node_modules/server-only/index.js", () => ({}));
// 무료 열기 전의 유료 흐름을 본다(ADR-0069 2.8).
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));

const NOW = new Date("2026-10-14T03:00:00Z");
const PERIOD_KEY: Record<PeriodProduct, string> = {
  "week-deep": "2026-10-12",
  "year-deep": "2026",
  "group-deep": "2026",
};
const PRODUCTS: PeriodProduct[] = ["week-deep", "year-deep", "group-deep"];

const PORTONE: PaymentConfig = {
  mode: "portone",
  apiSecret: "secret",
  webhookSecret: "hook",
  storeId: "store-1",
  channelKey: "channel-1",
  channelType: "LIVE",
};

async function seedPending(store: PurchaseStore, product: PeriodProduct = "week-deep"): Promise<PurchaseRecord> {
  const created = await store.createPendingPeriodPurchase({
    product,
    subjectId: "s-1",
    periodKey: PERIOD_KEY[product],
    viewerResultId: null,
    amount: 1000,
    startedAt: NOW,
  });
  return created.purchase;
}

function paidPayment(id: string, patch: Partial<PortonePayment> = {}): PortonePayment {
  return {
    id,
    status: "PAID",
    currency: "KRW",
    channel: { type: "LIVE", key: "channel-1" },
    amount: { total: 1000, paid: 1000, cancelled: 0 },
    ...patch,
  };
}

function fetchReturning(payment: PortonePayment) {
  return vi.fn(async (): Promise<FetchPaymentResult> => ({ ok: true, payment }));
}

describe("기간 상품 승인 점검", () => {
  it("조건을 모두 채운 PAID 결제는 승인하고 포트원 조회를 한 번 한다", async () => {
    const purchase = await seedPending(createMemoryPurchaseStore([]));
    const fetchFn = fetchReturning(paidPayment(purchase.id));

    const approved = await approvePeriodPayment(
      { purchase, paymentId: purchase.id },
      { config: PORTONE, fetchPayment: fetchFn },
    );

    expect(approved).toBe(true);
    expect(fetchFn).toHaveBeenCalledTimes(1);
  });

  it.each<[string, Partial<PortonePayment>]>([
    ["상태가 PAID 가 아니면", { status: "READY" }],
    ["조회한 결제 id 가 다르면", { id: "other-id" }],
    ["채널 종류가 다르면", { channel: { type: "TEST", key: "channel-1" } }],
    ["채널 키가 다르면", { channel: { type: "LIVE", key: "other" } }],
    ["통화가 KRW 가 아니면", { currency: "USD" }],
    ["총액이 상품 가격과 다르면", { amount: { total: 900, paid: 900, cancelled: 0 } }],
    ["실제 낸 돈이 상품 가격과 다르면", { amount: { total: 1000, paid: 500, cancelled: 0 } }],
    ["취소된 금액이 있으면", { amount: { total: 1000, paid: 1000, cancelled: 1000 } }],
    ["금액 필드가 없으면", { amount: undefined }],
  ])("%s 승인하지 않는다", async (_name, patch) => {
    const purchase = await seedPending(createMemoryPurchaseStore([]));

    const approved = await approvePeriodPayment(
      { purchase, paymentId: purchase.id },
      { config: PORTONE, fetchPayment: fetchReturning(paidPayment(purchase.id, patch)) },
    );

    expect(approved).toBe(false);
  });

  it("구매 행 금액이 상품 가격과 다르면 포트원 응답이 맞아도 승인하지 않는다", async () => {
    const purchase = { ...(await seedPending(createMemoryPurchaseStore([]))), amount: 500 };

    const approved = await approvePeriodPayment(
      { purchase, paymentId: purchase.id },
      { config: PORTONE, fetchPayment: fetchReturning(paidPayment(purchase.id)) },
    );

    expect(approved).toBe(false);
  });

  it("요청 paymentId 가 구매 행 id 와 다르면 포트원을 부르지 않고 승인하지 않는다", async () => {
    const purchase = await seedPending(createMemoryPurchaseStore([]));
    const fetchFn = fetchReturning(paidPayment("other-id"));

    const approved = await approvePeriodPayment(
      { purchase, paymentId: "other-id" },
      { config: PORTONE, fetchPayment: fetchFn },
    );

    expect(approved).toBe(false);
    expect(fetchFn).not.toHaveBeenCalled();
  });

  it("포트원 조회가 실패하면 승인하지 않는다", async () => {
    const purchase = await seedPending(createMemoryPurchaseStore([]));
    const fetchFn = vi.fn(async (): Promise<FetchPaymentResult> => ({ ok: false, retryable: true }));

    const approved = await approvePeriodPayment(
      { purchase, paymentId: purchase.id },
      { config: PORTONE, fetchPayment: fetchFn },
    );

    expect(approved).toBe(false);
  });

  it("개발 결제 모드에서는 포트원을 부르지 않고 승인하지 않는다", async () => {
    const purchase = await seedPending(createMemoryPurchaseStore([]));
    const fetchFn = fetchReturning(paidPayment(purchase.id));

    const approved = await approvePeriodPayment(
      { purchase, paymentId: purchase.id },
      { config: { mode: "dev" }, fetchPayment: fetchFn },
    );

    expect(approved).toBe(false);
    expect(fetchFn).not.toHaveBeenCalled();
  });
});

function depsOf(store: PurchaseStore, approve: ConfirmPeriodCheckoutDeps["approve"]): ConfirmPeriodCheckoutDeps {
  return {
    precheck: (input) => precheckPeriodPayment(input, { store }),
    approve,
    confirm: (input) => confirmPeriodPayment(input, { store, clock: { now: () => NOW } }),
  };
}

describe("기간 상품 결제 확인", () => {
  it.each(PRODUCTS)("%s 가 이미 확정된 구매면 승인 호출 없이 already_settled 로 끝난다", async (product) => {
    const store = createMemoryPurchaseStore([]);
    const purchase = await seedPending(store, product);
    await store.settlePeriodPurchase({ purchaseId: purchase.id, paymentKey: "pk-1", paidAt: NOW });
    const approve = vi.fn(async () => true);

    const result = await confirmPeriodCheckout(
      { paymentId: purchase.id, productId: product, targetId: "s-1" },
      depsOf(store, approve),
    );

    expect(result).toMatchObject({ status: "failed", reason: "already_settled" });
    expect(approve).not.toHaveBeenCalled();
  });

  it("승인되면 포트원 paymentId 를 결제 키로 확정한다", async () => {
    const store = createMemoryPurchaseStore([]);
    const purchase = await seedPending(store);
    const approve = vi.fn(async () => true);

    const result = await confirmPeriodCheckout(
      { paymentId: purchase.id, productId: "week-deep", targetId: "s-1" },
      depsOf(store, approve),
    );

    expect(approve).toHaveBeenCalledTimes(1);
    expect(result.status).toBe("confirmed");
    expect(await store.findById(purchase.id)).toMatchObject({ paymentKey: purchase.id, paymentConfirmedAt: NOW });
  });

  it("승인이 거절되면 not_approved 이고 구매는 확정되지 않는다", async () => {
    const store = createMemoryPurchaseStore([]);
    const purchase = await seedPending(store);

    const result = await confirmPeriodCheckout(
      { paymentId: purchase.id, productId: "week-deep", targetId: "s-1" },
      depsOf(store, async () => false),
    );

    expect(result).toMatchObject({ status: "failed", reason: "not_approved" });
    expect((await store.findById(purchase.id))?.paymentConfirmedAt).toBeNull();
  });

  it("구매 행의 상품과 다른 상품으로 확인하면 승인 호출 없이 bad_input 이다", async () => {
    const store = createMemoryPurchaseStore([]);
    const purchase = await seedPending(store, "week-deep");
    const approve = vi.fn(async () => true);

    const result = await confirmPeriodCheckout(
      { paymentId: purchase.id, productId: "year-deep", targetId: "s-1" },
      depsOf(store, approve),
    );

    expect(result).toEqual({ status: "failed", reason: "bad_input" });
    expect(approve).not.toHaveBeenCalled();
  });

  it("구매 행의 대상과 다른 대상으로 확인하면 승인 호출 없이 bad_input 이다", async () => {
    const store = createMemoryPurchaseStore([]);
    const purchase = await seedPending(store);
    const approve = vi.fn(async () => true);

    const result = await confirmPeriodCheckout(
      { paymentId: purchase.id, productId: "week-deep", targetId: "s-other" },
      depsOf(store, approve),
    );

    expect(result).toEqual({ status: "failed", reason: "bad_input" });
    expect(approve).not.toHaveBeenCalled();
  });

  it.each([
    ["없는 구매 id", "p-unknown", "week-deep"],
    ["모양이 틀린 paymentId", "a b/c", "week-deep"],
    ["기간 상품이 아닌 상품", "p-1", "luck-deep"],
  ])("%s 면 승인 호출 없이 bad_input 이다", async (_name, paymentId, productId) => {
    const approve = vi.fn(async () => true);

    const result = await confirmPeriodCheckout(
      { paymentId, productId, targetId: "s-1" },
      depsOf(createMemoryPurchaseStore([]), approve),
    );

    expect(result).toEqual({ status: "failed", reason: "bad_input" });
    expect(approve).not.toHaveBeenCalled();
  });

  it("확정 직전에 다른 요청이 먼저 확정했으면 already_settled 이고 취소하지 않는다", async () => {
    const store = createMemoryPurchaseStore([]);
    const purchase = await seedPending(store);
    const approve = vi.fn(async () => {
      await store.settlePeriodPurchase({ purchaseId: purchase.id, paymentKey: "pk-1", paidAt: NOW });
      return true;
    });

    const result = await confirmPeriodCheckout(
      { paymentId: purchase.id, productId: "week-deep", targetId: "s-1" },
      depsOf(store, approve),
    );

    expect(result).toMatchObject({ status: "failed", reason: "already_settled" });
    expect((await store.findById(purchase.id))?.paymentKey).toBe("pk-1");
  });
});

const CHECKOUT = { orderId: "p-1" } as unknown as CheckoutRequest;

function startDeps(patch: { exists?: boolean; start?: StartPeriodCheckoutDeps["start"] }) {
  const start = vi.fn(
    patch.start ??
      (async (): Promise<StartPeriodPurchaseResult> => ({
        status: "started",
        purchaseId: "p-1",
        periodKey: "2026-10-12",
        checkout: CHECKOUT,
      })),
  );
  const deps: StartPeriodCheckoutDeps = { targetExists: async () => patch.exists ?? true, start };
  return { deps, start };
}

const START_INPUT = { targetId: "s-1", locale: "ko", consent: true };

describe("기간 상품 결제 시작", () => {
  it.each(["week-deep", "year-deep"])("%s 의 대상이 저장소에 없으면 시작을 부르지 않고 badProduct 이다", async (productId) => {
    const { deps, start } = startDeps({ exists: false });

    const result = await startPeriodCheckout({ ...START_INPUT, productId }, deps);

    expect(result).toEqual({ ok: false, error: "badProduct" });
    expect(start).not.toHaveBeenCalled();
  });

  it.each(["week-deep", "year-deep"])("%s 의 대상이 있으면 시작을 한 번 부르고 결제 요청을 돌려준다", async (productId) => {
    const { deps, start } = startDeps({});

    const result = await startPeriodCheckout({ ...START_INPUT, productId }, deps);

    expect(result).toEqual({ ok: true, checkout: CHECKOUT });
    expect(start).toHaveBeenCalledTimes(1);
    expect(start).toHaveBeenCalledWith({ product: productId, subjectId: "s-1", locale: "ko" }, null);
  });

  it.each(["week-deep", "year-deep", "group-deep"])("%s 시작에 받은 쿠키 헤더를 그대로 넘긴다", async (productId) => {
    const { deps, start } = startDeps({});

    await startPeriodCheckout({ ...START_INPUT, productId, cookieHeader: "owner=r-b" }, deps);

    expect(start).toHaveBeenCalledWith({ product: productId, subjectId: "s-1", locale: "ko" }, "owner=r-b");
  });

  it("확인 칸을 체크하지 않았으면 대상 조회와 시작 없이 needConsent 이다", async () => {
    const { deps, start } = startDeps({});
    const targetExists = vi.fn(deps.targetExists);

    const result = await startPeriodCheckout(
      { ...START_INPUT, productId: "week-deep", consent: false },
      { ...deps, targetExists },
    );

    expect(result).toEqual({ ok: false, error: "needConsent" });
    expect(targetExists).not.toHaveBeenCalled();
    expect(start).not.toHaveBeenCalled();
  });

  it.each([
    ["기간 상품이 아닌 상품", "luck-deep", "s-1"],
    ["빈 상품", "", "s-1"],
    ["빈 대상", "week-deep", ""],
  ])("%s 이면 확인 칸을 체크하지 않았어도 badProduct 이고 시작을 부르지 않는다", async (_name, productId, targetId) => {
    const { deps, start } = startDeps({});

    const result = await startPeriodCheckout({ ...START_INPUT, productId, targetId, consent: false }, deps);

    expect(result).toEqual({ ok: false, error: "badProduct" });
    expect(start).not.toHaveBeenCalled();
  });

  it.each(["invalid_input", "not_found", "forbidden", "solo_group", "not_korean", "not_released", "already_bought"] as const)(
    "시작이 %s 로 끝나면 badProduct 이다",
    async (code) => {
      const { deps } = startDeps({ start: async () => ({ status: "error", code }) });

      const result = await startPeriodCheckout({ ...START_INPUT, productId: "week-deep" }, deps);

      expect(result).toEqual({ ok: false, error: "badProduct" });
    },
  );

  it("시작이 store_failed 로 끝나면 payUnavailable 이다", async () => {
    const { deps } = startDeps({ start: async () => ({ status: "error", code: "store_failed" }) });

    const result = await startPeriodCheckout({ ...START_INPUT, productId: "year-deep" }, deps);

    expect(result).toEqual({ ok: false, error: "payUnavailable" });
  });
});

describe("기간 상품 결제 화면 열림 판정", () => {
  const open = { targetExists: async () => true, phaseOpen: () => true };

  it("한국어이고 단계가 열렸고 대상이 있으면 연다", async () => {
    expect(await canShowPeriodCheckout({ product: "week-deep", locale: "ko", subjectId: "s-1" }, open)).toBe(true);
  });

  it("한국어가 아니면 대상 조회 없이 열지 않는다", async () => {
    const targetExists = vi.fn(async () => true);

    const shown = await canShowPeriodCheckout(
      { product: "week-deep", locale: "en", subjectId: "s-1" },
      { ...open, targetExists },
    );

    expect(shown).toBe(false);
    expect(targetExists).not.toHaveBeenCalled();
  });

  it("단계가 닫혔으면 대상 조회 없이 열지 않는다", async () => {
    const targetExists = vi.fn(async () => true);

    const shown = await canShowPeriodCheckout(
      { product: "year-deep", locale: "ko", subjectId: "s-1" },
      { phaseOpen: () => false, targetExists },
    );

    expect(shown).toBe(false);
    expect(targetExists).not.toHaveBeenCalled();
  });

  it("대상이 없으면 열지 않는다", async () => {
    const shown = await canShowPeriodCheckout(
      { product: "week-deep", locale: "ko", subjectId: "s-x" },
      { ...open, targetExists: async () => false },
    );

    expect(shown).toBe(false);
  });
});
