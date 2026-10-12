/**
 * D1 위의 `PurchaseStore` 구현이다 (ADR-0001 6절 `createD1PurchaseStore`).
 *
 * 지금은 스텁이다. 조건부 갱신 SQL 은 구현 task 가 이 파일에만 둔다.
 * `D1Database` 는 `lib/db/d1.ts` 의 기존 포트를 그대로 쓴다. 기본값은 `getPurchaseStore()` 와 같다.
 */

/* eslint-disable @typescript-eslint/no-unused-vars -- 스텁이다. 구현 task 가 인자를 쓰면 이 줄을 지운다 */

import type { D1Database } from "@/lib/db/d1";

import type { PurchaseStore } from "./purchase-store";

export function createD1PurchaseStore(db: D1Database): PurchaseStore {
  return {
    findBySubject: async () => null,
    findById: async () => null,
    markOpened: async () => ({ result: "not_openable", reason: "not_confirmed" }),
    claimRefund: async () => "already_refunded",
    completeRefund: async () => undefined,
    releaseRefundClaim: async () => undefined,
    backfillOpenedAt: async () => ({ updated: 0 }),
    listPurchaseTimes: async () => [],
  };
}
