import { describe, expect, it } from "vitest";

import { numberedD1 } from "@/lib/__tests__/numberedD1";
import type { D1Database } from "@/lib/db/d1";
import { createD1PurchaseStore } from "@/server/purchases/d1-purchase-store";
import type { PurchaseRecord } from "@/server/purchases/purchase-store";

import { registerBackfillCases } from "./support/backfill-cases";
import { registerOpenCases } from "./support/open-cases";
import { registerRefundCases } from "./support/refund-cases";
import { CLAIMED_AT, CONFIRMED_AT, PURCHASE_ID, REFUNDED_AT, purchaseRecord, type SeedStore } from "./support/store-fixtures";

type SeedRow = Record<string, string | number | null>;

const isoOrNull = (time: Date | null): string | null => (time === null ? null : time.toISOString());

// 결제가 확인되지 않은 기록(settled 0)도 paid_at 은 표에서 비울 수 없어 결제 확인 시각 값을 넣는다.
function rowOf(record: PurchaseRecord): SeedRow {
  return {
    id: record.id,
    product_id: record.product,
    target_id: record.subjectId,
    settled: record.paymentConfirmedAt === null ? 0 : 1,
    paid_at: (record.paymentConfirmedAt ?? CONFIRMED_AT).toISOString(),
    amount: record.amount,
    payment_id: record.paymentKey,
    opened_at: isoOrNull(record.openedAt),
    refunded_at: isoOrNull(record.refundedAt),
    refund_inquiry_at: isoOrNull(record.refundInquiryAt),
    refund_claimed_at: isoOrNull(record.refundClaimedAt),
  };
}

async function insertRow(db: D1Database, row: SeedRow): Promise<void> {
  const columns = Object.keys(row);
  const marks = columns.map(() => "?").join(", ");
  await db
    .prepare(`insert into purchases (${columns.join(", ")}) values (${marks})`)
    .bind(...Object.values(row))
    .run();
}

async function storeWith(rows: readonly SeedRow[]) {
  const db = numberedD1();
  for (const row of rows) {
    await insertRow(db, row);
  }
  return createD1PurchaseStore(db);
}

const seed: SeedStore = (records) => storeWith(records.map(rowOf));

registerOpenCases("D1 저장소", seed);
registerRefundCases("D1 저장소", seed);
registerBackfillCases("D1 저장소", seed);

describe("D1 저장소의 행 읽기", () => {
  // 무료 기간 기록은 amount·payment_id 가 null 이다. paid_at 에 값이 남아 있어도 settled 가 0 이면 결제 확인으로 읽으면 안 된다.
  it("무료 기간 구매를 구매 대상으로 찾으면 금액 0, 빈 결제 키, 결제 확인 시각 null 로 읽는다", async () => {
    const freePeriod = { ...rowOf(purchaseRecord({ paymentConfirmedAt: null })), amount: null, payment_id: null };
    const store = await storeWith([freePeriod]);

    const found = await store.findBySubject("luck-deep", "subject-1");

    expect(found).toEqual(purchaseRecord({ amount: 0, paymentKey: "", paymentConfirmedAt: null }));
  });

  it("상품 칸이 두 상품 밖인 행은 아이디로 찾아도 null 로 읽는다", async () => {
    const otherProduct = {
      ...rowOf(purchaseRecord({ id: "purchase-other", paymentKey: "payment-other" })),
      product_id: "other-product",
    };
    const store = await storeWith([rowOf(purchaseRecord()), otherProduct]);

    const other = await store.findById("purchase-other");
    const premium = await store.findById(PURCHASE_ID);

    expect(other).toBeNull();
    expect(premium).toEqual(purchaseRecord());
  });

  // 두 상품 안의 행을 함께 넣어 목록이 비어서 통과하는 일을 막는다.
  it("상품 칸이 두 상품 밖인 행은 구매 시각 목록에서 빠진다", async () => {
    const otherProduct = {
      ...rowOf(purchaseRecord({ id: "purchase-other", paymentKey: "payment-other" })),
      product_id: "other-product",
    };
    const store = await storeWith([rowOf(purchaseRecord()), otherProduct]);

    const times = await store.listPurchaseTimes();

    expect(times).toEqual([
      { product: "luck-deep", paymentConfirmedAt: CONFIRMED_AT, openedAt: null, refundedAt: null, refundClaimedAt: null },
    ]);
  });
});

// 선점 조건은 갱신 문장의 where 절에 있다. 공유 사례가 확인하지 않는 두 조건을 D1 에서만 따로 확인한다.
describe("D1 저장소의 환불 선점 조건", () => {
  it("결제가 확인되지 않은 구매의 환불을 선점하면 already_refunded 를 돌려주고 구매 기록을 바꾸지 않는다", async () => {
    const unconfirmed = purchaseRecord({ paymentConfirmedAt: null });
    const store = await seed([unconfirmed]);

    const result = await store.claimRefund(PURCHASE_ID, CLAIMED_AT);
    const stored = await store.findById(PURCHASE_ID);

    expect(result).toBe("already_refunded");
    expect(stored).toEqual(unconfirmed);
  });

  // 배포 전에 환불된 구매는 환불 시각만 있고 처리 중 표시가 없다.
  it("환불 시각만 있고 처리 중 표시가 없는 구매의 환불을 선점하면 already_refunded 를 돌려주고 구매 기록을 바꾸지 않는다", async () => {
    const refunded = purchaseRecord({ refundedAt: REFUNDED_AT });
    const store = await seed([refunded]);

    const result = await store.claimRefund(PURCHASE_ID, CLAIMED_AT);
    const stored = await store.findById(PURCHASE_ID);

    expect(result).toBe("already_refunded");
    expect(stored).toEqual(refunded);
  });
});
