/**
 * 저장소 공유 시험 사례가 함께 쓰는 시드 기록과 기준 시각이다.
 *
 * 시드를 넣는 방법은 구현마다 다르다(메모리는 복사, D1 은 insert, 파일은 store.json 쓰기).
 * 그래서 공유 사례는 기록만 만들고 저장소는 구현별 `SeedStore` 가 만든다.
 * 사례는 `PurchaseStore` 공개 메서드로만 단언하므로 구현 안쪽 상태를 보지 않는다.
 */

import type { PurchaseRecord, PurchaseStore } from "@/server/purchases/purchase-store";

/** 기록을 넣은 새 저장소를 돌려준다. 시험마다 새로 만든다. */
export type SeedStore = (records: readonly PurchaseRecord[]) => Promise<PurchaseStore>;

export const PURCHASE_ID = "purchase-1";

export const CONFIRMED_AT = new Date("2026-11-02T01:00:00.000Z");
export const FIRST_OPEN_AT = new Date("2026-11-02T02:00:00.000Z");
/** 처음 연 시각에서 한 시간 뒤다. */
export const LATER_OPEN_AT = new Date("2026-11-02T03:00:00.000Z");
export const CLAIMED_AT = new Date("2026-11-02T04:00:00.000Z");
export const REFUNDED_AT = new Date("2026-11-02T05:00:00.000Z");

/** 결제가 확인됐고 아무 표시도 없는 구매다. 바꿀 칸만 `overrides` 로 준다. */
export function purchaseRecord(overrides: Partial<PurchaseRecord> = {}): PurchaseRecord {
  return {
    id: PURCHASE_ID,
    product: "luck-deep",
    subjectId: "subject-1",
    amount: 4900,
    paymentKey: "payment-1",
    paymentConfirmedAt: CONFIRMED_AT,
    openedAt: null,
    refundedAt: null,
    refundInquiryAt: null,
    refundClaimedAt: null,
    currency: "KRW",
    payChannel: "domestic",
    settleFailure: null,
    settleCheckedAt: null,
    ...overrides,
  };
}
