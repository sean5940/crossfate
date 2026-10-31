/**
 * D1 위의 `PurchaseStore` 구현이다 (ADR-0001 6절 `createD1PurchaseStore`).
 *
 * 조건부 갱신 SQL 은 이 파일에만 둔다. 열 수 있는 조건은 갱신 문장의 where 절로 걸고, 갱신된 행이 없을 때만
 * 다시 읽은 행의 까닭을 `purchase-rules.ts` 로 판정한다. 환불 선점도 같은 방식이다.
 * 환불 마무리, 선점 해제, 열람 시각 채우기는 갱신 문장 하나로 끝나고 구매 시각 목록은 읽기 문장 하나로 끝난다.
 * `D1Database` 는 `lib/db/d1.ts` 의 기존 포트를 그대로 쓴다.
 */

import type { D1Database } from "@/lib/db/d1";
import type { Currency, PayChannel } from "@/server/payment/channel";

import {
  explainClaimMiss,
  explainOpenMiss,
  explainSettleMiss,
  isStoredProduct,
  newPurchaseId,
  pickPeriodPurchase,
  readStoredTime,
} from "./purchase-rules";
import type { PremiumProduct, PurchaseRecord, PurchaseStore, SettleFailure } from "./purchase-store";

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
  period_key: string | null;
  viewer_result_id: string | null;
  currency: Currency;
  pay_channel: PayChannel;
  settle_failure: SettleFailure | null;
  settle_checked_at: string | null;
}

/** `listPurchaseTimes` 는 where 절로 두 상품 행만 읽으므로 상품 칸을 `PremiumProduct` 로 적는다. */
interface PurchaseTimesRow {
  product_id: PremiumProduct;
  settled: number;
  paid_at: string;
  opened_at: string | null;
  refunded_at: string | null;
  refund_claimed_at: string | null;
}

const PURCHASE_COLUMNS =
  "id, product_id, target_id, settled, paid_at, amount, payment_id, opened_at, refunded_at, refund_inquiry_at, refund_claimed_at, period_key, viewer_result_id, currency, pay_channel, settle_failure, settle_checked_at";

/**
 * 기간 행을 만들 때 걸 충돌 대상이다. `migrations/0006` 의 `purchases_period_uq` 와 칸·순서·조건이 글자까지 같아야
 * 부분 색인을 충돌 대상으로 삼는다. 시험이 이관 파일과 글자를 견준다.
 */
export const PERIOD_CONFLICT_CLAUSE = `${periodConflictTarget()} do nothing`;

/**
 * `purchases_period_uq` 를 충돌 대상으로 삼는 `on conflict (...) where ...` 앞부분이다.
 * 0006 이 표 제약 `unique (product_id, target_id)` 를 없애 `on conflict(product_id, target_id)` 는 던진다.
 * luck-deep·match-deep 행은 기간 칸 둘이 null 이라 색인의 `period_key is null` 조건에 걸려 같은 (상품, 대상)이 한 행이다.
 * 그래서 결제 시작(`createPending`)도 이 충돌 대상으로 문장 하나에서 넣기와 덮어쓰기를 가른다.
 */
function periodConflictTarget(): string {
  return "on conflict (product_id, target_id, coalesce(period_key, ''), coalesce(viewer_result_id, '')) where period_key is null or refunded_at is null";
}

/**
 * 기간 행 목록의 정렬이다. 기간 키 내림차순, 같은 기간은 `paid_at` 오름차순이다(`comparePeriodRows` 와 같다).
 * `paid_at` 까지 같으면 넣은 차례(`rowid`)로 둔다. 메모리·파일 구현의 안정 정렬과 같은 순서가 된다.
 */
const PERIOD_ORDER = "order by period_key desc, julianday(paid_at) asc, rowid asc";

/** 상품 칸이 다섯 상품 밖인 행은 `PurchaseRecord.product` 타입을 지킬 수 없어 null 로 읽는다. */
function toRecord(row: PurchaseRow | null): PurchaseRecord | null {
  if (row === null || !isStoredProduct(row.product_id)) {
    return null;
  }
  return {
    // luck-deep·match-deep 행은 두 칸이 비어 있어 칸 자체를 두지 않는다.
    ...(row.period_key === null && row.viewer_result_id === null
      ? {}
      : { periodKey: row.period_key, viewerResultId: row.viewer_result_id }),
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
    currency: row.currency,
    payChannel: row.pay_channel,
    settleFailure: row.settle_failure,
    settleCheckedAt: readStoredTime(row.settle_checked_at),
  };
}

export function createD1PurchaseStore(db: D1Database): PurchaseStore {
  async function readRecords(sql: string, ...values: string[]): Promise<PurchaseRecord[]> {
    const { results } = await db
      .prepare(sql)
      .bind(...values)
      .run<PurchaseRow>();
    return results.flatMap((row) => toRecord(row) ?? []);
  }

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
    findByPaymentKey: async (paymentKey) => {
      if (paymentKey === "") return null;
      const row = await db
        .prepare(`select ${PURCHASE_COLUMNS} from purchases where payment_id = ?1`)
        .bind(paymentKey)
        .first<PurchaseRow>();
      return toRecord(row);
    },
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
    claimRefund: async (purchaseId, claimedAt) => {
      const updated = await db
        .prepare(
          "update purchases set refund_claimed_at = ?1 where id = ?2 and settled = 1 and opened_at is null and refunded_at is null and refund_claimed_at is null returning refund_claimed_at",
        )
        .bind(claimedAt.toISOString(), purchaseId)
        .first<{ refund_claimed_at: string }>();
      if (updated !== null) {
        return "claimed";
      }
      const miss = explainClaimMiss(await findById(purchaseId));
      if (miss === null) {
        // markOpened 와 같다. 두 문장 사이에 다른 요청이 상태를 바꾼 것이라 던져서 저장 실패로 알린다.
        throw new Error(`구매 ${purchaseId} 의 환불 처리 중 표시를 쓰지 못했는데 다시 읽으니 선점할 수 있는 상태입니다`);
      }
      return miss;
    },
    completeRefund: async (purchaseId, refundedAt, inquiryAt) => {
      const { meta } = await db
        .prepare(
          "update purchases set refunded_at = ?1, refund_inquiry_at = ?2 where id = ?3 and refund_claimed_at is not null",
        )
        .bind(refundedAt.toISOString(), inquiryAt.toISOString(), purchaseId)
        .run();
      if (meta.changes === 0) {
        throw new Error(`구매 ${purchaseId} 에 환불 처리 중 표시가 없어 환불을 마무리하지 못했습니다`);
      }
    },
    releaseRefundClaim: async (purchaseId) => {
      await db.prepare("update purchases set refund_claimed_at = null where id = ?1").bind(purchaseId).run();
    },
    backfillOpenedAt: async (deployedAt) => {
      // paid_at 은 오프셋 꼴일 수 있어 문자열이 아니라 julianday 로 시각을 견준다.
      const { meta } = await db
        .prepare(
          "update purchases set opened_at = ?1 where settled = 1 and opened_at is null and product_id in ('luck-deep', 'match-deep') and julianday(paid_at) < julianday(?1)",
        )
        .bind(deployedAt.toISOString())
        .run();
      return { updated: meta.changes };
    },
    listPurchaseTimes: async () => {
      const { results } = await db
        .prepare(
          "select product_id, settled, paid_at, opened_at, refunded_at, refund_claimed_at from purchases where product_id in ('luck-deep', 'match-deep')",
        )
        .run<PurchaseTimesRow>();
      return results.map((row) => ({
        product: row.product_id,
        paymentConfirmedAt: row.settled === 1 ? readStoredTime(row.paid_at) : null,
        openedAt: readStoredTime(row.opened_at),
        refundedAt: readStoredTime(row.refunded_at),
        refundClaimedAt: readStoredTime(row.refund_claimed_at),
      }));
    },
    createPending: async (input, now) => {
      // 같은 (상품, 대상)의 결제 확인 전 행은 새 행을 만들지 않고 덮어쓴다. 결제 창을 닫고 다시 누르는 흐름이다.
      // 이미 결제가 확인된 행이면 where 절에 걸려 행이 나오지 않으므로 던진다.
      // 넣기와 덮어쓰기가 문장 하나라 동시에 온 두 요청도 행 하나로 모인다.
      const row = await db
        .prepare(
          `insert into purchases (id, product_id, target_id, settled, paid_at, amount, payment_id, currency, pay_channel) values (?1, ?2, ?3, 0, ?4, ?5, ?6, ?7, ?8) ${periodConflictTarget()} do update set paid_at = excluded.paid_at, amount = excluded.amount, payment_id = excluded.payment_id, currency = excluded.currency, pay_channel = excluded.pay_channel, settle_failure = null, settle_checked_at = null where purchases.settled = 0 returning ${PURCHASE_COLUMNS}`,
        )
        .bind(
          crypto.randomUUID(),
          input.product,
          input.subjectId,
          now.toISOString(),
          input.amount,
          input.paymentKey,
          input.currency,
          input.payChannel,
        )
        .first<PurchaseRow>();
      const created = toRecord(row);
      if (created === null) {
        throw new Error(`결제를 시작하지 못했습니다. 이미 결제가 확인된 구매입니다: ${input.product} ${input.subjectId}`);
      }
      return created;
    },
    markSettled: async (purchaseId, paymentKey, paidAt) => {
      const updated = await db
        .prepare(
          "update purchases set settled = 1, paid_at = ?1, settle_failure = null where id = ?2 and payment_id = ?3 and settled = 0 and pay_channel = 'eximbay' returning paid_at",
        )
        .bind(paidAt.toISOString(), purchaseId, paymentKey)
        .first<{ paid_at: string }>();
      if (updated !== null) {
        return { result: "settled", paidAt: new Date(updated.paid_at) };
      }
      const miss = explainSettleMiss(await findById(purchaseId), paymentKey);
      if (miss === null) {
        // markOpened 와 같다. 두 문장 사이에 다른 요청이 상태를 바꾼 것이라 던져서 저장 실패로 알린다.
        throw new Error(`구매 ${purchaseId} 의 결제 확인을 쓰지 못했는데 다시 읽으니 쓸 수 있는 상태입니다`);
      }
      return { result: "not_settled", reason: miss };
    },
    markSettleFailed: async (purchaseId, paymentKey, failure, checkedAt) => {
      const updated = await db
        .prepare(
          "update purchases set settle_failure = ?1, settle_checked_at = ?2 where id = ?3 and payment_id = ?4 and settled = 0 and pay_channel = 'eximbay' returning id",
        )
        .bind(failure, checkedAt.toISOString(), purchaseId, paymentKey)
        .first<{ id: string }>();
      if (updated !== null) {
        return { result: "recorded" };
      }
      const miss = explainSettleMiss(await findById(purchaseId), paymentKey);
      if (miss === null) {
        throw new Error(`구매 ${purchaseId} 의 결제 미확인 기록을 쓰지 못했는데 다시 읽으니 쓸 수 있는 상태입니다`);
      }
      return { result: "not_recorded", reason: miss };
    },
    createPendingPeriodPurchase: async (input) => {
      // 살아 있는 같은 키 행이 있으면 insert 가 아무것도 쓰지 않는다. 동시에 온 두 요청도 한 행으로 모인다.
      // 쓴 뒤에는 insert 가 만든 행인지 기존 행인지 가리지 않고 같은 where 로 다시 읽는다.
      for (let attempt = 0; attempt < 2; attempt += 1) {
        const inserted = await db
          .prepare(
            `insert into purchases (id, product_id, target_id, settled, paid_at, amount, period_key, viewer_result_id) values (?1, ?2, ?3, 0, ?4, ?5, ?6, ?7) ${PERIOD_CONFLICT_CLAUSE} returning id`,
          )
          .bind(newPurchaseId(), input.product, input.subjectId, input.startedAt.toISOString(), input.amount, input.periodKey, input.viewerResultId)
          .first<{ id: string }>();
        const row = await db
          .prepare(
            `select ${PURCHASE_COLUMNS} from purchases where product_id = ?1 and target_id = ?2 and period_key = ?3 and coalesce(viewer_result_id, '') = ?4 and refunded_at is null`,
          )
          .bind(input.product, input.subjectId, input.periodKey, input.viewerResultId ?? "")
          .first<PurchaseRow>();
        const purchase = toRecord(row);
        if (purchase !== null) {
          const status = inserted !== null ? "created" : purchase.paymentConfirmedAt === null ? "reused" : "already_bought";
          return { status, purchase };
        }
        // 쓴 뒤 읽기 전에 그 행이 환불됐다면 한 번 더 시도한다.
      }
      throw new Error(`기간 구매 행을 만들지 못했습니다: ${input.product} ${input.subjectId} ${input.periodKey}`);
    },
    settlePeriodPurchase: async ({ purchaseId, paymentKey, paidAt }) => {
      const updated = await db
        .prepare("update purchases set settled = 1, payment_id = ?1, paid_at = ?2 where id = ?3 and settled = 0 returning id")
        .bind(paymentKey, paidAt.toISOString(), purchaseId)
        .first<{ id: string }>();
      return { settled: updated !== null };
    },
    findPeriodPurchase: async (query) =>
      pickPeriodPurchase(
        await readRecords(
          `select ${PURCHASE_COLUMNS} from purchases where product_id = ?1 and target_id = ?2 and period_key = ?3 and coalesce(viewer_result_id, '') = ?4 order by rowid`,
          query.product,
          query.subjectId,
          query.periodKey,
          query.viewerResultId ?? "",
        ),
      ),
    listPeriodPurchases: (query) =>
      readRecords(
        `select ${PURCHASE_COLUMNS} from purchases where product_id = ?1 and target_id = ?2 and coalesce(viewer_result_id, '') = ?3 ${PERIOD_ORDER}`,
        query.product,
        query.subjectId,
        query.viewerResultId ?? "",
      ),
    listGroupDeepPurchases: (groupId) =>
      readRecords(`select ${PURCHASE_COLUMNS} from purchases where product_id = 'group-deep' and target_id = ?1 ${PERIOD_ORDER}`, groupId),
    getDeepSnapshot: async (purchaseId) => {
      const row = await db.prepare("select content from period_deep_snapshots where purchase_id = ?1").bind(purchaseId).first<{ content: string }>();
      return row === null ? null : row.content;
    },
    putDeepSnapshot: async (purchaseId, content, at) => {
      await db
        .prepare("insert into period_deep_snapshots (purchase_id, content, created_at) values (?1, ?2, ?3) on conflict (purchase_id) do nothing")
        .bind(purchaseId, content, at.toISOString())
        .run();
    },
  };
}
