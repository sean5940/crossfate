/**
 * 기간 상품 행 시험 사례(`period-create-cases.ts`·`period-read-cases.ts`)가 같이 쓰는 도우미와 상수다.
 * 단언은 `PurchaseStore` 공개 메서드로만 한다. 행 수는 `listPeriodPurchases` 로 센다.
 * 환불된 행은 공개 메서드(결제 확인 → 환불 선점 → 환불 완료)로 만든다.
 */

import { expect } from "vitest";

import type { PendingPeriodPurchase, PurchaseStore } from "@/server/purchases/purchase-store";

import { REFUNDED_AT, type SeedStore } from "./store-fixtures";

export interface PeriodCaseOptions {
  /** 기록을 직접 넣을 수 있는 구현만 넘긴다. 없으면 열람 시각 있는 환불 행 사례를 건너뛴다. */
  seed?: SeedStore;
}

export const STARTED_AT = new Date("2026-10-14T01:00:00.000Z");
export const PAID_AT = new Date("2026-10-14T02:00:00.000Z");
export const LATER_PAID_AT = new Date("2026-10-15T02:00:00.000Z");
export const LATEST_PAID_AT = new Date("2026-10-16T02:00:00.000Z");

export const WEEK = "2026-10-12";
export const OLDER_WEEK = "2026-10-05";

/** 결제 주문 id 로 쓸 수 있는 글자만 쓴 구매 행 id 모양이다. */
export const PURCHASE_ID_PATTERN = /^[A-Za-z0-9_-]{1,64}$/;

function pending(overrides: Partial<PendingPeriodPurchase> = {}): PendingPeriodPurchase {
  return {
    product: "week-deep",
    subjectId: "match-1",
    periodKey: WEEK,
    viewerResultId: null,
    amount: 1000,
    startedAt: STARTED_AT,
    ...overrides,
  };
}

export async function create(store: PurchaseStore, overrides: Partial<PendingPeriodPurchase> = {}) {
  return store.createPendingPeriodPurchase(pending(overrides));
}

export async function settle(store: PurchaseStore, purchaseId: string, paidAt: Date = PAID_AT) {
  return store.settlePeriodPurchase({ purchaseId, paymentKey: `payment-${purchaseId}`, paidAt });
}

/** 결제를 확인한 뒤 환불까지 끝낸다. 열람 시각은 남지 않는다. */
export async function settleAndRefund(store: PurchaseStore, purchaseId: string, paidAt: Date = PAID_AT): Promise<void> {
  await settle(store, purchaseId, paidAt);
  expect(await store.claimRefund(purchaseId, REFUNDED_AT)).toBe("claimed");
  await store.completeRefund(purchaseId, REFUNDED_AT, REFUNDED_AT);
}

export async function rowsOf(store: PurchaseStore, product: "week-deep" | "year-deep" = "week-deep", subjectId = "match-1") {
  return store.listPeriodPurchases({ product, subjectId });
}
