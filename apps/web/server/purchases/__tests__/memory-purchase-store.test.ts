import { describe, expect, it } from "vitest";

import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";

import type { PurchaseRecord } from "@/server/purchases/purchase-store";

import { registerBackfillCases } from "./support/backfill-cases";
import { registerMixedProductCases } from "./support/mixed-product-cases";
import { registerOpenCases } from "./support/open-cases";
import { registerPeriodCases } from "./support/period-cases";
import { registerRefundCases } from "./support/refund-cases";
import {
  CLAIMED_AT,
  FIRST_OPEN_AT,
  PURCHASE_ID,
  REFUNDED_AT,
  purchaseRecord,
  type SeedStore,
} from "./support/store-fixtures";

const seed: SeedStore = async (records) => createMemoryPurchaseStore(records);

registerOpenCases("메모리 저장소", seed);
registerRefundCases("메모리 저장소", seed);
registerBackfillCases("메모리 저장소", seed);
registerPeriodCases("메모리 저장소", () => seed([]), { seed });
registerMixedProductCases("메모리 저장소", seed);

describe("메모리 저장소의 시드 검사", () => {
  const weekRow = (id: string, overrides: Partial<PurchaseRecord> = {}) =>
    purchaseRecord({
      id,
      product: "week-deep",
      subjectId: "match-1",
      periodKey: "2026-10-12",
      viewerResultId: null,
      paymentKey: `payment-${id}`,
      ...overrides,
    });

  it("환불되지 않은 같은 기간 행 둘을 시드하면 만들 때 던진다", () => {
    expect(() => createMemoryPurchaseStore([weekRow("a"), weekRow("b")])).toThrow(/같은 기간 행/);
  });

  it("같은 기간 행이라도 하나가 환불됐으면 시드할 수 있다", () => {
    const refunded = weekRow("a", { refundedAt: REFUNDED_AT, refundClaimedAt: CLAIMED_AT });

    expect(() => createMemoryPurchaseStore([refunded, weekRow("b")])).not.toThrow();
  });
});

describe("메모리 저장소의 failNext", () => {
  // 열람 시각 저장이 실패한 뒤 사용자가 다시 누르면 열려야 한다(TASK-2 의 TC-012 가 이 동작에 기댄다).
  // 오류는 상태를 건드리기 전에 한 번만 나와야 다음 호출이 평소대로 연다.
  it("failNext 로 지정한 markOpened 는 첫 호출에서 그 오류를 던지고 열람 시각을 남기지 않으며 다음 호출은 연다", async () => {
    const store = createMemoryPurchaseStore([purchaseRecord()]);
    const injected = new Error("저장 실패를 흉내 낸 오류");
    store.failNext("markOpened", injected);

    await expect(store.markOpened(PURCHASE_ID, FIRST_OPEN_AT)).rejects.toBe(injected);
    const afterFailure = await store.findById(PURCHASE_ID);
    const retried = await store.markOpened(PURCHASE_ID, FIRST_OPEN_AT);

    expect(afterFailure?.openedAt).toBeNull();
    expect(retried).toEqual({ result: "opened", openedAt: FIRST_OPEN_AT });
  });
});
