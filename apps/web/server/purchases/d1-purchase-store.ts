/**
 * D1 위의 `PurchaseStore` 구현이다 (ADR-0001 6절 `createD1PurchaseStore`).
 *
 * 조건부 갱신 SQL 은 이 파일에만 둔다. 열 수 있는 조건은 갱신 문장의 where 절로 걸고, 갱신된 행이 없을 때만
 * 다시 읽은 행의 까닭을 `purchase-rules.ts` 로 판정한다.
 * `claimRefund` 이하 다섯 메서드는 아직 스텁이고 돌려주는 기본값은 `getPurchaseStore()` 와 같다.
 * `D1Database` 는 `lib/db/d1.ts` 의 기존 포트를 그대로 쓴다.
 */

import type { D1Database } from "@/lib/db/d1";

import { explainOpenMiss, isPremiumProduct, readStoredTime } from "./purchase-rules";
import type { PurchaseRecord, PurchaseStore } from "./purchase-store";

interface PurchaseRow {
  id: string;
  product_id: string;
  target_id: string;
  settled: number;
  paid_at: string;
  amount: number | null;
  payment_id: string | null;
  opened_at: string | null;
  refunded_at: string | null;
  refund_inquiry_at: string | null;
  refund_claimed_at: string | null;
}

const PURCHASE_COLUMNS =
  "id, product_id, target_id, settled, paid_at, amount, payment_id, opened_at, refunded_at, refund_inquiry_at, refund_claimed_at";

/** 상품 칸이 두 상품 밖인 행은 `PurchaseRecord.product` 타입을 지킬 수 없어 null 로 읽는다. */
function toRecord(row: PurchaseRow | null): PurchaseRecord | null {
  if (row === null || !isPremiumProduct(row.product_id)) {
    return null;
  }
  return {
    id: row.id,
    product: row.product_id,
    subjectId: row.target_id,
    amount: row.amount ?? 0,
    paymentKey: row.payment_id ?? "",
    paymentConfirmedAt: row.settled === 1 ? readStoredTime(row.paid_at) : null,
    openedAt: readStoredTime(row.opened_at),
    refundedAt: readStoredTime(row.refunded_at),
    refundInquiryAt: readStoredTime(row.refund_inquiry_at),
    refundClaimedAt: readStoredTime(row.refund_claimed_at),
  };
}

export function createD1PurchaseStore(db: D1Database): PurchaseStore {
  async function findById(purchaseId: string): Promise<PurchaseRecord | null> {
    const row = await db
      .prepare(`select ${PURCHASE_COLUMNS} from purchases where id = ?1`)
      .bind(purchaseId)
      .first<PurchaseRow>();
    return toRecord(row);
  }

  return {
    findBySubject: async (product, subjectId) => {
      const row = await db
        .prepare(`select ${PURCHASE_COLUMNS} from purchases where product_id = ?1 and target_id = ?2`)
        .bind(product, subjectId)
        .first<PurchaseRow>();
      return toRecord(row);
    },
    findById,
    markOpened: async (purchaseId, now) => {
      // 앞에 읽기 문장을 두지 않는다. 동시에 온 요청이 이 갱신 문장 하나에서 갈려야 열람 시각이 하나로 남는다.
      const updated = await db
        .prepare(
          "update purchases set opened_at = ?1 where id = ?2 and settled = 1 and refunded_at is null and refund_claimed_at is null and opened_at is null returning opened_at",
        )
        .bind(now.toISOString(), purchaseId)
        .first<{ opened_at: string }>();
      if (updated !== null) {
        return { result: "opened", openedAt: new Date(updated.opened_at) };
      }
      const miss = explainOpenMiss(await findById(purchaseId));
      if (miss === null) {
        // 갱신하지 못했는데 다시 읽으니 열 수 있는 상태다. 두 문장 사이에 다른 요청이 상태를 바꾼 것이라
        // 던져서 저장 실패로 알린다. 사용자가 다시 누르면 열린다.
        throw new Error(`구매 ${purchaseId} 의 열람 시각을 쓰지 못했는데 다시 읽으니 열 수 있는 상태입니다`);
      }
      return miss;
    },
    claimRefund: async () => "already_refunded",
    completeRefund: async () => undefined,
    releaseRefundClaim: async () => undefined,
    backfillOpenedAt: async () => ({ updated: 0 }),
    listPurchaseTimes: async () => [],
  };
}
