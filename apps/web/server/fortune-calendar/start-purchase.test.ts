import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { createMemoryGroupStore } from "@/server/groups/memory-group-store";
import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";
import type { PurchaseStore } from "@/server/purchases/purchase-store";

import type { CheckoutRequest, PaymentRequester } from "./payment-requester";
import { confirmPeriodPayment, precheckPeriodPayment, startPeriodPurchase } from "./start-purchase";
import type { StartPeriodPurchaseDeps } from "./start-purchase";

vi.mock("@/node_modules/server-only/index.js", () => ({}));

// 2026-10-14 12:00 KST 수요일. 이 주의 기간 키는 2026-10-12 다.
const NOW = new Date("2026-10-14T03:00:00Z");
const WEEK = { product: "week-deep", subjectId: "m-1", locale: "ko" } as const;

const savedPhases = process.env.FORTUNE_CALENDAR_PHASES;

beforeEach(() => {
  process.env.FORTUNE_CALENDAR_PHASES = "week,year,group";
});

afterEach(() => {
  if (savedPhases === undefined) delete process.env.FORTUNE_CALENDAR_PHASES;
  else process.env.FORTUNE_CALENDAR_PHASES = savedPhases;
});

function countingRequester() {
  const orderIds: string[] = [];
  const requester: PaymentRequester = {
    requestSinglePayment: async (input): Promise<CheckoutRequest> => {
      orderIds.push(input.orderId);
      return {
        storeId: "s",
        channelKey: "c",
        paymentId: input.orderId,
        orderName: input.orderName,
        totalAmount: input.amount,
        customData: "",
        orderId: input.orderId,
      };
    },
  };
  return { requester, orderIds };
}

function depsOf(store: PurchaseStore, payments: PaymentRequester): StartPeriodPurchaseDeps {
  return {
    store,
    clock: { now: () => NOW },
    owners: { ownedResultIds: async () => [] },
    payments,
    groups: createMemoryGroupStore({}),
  };
}

async function seedPending(store: PurchaseStore) {
  const created = await store.createPendingPeriodPurchase({
    product: "week-deep",
    subjectId: "m-1",
    periodKey: "2026-10-12",
    viewerResultId: null,
    amount: 1000,
    startedAt: NOW,
  });
  return created.purchase;
}

describe("기간 상품 결제 시작", () => {
  it("단계가 닫혀 있으면 not_released 이고 결제 요청도 새 행도 없다", async () => {
    delete process.env.FORTUNE_CALENDAR_PHASES;
    const store = createMemoryPurchaseStore([]);
    const { requester, orderIds } = countingRequester();

    const result = await startPeriodPurchase(WEEK, null, depsOf(store, requester));

    expect(result).toEqual({ status: "error", code: "not_released" });
    expect(orderIds).toEqual([]);
    expect(await store.listPeriodPurchases({ product: "week-deep", subjectId: "m-1" })).toHaveLength(0);
  });

  it("한국어가 아닌 로캘이면 단계가 열려 있어도 not_korean 이고 결제 요청도 새 행도 없다", async () => {
    const store = createMemoryPurchaseStore([]);
    const { requester, orderIds } = countingRequester();

    const result = await startPeriodPurchase({ ...WEEK, locale: "en" }, null, depsOf(store, requester));

    expect(result).toEqual({ status: "error", code: "not_korean" });
    expect(orderIds).toEqual([]);
    expect(await store.listPeriodPurchases({ product: "week-deep", subjectId: "m-1" })).toHaveLength(0);
  });

  it("한국어가 아니고 단계도 닫혀 있으면 not_korean 이 먼저 나온다", async () => {
    delete process.env.FORTUNE_CALENDAR_PHASES;
    const { requester } = countingRequester();

    const result = await startPeriodPurchase({ ...WEEK, locale: "en" }, null, depsOf(createMemoryPurchaseStore([]), requester));

    expect(result).toEqual({ status: "error", code: "not_korean" });
  });

  it("이번 주 결제 확인 행이 이미 있으면 already_bought 이고 결제 요청도 새 행도 없다", async () => {
    const store = createMemoryPurchaseStore([]);
    const pending = await seedPending(store);
    await store.settlePeriodPurchase({ purchaseId: pending.id, paymentKey: "pay-1", paidAt: NOW });
    const { requester, orderIds } = countingRequester();

    const result = await startPeriodPurchase(WEEK, null, depsOf(store, requester));

    expect(result).toEqual({ status: "error", code: "already_bought" });
    expect(orderIds).toEqual([]);
    expect(await store.listPeriodPurchases({ product: "week-deep", subjectId: "m-1" })).toHaveLength(1);
  });

  it("결제 확인 전 행만 있으면 그 행 id 로 결제를 한 번 요청하고 행은 늘지 않는다", async () => {
    const store = createMemoryPurchaseStore([]);
    const pending = await seedPending(store);
    const { requester, orderIds } = countingRequester();

    const result = await startPeriodPurchase(WEEK, null, depsOf(store, requester));

    expect(result).toMatchObject({ status: "started", purchaseId: pending.id, periodKey: "2026-10-12" });
    expect(orderIds).toEqual([pending.id]);
    expect(await store.listPeriodPurchases({ product: "week-deep", subjectId: "m-1" })).toHaveLength(1);
  });

  it("클라이언트가 보낸 기간 값은 무시하고 서버 시계의 기간으로 행을 만든다", async () => {
    const store = createMemoryPurchaseStore([]);
    const { requester } = countingRequester();
    const sneaky = { ...WEEK, periodKey: "2020-01-06" };

    const result = await startPeriodPurchase(sneaky, null, depsOf(store, requester));

    expect(result).toMatchObject({ status: "started", periodKey: "2026-10-12" });
  });

  describe("그룹 상세", () => {
    const GROUP = { product: "group-deep", subjectId: "g-1", locale: "ko" } as const;

    async function groupDeps(memberCount: number, ownedResultId: string | null) {
      const groups = createMemoryGroupStore({});
      await groups.createGroup({ id: "g-1", creatorResultId: "r-1", requestId: "q-1", now: NOW });
      for (let n = 2; n <= memberCount; n += 1) {
        await groups.addMember({ groupId: "g-1", resultId: `r-${n}`, requestId: `q-${n}`, now: NOW });
      }
      const store = createMemoryPurchaseStore([]);
      const { requester, orderIds } = countingRequester();
      const deps: StartPeriodPurchaseDeps = {
        ...depsOf(store, requester),
        groups,
        owners: { ownedResultIds: async () => (ownedResultId === null ? [] : [ownedResultId]) },
      };
      return { deps, store, orderIds };
    }

    it("그룹이 없으면 not_found 이고 결제 요청도 새 행도 없다", async () => {
      const { deps, store, orderIds } = await groupDeps(2, "r-1");

      const result = await startPeriodPurchase({ ...GROUP, subjectId: "g-none" }, null, deps);

      expect(result).toEqual({ status: "error", code: "not_found" });
      expect(orderIds).toEqual([]);
      expect(await store.listGroupDeepPurchases("g-none")).toHaveLength(0);
    });

    it("소유 쿠키의 결과가 멤버가 아니면 forbidden 이고 결제 요청도 새 행도 없다", async () => {
      const { deps, store, orderIds } = await groupDeps(2, "r-stranger");

      const result = await startPeriodPurchase(GROUP, null, deps);

      expect(result).toEqual({ status: "error", code: "forbidden" });
      expect(orderIds).toEqual([]);
      expect(await store.listGroupDeepPurchases("g-1")).toHaveLength(0);
    });

    it("멤버가 한 명뿐인 그룹이면 solo_group 이고 결제 요청도 새 행도 없다", async () => {
      const { deps, store, orderIds } = await groupDeps(1, "r-1");

      const result = await startPeriodPurchase(GROUP, null, deps);

      expect(result).toEqual({ status: "error", code: "solo_group" });
      expect(orderIds).toEqual([]);
      expect(await store.listGroupDeepPurchases("g-1")).toHaveLength(0);
    });

    it("멤버가 둘 이상이면 started 이고 구매 행에 보는 사람의 결과 id 가 남는다", async () => {
      const { deps, store, orderIds } = await groupDeps(2, "r-2");

      const result = await startPeriodPurchase(GROUP, null, deps);

      expect(result).toMatchObject({ status: "started", periodKey: "2026" });
      expect(orderIds).toHaveLength(1);
      const rows = await store.listGroupDeepPurchases("g-1");
      expect(rows).toHaveLength(1);
      expect(rows[0]).toMatchObject({ viewerResultId: "r-2", subjectId: "g-1" });
    });

    it("그룹 저장소가 던지면 store_failed 이고 결제 요청이 없다", async () => {
      const { deps, orderIds } = await groupDeps(2, "r-1");
      const failing = { ...deps, groups: { ...deps.groups, findGroup: async () => Promise.reject(new Error("읽기 실패")) } };

      const result = await startPeriodPurchase(GROUP, null, failing);

      expect(result).toEqual({ status: "error", code: "store_failed" });
      expect(orderIds).toEqual([]);
    });
  });

  it("알 수 없는 상품이나 빈 대상 id 는 invalid_input 이다", async () => {
    const { requester } = countingRequester();
    const deps = depsOf(createMemoryPurchaseStore([]), requester);

    const unknown = await startPeriodPurchase({ product: "luck-deep" as never, subjectId: "m-1", locale: "ko" }, null, deps);
    const empty = await startPeriodPurchase({ ...WEEK, subjectId: "" }, null, deps);

    expect([unknown, empty]).toEqual([
      { status: "error", code: "invalid_input" },
      { status: "error", code: "invalid_input" },
    ]);
  });

  it("저장소가 던지면 store_failed 다", async () => {
    const store = { ...createMemoryPurchaseStore([]), createPendingPeriodPurchase: async () => Promise.reject(new Error("저장 실패")) };
    const { requester } = countingRequester();

    const result = await startPeriodPurchase(WEEK, null, depsOf(store, requester));

    expect(result).toEqual({ status: "error", code: "store_failed" });
  });

  it("결제 요청기가 던지면 store_failed 이고 만든 결제 확인 전 행은 남는다", async () => {
    const store = createMemoryPurchaseStore([]);
    const failing: PaymentRequester = { requestSinglePayment: async () => Promise.reject(new Error("결제 설정 불완전")) };

    const result = await startPeriodPurchase(WEEK, null, depsOf(store, failing));

    expect(result).toEqual({ status: "error", code: "store_failed" });
    expect(await store.listPeriodPurchases({ product: "week-deep", subjectId: "m-1" })).toHaveLength(1);
  });
});

describe("기간 상품 결제 승인 전 점검", () => {
  it("결제 확인 전 행이면 approvable 이다", async () => {
    const store = createMemoryPurchaseStore([]);
    const pending = await seedPending(store);

    const result = await precheckPeriodPayment({ purchaseId: pending.id }, { store });

    expect(result).toMatchObject({ status: "approvable", purchase: { id: pending.id } });
  });

  it("결제 확인 행이면 already_settled 다", async () => {
    const store = createMemoryPurchaseStore([]);
    const pending = await seedPending(store);
    await store.settlePeriodPurchase({ purchaseId: pending.id, paymentKey: "pay-1", paidAt: NOW });

    const result = await precheckPeriodPayment({ purchaseId: pending.id }, { store });

    expect(result).toMatchObject({ status: "already_settled", purchase: { id: pending.id } });
  });

  it("없는 구매 id 면 not_found 다", async () => {
    const result = await precheckPeriodPayment({ purchaseId: "nope" }, { store: createMemoryPurchaseStore([]) });

    expect(result).toEqual({ status: "error", code: "not_found" });
  });

  it("저장소가 던지면 store_failed 다", async () => {
    const store = { ...createMemoryPurchaseStore([]), findById: async () => Promise.reject(new Error("읽기 실패")) };

    const result = await precheckPeriodPayment({ purchaseId: "x" }, { store });

    expect(result).toEqual({ status: "error", code: "store_failed" });
  });
});

describe("기간 상품 결제 확인", () => {
  it("결제 확인 전 행을 확인하면 settled 이고 기간 키는 그대로이며 두 번째 호출은 already_settled 다", async () => {
    const store = createMemoryPurchaseStore([]);
    const pending = await seedPending(store);
    const later = { now: () => new Date("2026-10-20T03:00:00Z") };

    const first = await confirmPeriodPayment({ purchaseId: pending.id, paymentKey: "pay-1" }, { store, clock: later });
    const second = await confirmPeriodPayment({ purchaseId: pending.id, paymentKey: "pay-1" }, { store, clock: later });

    expect(first).toMatchObject({ status: "settled", purchase: { periodKey: "2026-10-12" } });
    expect(first.status === "settled" ? first.purchase.paymentConfirmedAt : null).not.toBeNull();
    expect(second).toMatchObject({ status: "already_settled", purchase: { periodKey: "2026-10-12" } });
  });

  it("없는 구매 id 를 확인하면 not_found 다", async () => {
    const result = await confirmPeriodPayment({ purchaseId: "nope", paymentKey: "pay-1" }, { store: createMemoryPurchaseStore([]), clock: { now: () => NOW } });

    expect(result).toEqual({ status: "error", code: "not_found" });
  });
});
