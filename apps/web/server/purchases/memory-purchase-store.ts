/* eslint-disable @typescript-eslint/no-unused-vars -- 스텁: 구현이 인자를 쓰면 이 줄을 지운다 */
/**
 * 구매 기록 포트의 메모리 구현.
 *
 * 시험이 저장 실패를 주입하려고 쓴다. `failNext` 로 다음 한 번의 호출을 던지게 하고
 * `snapshot` 으로 저장된 행을 들여다본다.
 *
 * 이 파일은 스텁이다. `seed` 를 읽지 않고 `sql-purchase-store.ts` 의 스텁과 같은
 * 기본값 여덟 개를 돌려준다. `snapshot` 은 null 이고 `failNext` 는 아무것도 하지 않는다.
 */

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
    claimRefund: async () => "claim_in_progress",
    completeRefund: async () => {},
    releaseRefundClaim: async () => {},
    backfillOpenedAt: async () => ({ updated: 0 }),
    listPurchaseTimes: async () => [],
    snapshot: () => null,
    failNext: () => {},
  };
}
