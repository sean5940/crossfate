import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import { afterEach, describe, expect, it, vi } from "vitest";

import { createFilePurchaseStore } from "@/server/purchases/file-purchase-store";
import type { PurchaseRecord } from "@/server/purchases/purchase-store";

import { registerBackfillCases } from "./support/backfill-cases";
import { registerMixedProductCases } from "./support/mixed-product-cases";
import { registerOpenCases } from "./support/open-cases";
import { registerPeriodCases } from "./support/period-cases";
import { registerRefundCases } from "./support/refund-cases";
import { CONFIRMED_AT, PURCHASE_ID, purchaseRecord, type SeedStore } from "./support/store-fixtures";

type FileRow = Record<string, string | number | boolean | null>;

const tempDirs: string[] = [];

afterEach(() => {
  for (const dir of tempDirs.splice(0)) {
    rmSync(dir, { recursive: true, force: true });
  }
});

const isoOrNull = (time: Date | null): string | null => (time === null ? null : time.toISOString());

// 새 시각 칸 셋이 생기기 전에 저장한 구매 행의 꼴이다.
// 결제가 확인되지 않은 기록(settled false)도 paidAt 은 비울 수 없어 결제 확인 시각 값을 넣는다.
function legacyRowOf(record: PurchaseRecord): FileRow {
  return {
    id: record.id,
    productId: record.product,
    targetId: record.subjectId,
    transactionId: null,
    paidAt: (record.paymentConfirmedAt ?? CONFIRMED_AT).toISOString(),
    settled: record.paymentConfirmedAt !== null,
    amount: record.amount,
    paymentId: record.paymentKey,
    refundedAt: isoOrNull(record.refundedAt),
    consentedAt: null,
  };
}

function rowOf(record: PurchaseRecord): FileRow {
  return {
    ...legacyRowOf(record),
    openedAt: isoOrNull(record.openedAt),
    refundClaimedAt: isoOrNull(record.refundClaimedAt),
    refundInquiryAt: isoOrNull(record.refundInquiryAt),
    periodKey: record.periodKey ?? null,
    viewerResultId: record.viewerResultId ?? null,
  };
}

// 기간 상품 행은 `period:<구매 id>` 키로, 나머지 행은 `<상품>:<대상>` 키로 넣는다.
function keyOfRow(row: FileRow): string {
  return row.periodKey === undefined || row.periodKey === null ? `${row.productId}:${row.targetId}` : `period:${row.id}`;
}

function newTempDir(): string {
  const dir = mkdtempSync(path.join(tmpdir(), "crossfate-file-purchase-"));
  tempDirs.push(dir);
  return dir;
}

function writeStore(dir: string, rows: readonly FileRow[]): void {
  const purchases = Object.fromEntries(rows.map((row) => [keyOfRow(row), row]));
  writeFileSync(path.join(dir, "store.json"), JSON.stringify({ readings: {}, matches: {}, purchases }, null, 2), "utf8");
}

async function storeWith(rows: readonly FileRow[]) {
  const dir = newTempDir();
  writeStore(dir, rows);
  return createFilePurchaseStore(dir);
}

const seed: SeedStore = (records) => storeWith(records.map(rowOf));

registerOpenCases("파일 저장소", seed);
registerRefundCases("파일 저장소", seed);
registerBackfillCases("파일 저장소", seed);
registerPeriodCases("파일 저장소", () => seed([]), { seed });
registerMixedProductCases("파일 저장소", seed);

describe("파일 저장소의 기간 행 저장 꼴", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.resetModules();
  });

  it("기간 행은 store.json 의 period:<구매 id> 키에 담기고 해설 스냅숏은 별도 파일에 담긴다", async () => {
    const dir = newTempDir();
    const store = createFilePurchaseStore(dir);

    const { purchase } = await store.createPendingPeriodPurchase({
      product: "week-deep",
      subjectId: "match-1",
      periodKey: "2026-10-12",
      viewerResultId: null,
      amount: 1000,
      startedAt: CONFIRMED_AT,
    });
    await store.putDeepSnapshot(purchase.id, "해설", CONFIRMED_AT);

    const stored = JSON.parse(readFileSync(path.join(dir, "store.json"), "utf8")) as { purchases: Record<string, FileRow> };
    const snapshots = JSON.parse(readFileSync(path.join(dir, "period-deep-snapshots.json"), "utf8")) as Record<string, unknown>;
    expect(Object.keys(stored.purchases)).toEqual([`period:${purchase.id}`]);
    expect(Object.keys(snapshots)).toEqual([purchase.id]);
    expect(Object.keys(stored)).toEqual(["purchases"]);
  });

  // lib/db/file.ts 는 읽을 때 모르는 칸을 `...p` 로 남기고 되쓸 때 최상위를 readings·matches·purchases 로 다시 만든다.
  it("lib/db/file.ts 가 store.json 을 읽고 되써도 기간 행의 칸과 스냅숏은 그대로 읽힌다", async () => {
    const cwd = newTempDir();
    const dir = path.join(cwd, ".data");
    mkdirSync(dir);
    const store = createFilePurchaseStore(dir);
    const { purchase } = await store.createPendingPeriodPurchase({
      product: "group-deep",
      subjectId: "group-1",
      periodKey: "2027",
      viewerResultId: "result-a",
      amount: 3000,
      startedAt: CONFIRMED_AT,
    });
    await store.putDeepSnapshot(purchase.id, "해설", CONFIRMED_AT);
    vi.spyOn(process, "cwd").mockReturnValue(cwd);
    const { fileStore } = await import("@/lib/db/file");

    // 다른 상품 구매를 기록하면 파일 전체를 읽고 되쓴다.
    await fileStore().recordPurchase("luck-deep", "subject-9", null, false);

    expect(await store.findById(purchase.id)).toEqual(purchase);
    expect(await store.getDeepSnapshot(purchase.id)).toBe("해설");
  });
});

describe("파일 저장소의 행 읽기", () => {
  it("새 시각 칸이 없는 옛 구매는 열람·환불 처리 중·문의 접수 시각을 null 로 읽는다", async () => {
    const store = await storeWith([legacyRowOf(purchaseRecord())]);

    const found = await store.findById(PURCHASE_ID);

    expect(found).toEqual(purchaseRecord());
  });

  // 무료 기간 기록은 amount·paymentId 가 null 이다. paidAt 에 값이 남아 있어도 settled 가 false 면 결제 확인으로 읽으면 안 된다.
  it("무료 기간 구매를 구매 대상으로 찾으면 금액 0, 빈 결제 키, 결제 확인 시각 null 로 읽는다", async () => {
    const freePeriod = { ...rowOf(purchaseRecord({ paymentConfirmedAt: null })), amount: null, paymentId: null };
    const store = await storeWith([freePeriod]);

    const found = await store.findBySubject("luck-deep", "subject-1");

    expect(found).toEqual(purchaseRecord({ amount: 0, paymentKey: "", paymentConfirmedAt: null }));
  });

  it("상품 칸이 두 상품 밖인 행은 아이디로 찾아도 null 로 읽는다", async () => {
    const otherProduct = {
      ...rowOf(purchaseRecord({ id: "purchase-other", paymentKey: "payment-other" })),
      productId: "other-product",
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
      productId: "other-product",
    };
    const store = await storeWith([rowOf(purchaseRecord()), otherProduct]);

    const times = await store.listPurchaseTimes();

    expect(times).toEqual([
      { product: "luck-deep", paymentConfirmedAt: CONFIRMED_AT, openedAt: null, refundedAt: null, refundClaimedAt: null },
    ]);
  });
});
