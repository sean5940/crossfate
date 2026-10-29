import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import { afterEach, describe, expect, it } from "vitest";

import { createFilePurchaseStore } from "@/server/purchases/file-purchase-store";
import type { PurchaseRecord } from "@/server/purchases/purchase-store";

import { registerSettleCases } from "./support/settle-cases";
import { CONFIRMED_AT, PURCHASE_ID, purchaseRecord, type SeedStore } from "./support/store-fixtures";

type FileRow = Record<string, string | number | boolean | null>;

const tempDirs: string[] = [];

afterEach(() => {
  for (const dir of tempDirs.splice(0)) {
    rmSync(dir, { recursive: true, force: true });
  }
});

const isoOrNull = (time: Date | null): string | null => (time === null ? null : time.toISOString());

function rowOf(record: PurchaseRecord): FileRow {
  return {
    id: record.id,
    productId: record.product,
    targetId: record.subjectId,
    paidAt: (record.paymentConfirmedAt ?? CONFIRMED_AT).toISOString(),
    settled: record.paymentConfirmedAt !== null,
    amount: record.amount,
    paymentId: record.paymentKey,
    refundedAt: isoOrNull(record.refundedAt),
    openedAt: isoOrNull(record.openedAt),
    refundClaimedAt: isoOrNull(record.refundClaimedAt),
    refundInquiryAt: isoOrNull(record.refundInquiryAt),
    currency: record.currency,
    payChannel: record.payChannel,
    settleFailure: record.settleFailure,
    settleCheckedAt: isoOrNull(record.settleCheckedAt),
  };
}

function newDir(rows: readonly FileRow[], extra: Record<string, unknown> = {}): string {
  const dir = mkdtempSync(path.join(tmpdir(), "crossfate-file-settle-"));
  tempDirs.push(dir);
  const purchases = Object.fromEntries(rows.map((row) => [`${row.productId}:${row.targetId}`, row]));
  writeFileSync(path.join(dir, "store.json"), JSON.stringify({ readings: {}, matches: {}, ...extra, purchases }, null, 2), "utf8");
  return dir;
}

const seed: SeedStore = async (records) => createFilePurchaseStore(newDir(records.map(rowOf)));

registerSettleCases("파일 저장소", seed);

describe("파일 저장소의 결제 확인 쓰기", () => {
  const PAID_AT = new Date("2026-11-03T01:00:00.000Z");

  it("칸이 없는 옛 국내 구매에 markSettled 를 하면 wrong_channel 이고 파일 내용이 그대로다", async () => {
    const legacy: FileRow = {
      id: PURCHASE_ID,
      productId: "luck-deep",
      targetId: "subject-1",
      paidAt: CONFIRMED_AT.toISOString(),
      settled: false,
      amount: 4900,
      paymentId: "pay-legacy",
    };
    const dir = newDir([legacy]);
    const before = readFileSync(path.join(dir, "store.json"), "utf8");
    const store = createFilePurchaseStore(dir);

    const result = await store.markSettled(PURCHASE_ID, "pay-legacy", PAID_AT, "eximbay");

    expect(result).toEqual({ result: "not_settled", reason: "wrong_channel" });
    expect(readFileSync(path.join(dir, "store.json"), "utf8")).toBe(before);
  });

  it("결제 확인을 쓴 뒤에도 파일에 있던 해설 자료가 그대로 남는다", async () => {
    const pending = rowOf(
      purchaseRecord({ paymentKey: "pay-1", paymentConfirmedAt: null, currency: "USD", payChannel: "eximbay" }),
    );
    const dir = newDir([pending], { readings: { r1: { name: "보존" } } });
    const store = createFilePurchaseStore(dir);

    await store.markSettled(PURCHASE_ID, "pay-1", PAID_AT, "eximbay");
    const saved = JSON.parse(readFileSync(path.join(dir, "store.json"), "utf8")) as { readings: unknown };

    expect(saved.readings).toEqual({ r1: { name: "보존" } });
  });
});
