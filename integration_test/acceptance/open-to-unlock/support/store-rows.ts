/**
 * 배포 때 채우기 시험과 저장소 조건부 갱신 시험이 함께 쓰는 구매 행이다.
 *
 * 배포 시각 D 는 C 에서 30일 뒤이고 동작 기준 시각 T 는 D 에서 2일 뒤다.
 * 채우기 시험은 여섯 행(a·b·c·d·e·h)을 메모리 저장소에 넣는다.
 *   a  luck-deep 결제 확인 C. 금액 100원이라 테스트 결제와 같은 꼴이다.
 *   b  match-deep 결제 확인 D 1시간 전. 금액 9900원이라 실구매와 같은 꼴이다.
 *   c  결제 확인 전(settled 0)이다. paid_at 은 D 보다 앞이라 settled 를 안 보면 채워진다.
 *   d  결제 확인 C 에 C 1시간 뒤 열었다. 새 시각 칸이 필요한 유일한 행이다.
 *   e  결제 확인 D 1분 뒤다.
 *   h  결제 확인 정확히 D 다. 채우기 조건이 D 보다 앞선 결제만 세므로 채우지 않는다.
 * 저장소 시험은 여기에 열기 전 구매 넷(p1~p4)을 더한다. 넷은 결제 확인이 D 1일 뒤라 채우기 대상이 아니다.
 *
 * D1 에만 더 들어가는 행이 둘 있다.
 *   f  상품 칸이 luck-deep·match-deep 밖이다. 채우기가 상품으로 거르는지 본다.
 *   g  paid_at 이 +09:00 오프셋 문자열이다. 따로 만든 DB 에 이 행 하나만 넣어 시각 비교가
 *      문자열이 아니라 시각으로 되는지 본다. 배포 시각 D' 는 g 의 결제 확인보다 30분 뒤다.
 *
 * 구매 id 와 결제 아이디(payment_id)와 (product_id, target_id) 짝은 행마다 다르다. 표의 유일 제약을 피하려는 것이다.
 * 행마다 amount 와 payment_id 를 채운다. 결제 확인 전 행도 같다. 읽을 때 빈 값을 바꾸는 규칙이 두 구현에서 갈라져도
 * 이 시드는 영향을 받지 않는다.
 *
 * 파일 저장소 시드는 `<dir>/store.json` 의 `purchases` 객체에 직접 쓴다. 키는 `상품:대상` 이고 값은 기존 `Purchase`
 * 모양에 새 시각 칸 `openedAt`·`refundClaimedAt`·`refundInquiryAt` 을 더한 것이다. 파일 이름과 새 칸 이름은 가정이다.
 * 구현 task 가 다르게 정하면 `STORE_FILE_NAME` 과 `fileRowOf` 만 고친다.
 * D1 시드의 새 칸(opened_at·refund_claimed_at·refund_inquiry_at)은 0005 이관이 더한다. 이관 전에는 새 칸이 필요한
 * 행을 넣는 순간 던진다. `legacyColumnsOnly` 를 주면 그런 행을 건너뛴다.
 *
 * apps/web 의 타입은 `import type` 으로만 가져온다.
 */

import { writeFileSync } from "node:fs";
import path from "node:path";

import type { D1Database } from "@/lib/db/d1";
import type { PremiumProduct, PurchaseRecord } from "@/server/purchases/purchase-store";

import { makePurchaseRecord } from "./purchase-rows";
import { insertPurchaseRow } from "./sqlite";
import { C, plus } from "./times";

export const D = plus(C, { days: 30 });
export const T = plus(D, { days: 2 });
/** 오프셋 행(g)의 배포 시각이다. g 의 결제 확인은 이 시각보다 30분 앞선다. */
export const D_PRIME = new Date("2026-12-02T01:00:00Z");

export const OFFSET_PAID_AT = "2026-12-02T09:30:00+09:00";
export const OTHER_PRODUCT_ID = "other-product";
export const STORE_FILE_NAME = "store.json";

export type RowKey = "a" | "b" | "c" | "d" | "e" | "h" | "p1" | "p2" | "p3" | "p4";

function rowOf(key: string, product: PremiumProduct, subjectId: string, overrides: Partial<PurchaseRecord> = {}): PurchaseRecord {
  return makePurchaseRecord({ id: `purchase-${key}`, product, subjectId, paymentKey: `payment-${key}`, ...overrides });
}

const afterDeploy = plus(D, { days: 1 });

export const STORE_ROWS: Record<RowKey, PurchaseRecord> = {
  a: rowOf("a", "luck-deep", "luck-subject-a", { amount: 100, paymentConfirmedAt: C }),
  b: rowOf("b", "match-deep", "match-subject-a", { amount: 9900, paymentConfirmedAt: plus(D, { hours: -1 }) }),
  c: rowOf("c", "luck-deep", "luck-subject-b", { paymentConfirmedAt: null }),
  d: rowOf("d", "luck-deep", "luck-subject-c", { paymentConfirmedAt: C, openedAt: plus(C, { hours: 1 }) }),
  e: rowOf("e", "match-deep", "match-subject-b", { paymentConfirmedAt: plus(D, { minutes: 1 }) }),
  h: rowOf("h", "luck-deep", "luck-subject-h", { paymentConfirmedAt: D }),
  p1: rowOf("p1", "luck-deep", "luck-subject-p1", { paymentConfirmedAt: afterDeploy }),
  p2: rowOf("p2", "luck-deep", "luck-subject-p2", { paymentConfirmedAt: afterDeploy }),
  p3: rowOf("p3", "luck-deep", "luck-subject-p3", { paymentConfirmedAt: afterDeploy }),
  p4: rowOf("p4", "luck-deep", "luck-subject-p4", { paymentConfirmedAt: afterDeploy }),
};

export const ROW_KEYS = Object.keys(STORE_ROWS) as RowKey[];

type D1Row = Record<string, string | number | null>;

export const OTHER_PRODUCT_ROW_ID = "purchase-f";

const OTHER_PRODUCT_ROW: D1Row = {
  id: OTHER_PRODUCT_ROW_ID,
  product_id: OTHER_PRODUCT_ID,
  target_id: "other-subject",
  settled: 1,
  paid_at: C.toISOString(),
  amount: 9900,
  payment_id: "payment-f",
};

export const OFFSET_ROW_ID = "purchase-g";

const OFFSET_ROW: D1Row = {
  id: OFFSET_ROW_ID,
  product_id: "luck-deep",
  target_id: "luck-subject-g",
  settled: 1,
  paid_at: OFFSET_PAID_AT,
  amount: 9900,
  payment_id: "payment-g",
};

const isoOrNull = (date: Date | null): string | null => (date === null ? null : date.toISOString());

function needsNewColumns(record: PurchaseRecord): boolean {
  return record.openedAt !== null || record.refundInquiryAt !== null || record.refundClaimedAt !== null;
}

function d1RowOf(record: PurchaseRecord): D1Row {
  const row: D1Row = {
    id: record.id,
    product_id: record.product,
    target_id: record.subjectId,
    settled: record.paymentConfirmedAt === null ? 0 : 1,
    paid_at: (record.paymentConfirmedAt ?? C).toISOString(),
    amount: record.amount,
    payment_id: record.paymentKey,
  };
  if (record.refundedAt !== null) row.refunded_at = record.refundedAt.toISOString();
  if (record.openedAt !== null) row.opened_at = record.openedAt.toISOString();
  if (record.refundInquiryAt !== null) row.refund_inquiry_at = record.refundInquiryAt.toISOString();
  if (record.refundClaimedAt !== null) row.refund_claimed_at = record.refundClaimedAt.toISOString();
  return row;
}

function fileRowOf(record: PurchaseRecord) {
  return {
    id: record.id,
    productId: record.product,
    targetId: record.subjectId,
    transactionId: null,
    paidAt: (record.paymentConfirmedAt ?? C).toISOString(),
    settled: record.paymentConfirmedAt !== null,
    amount: record.amount,
    paymentId: record.paymentKey,
    refundedAt: isoOrNull(record.refundedAt),
    consentedAt: null,
    openedAt: isoOrNull(record.openedAt),
    refundClaimedAt: isoOrNull(record.refundClaimedAt),
    refundInquiryAt: isoOrNull(record.refundInquiryAt),
  };
}

/**
 * 열 개 행과 f 를 D1 에 넣고 넣은 구매 id 를 순서대로 돌려준다. 시드는 감싸지 않은 D1(`raw`)에 넣어 쓰기 기록에 안 섞이게 한다.
 * 새 칸이 필요한 행(d)을 0005 이관 전에 넣으면 던진다.
 */
export async function seedD1Rows(d1: D1Database, options: { legacyColumnsOnly?: boolean } = {}): Promise<string[]> {
  const inserted: string[] = [];
  for (const record of Object.values(STORE_ROWS)) {
    if (options.legacyColumnsOnly === true && needsNewColumns(record)) continue;
    await insertPurchaseRow(d1, d1RowOf(record));
    inserted.push(record.id);
  }
  await insertPurchaseRow(d1, OTHER_PRODUCT_ROW);
  inserted.push(OTHER_PRODUCT_ROW_ID);
  return inserted;
}

/** 따로 만든 DB 에 오프셋 꼴 `paid_at` 을 가진 행 g 하나를 넣는다. */
export async function seedOffsetRow(d1: D1Database): Promise<void> {
  await insertPurchaseRow(d1, OFFSET_ROW);
}

/** 열 개 행을 `<dir>/store.json` 에 쓴다. f 와 g 는 파일 저장소 시험에 없다. */
export function seedFileRows(dir: string): void {
  const purchases: Record<string, ReturnType<typeof fileRowOf>> = {};
  for (const record of Object.values(STORE_ROWS)) purchases[`${record.product}:${record.subjectId}`] = fileRowOf(record);
  writeFileSync(path.join(dir, STORE_FILE_NAME), JSON.stringify({ readings: {}, matches: {}, purchases }, null, 2), "utf8");
}
