import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import { afterEach, describe, expect, it } from "vitest";

import { createFilePurchaseStore } from "@/server/purchases/file-purchase-store";
import type { PurchaseRecord } from "@/server/purchases/purchase-store";

import { registerBackfillCases } from "./support/backfill-cases";
import { registerOpenCases } from "./support/open-cases";
import { registerRefundCases } from "./support/refund-cases";
import {
  CLAIMED_AT,
  CONFIRMED_AT,
  PURCHASE_ID,
  REFUNDED_AT,
  purchaseRecord,
  type SeedStore,
} from "./support/store-fixtures";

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
  };
}

async function storeWith(rows: readonly FileRow[]) {
  const dir = mkdtempSync(path.join(tmpdir(), "crossfate-file-purchase-"));
  tempDirs.push(dir);
  const purchases = Object.fromEntries(rows.map((row) => [`${row.productId}:${row.targetId}`, row]));
  writeFileSync(path.join(dir, "store.json"), JSON.stringify({ readings: {}, matches: {}, purchases }, null, 2), "utf8");
  return createFilePurchaseStore(dir);
}

const seed: SeedStore = (records) => storeWith(records.map(rowOf));

registerOpenCases("파일 저장소", seed);
registerRefundCases("파일 저장소", seed);
registerBackfillCases("파일 저장소", seed);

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

// D1 저장소 시험 파일의 같은 이름 사례와 같은 기대값이다. 세 구현이 같은 판정을 내는지 본다.
describe("파일 저장소의 환불 선점 조건", () => {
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
