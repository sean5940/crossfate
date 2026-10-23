import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { numberedD1 } from "@/lib/__tests__/numberedD1";
import type { D1Database } from "@/lib/db/d1";
import { PERIOD_CONFLICT_CLAUSE, createD1PurchaseStore } from "@/server/purchases/d1-purchase-store";
import { PURCHASES_PERIOD_UNIQUE_INDEX, type PurchaseRecord } from "@/server/purchases/purchase-store";

import { registerBackfillCases } from "./support/backfill-cases";
import { registerMixedProductCases } from "./support/mixed-product-cases";
import { registerOpenCases } from "./support/open-cases";
import { registerPeriodCases } from "./support/period-cases";
import { registerRefundCases } from "./support/refund-cases";
import { CONFIRMED_AT, PURCHASE_ID, purchaseRecord, type SeedStore } from "./support/store-fixtures";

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
    period_key: record.periodKey ?? null,
    viewer_result_id: record.viewerResultId ?? null,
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
registerPeriodCases("D1 저장소", () => seed([]), { seed });
registerMixedProductCases("D1 저장소", seed);

// on conflict 대상이 0006 의 유일 색인과 글자까지 다르면 부분 색인을 충돌 대상으로 잡지 못해 insert 가 던진다.
describe("D1 저장소의 기간 행 충돌 대상", () => {
  it("on conflict 문장이 0006 이관의 유일 색인과 같은 칸·같은 조건이다", () => {
    const migration = readFileSync(fileURLToPath(new URL("../../../migrations/0006_fortune_calendar.sql", import.meta.url)), "utf8");
    const index = new RegExp(`create unique index ${PURCHASES_PERIOD_UNIQUE_INDEX} on purchases (\\(.*\\)) where (.*);`).exec(migration);

    expect(PERIOD_CONFLICT_CLAUSE).toBe(`on conflict ${index?.[1]} where ${index?.[2]} do nothing`);
  });
});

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
