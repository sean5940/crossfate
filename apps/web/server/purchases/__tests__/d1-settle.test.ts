import { describe, expect, it } from "vitest";

import { numberedD1 } from "@/lib/__tests__/numberedD1";
import type { D1Database } from "@/lib/db/d1";
import { createD1PurchaseStore } from "@/server/purchases/d1-purchase-store";
import type { PurchaseRecord } from "@/server/purchases/purchase-store";

import { registerSettleCases } from "./support/settle-cases";
import { CONFIRMED_AT, PURCHASE_ID, purchaseRecord, type SeedStore } from "./support/store-fixtures";

const isoOrNull = (time: Date | null): string | null => (time === null ? null : time.toISOString());

// 결제가 확인되지 않은 기록도 paid_at 은 표에서 비울 수 없어 기준 시각을 넣는다.
async function insertRecord(db: D1Database, record: PurchaseRecord): Promise<void> {
  await db
    .prepare(
      "insert into purchases (id, product_id, target_id, settled, paid_at, amount, payment_id, opened_at, refunded_at, refund_inquiry_at, refund_claimed_at, currency, pay_channel, settle_failure, settle_checked_at) values (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14, ?15)",
    )
    .bind(
      record.id,
      record.product,
      record.subjectId,
      record.paymentConfirmedAt === null ? 0 : 1,
      (record.paymentConfirmedAt ?? CONFIRMED_AT).toISOString(),
      record.amount,
      record.paymentKey,
      isoOrNull(record.openedAt),
      isoOrNull(record.refundedAt),
      isoOrNull(record.refundInquiryAt),
      isoOrNull(record.refundClaimedAt),
      record.currency,
      record.payChannel,
      record.settleFailure,
      isoOrNull(record.settleCheckedAt),
    )
    .run();
}

async function storeWith(records: readonly PurchaseRecord[]) {
  const db = numberedD1();
  for (const record of records) {
    await insertRecord(db, record);
  }
  return createD1PurchaseStore(db);
}

const seed: SeedStore = (records) => storeWith(records);

registerSettleCases("D1 저장소", seed);

describe("D1 저장소의 markSettled 갱신 조건", () => {
  const PAID_AT = new Date("2026-11-03T01:00:00.000Z");

  it("같은 구매에 결제 키 둘이 차례로 오면 맞는 쪽만 결제 확인이 되고 틀린 쪽은 payment_mismatch 로 거절된다", async () => {
    const store = await seed([
      purchaseRecord({ paymentKey: "pay-ok", paymentConfirmedAt: null, currency: "USD", payChannel: "eximbay" }),
    ]);

    const wrong = await store.markSettled(PURCHASE_ID, "pay-wrong", PAID_AT, "eximbay");
    const right = await store.markSettled(PURCHASE_ID, "pay-ok", PAID_AT, "eximbay");

    expect(wrong).toEqual({ result: "not_settled", reason: "payment_mismatch" });
    expect(right).toEqual({ result: "settled", paidAt: PAID_AT });
  });

  it("결제 확인 전 국내 구매에 결제 키가 맞는 markSettled 가 와도 결제 확인이 되지 않는다", async () => {
    const store = await seed([
      purchaseRecord({ paymentKey: "pay-1", paymentConfirmedAt: null, currency: "KRW", payChannel: "domestic" }),
    ]);

    await store.markSettled(PURCHASE_ID, "pay-1", PAID_AT, "eximbay");
    const stored = await store.findById(PURCHASE_ID);

    expect(stored?.paymentConfirmedAt).toBeNull();
  });
});
