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

// 0006 이 표 제약 unique(product_id, target_id) 를 부분 유일 색인으로 바꿨다. 충돌 대상이 그 색인과 맞지 않으면 문장이 던진다.
describe("D1 저장소의 createPending 충돌 대상", () => {
  const STARTED_AT = new Date("2026-11-03T00:00:00.000Z");
  const pending = (paymentKey: string) =>
    ({ product: "luck-deep", subjectId: "r-1", paymentKey, payChannel: "eximbay", currency: "USD", amount: 199 }) as const;

  it("같은 대상에 결제 시작 두 번이 동시에 와도 구매 행은 하나만 남고 두 호출이 같은 id 를 돌려준다", async () => {
    const db = numberedD1();
    const store = createD1PurchaseStore(db);

    const [first, second] = await Promise.all([
      store.createPending(pending("pay-a"), STARTED_AT),
      store.createPending(pending("pay-b"), STARTED_AT),
    ]);
    const rows = await db
      .prepare("select id, payment_id from purchases where product_id = 'luck-deep' and target_id = 'r-1'")
      .run<{ id: string; payment_id: string }>();

    expect(rows.results).toEqual([{ id: first.id, payment_id: "pay-b" }]);
    expect(second.id).toBe(first.id);
  });

  it("같은 대상의 기간 상품 행이 있어도 결제 시작은 그 행과 부딪히지 않고 따로 한 행을 만든다", async () => {
    const db = numberedD1();
    const store = createD1PurchaseStore(db);
    await store.createPendingPeriodPurchase({
      product: "week-deep",
      subjectId: "r-1",
      periodKey: "2026-W45",
      viewerResultId: null,
      amount: 2900,
      startedAt: STARTED_AT,
    });

    const created = await store.createPending(pending("pay-a"), STARTED_AT);

    expect(await store.findBySubject("luck-deep", "r-1")).toMatchObject({ id: created.id, payChannel: "eximbay", currency: "USD" });
  });
});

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
