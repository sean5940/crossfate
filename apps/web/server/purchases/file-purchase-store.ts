/**
 * 로컬 파일 위의 `PurchaseStore` 구현이다 (ADR-0001 6절 `createFilePurchaseStore`).
 *
 * 지금은 스텁이다. 로컬 `next dev` 의 파일 저장소(`lib/db/file.ts`)와 같은 파일을 읽고 쓰는 일은
 * 구현 task 가 채운다. 그때 D1 구현과 같은 판정을 내야 한다. 기본값은 `getPurchaseStore()` 와 같다.
 */

/* eslint-disable @typescript-eslint/no-unused-vars -- 스텁이다. 구현 task 가 인자를 쓰면 이 줄을 지운다 */

import type { PurchaseStore } from "./purchase-store";

export function createFilePurchaseStore(dir: string): PurchaseStore {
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
