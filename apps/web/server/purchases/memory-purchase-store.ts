/**
 * 시험용 메모리 `PurchaseStore` 다 (ADR-0001 6절 `MemoryPurchaseStore`).
 *
 * 지금은 스텁이다. `snapshot` 은 늘 null 을 돌려주고 `failNext` 는 아무것도 하지 않는다.
 * `seed` 를 담고 다음 호출을 실패시키는 동작은 구현 task 가 채운다. 나머지 기본값은 `getPurchaseStore()` 와 같다.
 */

/* eslint-disable @typescript-eslint/no-unused-vars -- 스텁이다. 구현 task 가 인자를 쓰면 이 줄을 지운다 */

import type { PurchaseRecord, PurchaseStore } from "./purchase-store";

export interface MemoryPurchaseStore extends PurchaseStore {
  snapshot(purchaseId: string): PurchaseRecord | null;
  failNext(method: keyof PurchaseStore, error?: Error): void;
}

export function createMemoryPurchaseStore(seed: readonly PurchaseRecord[]): MemoryPurchaseStore {
  return {
    findBySubject: async () => null,
    findById: async () => null,
    markOpened: async () => ({ result: "not_openable", reason: "not_confirmed" }),
    claimRefund: async () => "already_refunded",
    completeRefund: async () => undefined,
    releaseRefundClaim: async () => undefined,
    backfillOpenedAt: async () => ({ updated: 0 }),
    listPurchaseTimes: async () => [],
    snapshot: () => null,
    failNext: () => undefined,
  };
}
