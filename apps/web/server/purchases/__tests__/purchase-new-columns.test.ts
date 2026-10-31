import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import { afterEach, describe, expect, it } from "vitest";

import { numberedD1 } from "@/lib/__tests__/numberedD1";
import { createD1PurchaseStore } from "@/server/purchases/d1-purchase-store";
import { createFilePurchaseStore } from "@/server/purchases/file-purchase-store";
import type { PurchaseRecord } from "@/server/purchases/purchase-store";

import { CONFIRMED_AT, PURCHASE_ID, purchaseRecord } from "./support/store-fixtures";

const CHECKED_AT = new Date("2026-11-03T05:00:00.000Z");

// 엑심베이 결제가 확인 전에 한 번 실패 확인된 구매다.
const EXIMBAY_RECORD: PurchaseRecord = purchaseRecord({
  amount: 199,
  currency: "USD",
  payChannel: "eximbay",
  paymentConfirmedAt: null,
  settleFailure: "amount_mismatch",
  settleCheckedAt: CHECKED_AT,
});

const tempDirs: string[] = [];

afterEach(() => {
  for (const dir of tempDirs.splice(0)) {
    rmSync(dir, { recursive: true, force: true });
  }
});

async function d1StoreWith(insertSql: string, values: readonly (string | number | null)[]) {
  const db = numberedD1();
  await db
    .prepare(insertSql)
    .bind(...values)
    .run();
  return createD1PurchaseStore(db);
}

function fileStoreWith(row: Record<string, string | number | boolean | null>) {
  const dir = mkdtempSync(path.join(tmpdir(), "crossfate-new-columns-"));
  tempDirs.push(dir);
  const purchases = { [`${row.productId}:${row.targetId}`]: row };
  writeFileSync(path.join(dir, "store.json"), JSON.stringify({ readings: {}, matches: {}, purchases }), "utf8");
  return createFilePurchaseStore(dir);
}

describe("D1 저장소의 통화·결제 채널 칸 읽기", () => {
  it("칸 넷을 쓰지 않고 넣은 옛 구매는 KRW·domestic 이고 미확인 사유와 시도 시각은 null 로 읽는다", async () => {
    const store = await d1StoreWith(
      "insert into purchases (id, product_id, target_id, settled, paid_at, amount, payment_id) values (?, ?, ?, 1, ?, 4900, 'payment-1')",
      [PURCHASE_ID, "luck-deep", "subject-1", CONFIRMED_AT.toISOString()],
    );

    expect(await store.findById(PURCHASE_ID)).toEqual(purchaseRecord());
  });

  it("칸 넷에 값을 넣은 엑심베이 구매는 그 값 그대로 읽고 시도 시각은 Date 로 읽는다", async () => {
    const store = await d1StoreWith(
      `insert into purchases (id, product_id, target_id, settled, paid_at, amount, payment_id, currency, pay_channel, settle_failure, settle_checked_at)
       values (?, 'luck-deep', 'subject-1', 0, ?, 199, 'payment-1', 'USD', 'eximbay', 'amount_mismatch', ?)`,
      [PURCHASE_ID, CONFIRMED_AT.toISOString(), CHECKED_AT.toISOString()],
    );

    expect(await store.findById(PURCHASE_ID)).toEqual(EXIMBAY_RECORD);
  });
});

describe("파일 저장소의 통화·결제 채널 칸 읽기", () => {
  const baseRow = {
    id: PURCHASE_ID,
    productId: "luck-deep",
    targetId: "subject-1",
    paidAt: CONFIRMED_AT.toISOString(),
    settled: true,
    amount: 4900,
    paymentId: "payment-1",
  };

  it("칸 넷이 없는 옛 구매는 KRW·domestic 이고 미확인 사유와 시도 시각은 null 로 읽는다", async () => {
    const store = fileStoreWith(baseRow);

    expect(await store.findById(PURCHASE_ID)).toEqual(purchaseRecord());
  });

  it("칸 넷에 값을 넣은 엑심베이 구매는 그 값 그대로 읽고 시도 시각은 Date 로 읽는다", async () => {
    const store = fileStoreWith({
      ...baseRow,
      settled: false,
      amount: 199,
      currency: "USD",
      payChannel: "eximbay",
      settleFailure: "amount_mismatch",
      settleCheckedAt: CHECKED_AT.toISOString(),
    });

    expect(await store.findById(PURCHASE_ID)).toEqual(EXIMBAY_RECORD);
  });
});
