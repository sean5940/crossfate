/**
 * 시험용 메모리 `PurchaseStore` 다 (ADR-0001 6절 `MemoryPurchaseStore`).
 *
 * 시드를 id 로 찾는 맵에 복사해 담는다. 읽기 메서드와 `snapshot` 은 복사본을 돌려주므로
 * 받은 쪽이 고쳐도 저장소 안쪽 기록은 그대로다.
 * `markOpened`·`claimRefund` 는 `await` 없이 판정하고 쓴다. 동시에 두 번 불러도 먼저 부른 쪽만 시각을 쓴다.
 * `failNext` 는 메서드마다 대기 오류를 하나 두고, 그 메서드의 다음 호출이 상태를 건드리기 전에 한 번 던진 뒤 비운다.
 * 모든 메서드가 이 오류를 받는다.
 * 시드에 살아 있는 같은 기간 행(`periodUniqueKey` 가 같고 환불 안 됨)이 둘이면 생성 때 던진다. 표의 유일 색인과 같은 규칙이다.
 */

import {
  comparePeriodRows,
  explainClaimMiss,
  explainOpenMiss,
  explainSettleMiss,
  isBackfillTarget,
  isLivePeriodRow,
  isPremiumProduct,
  newPurchaseId,
  periodUniqueKey,
  pickPeriodPurchase,
} from "./purchase-rules";
import type { ClaimRefundResult, MarkOpenedResult, PurchaseRecord, PurchaseStore } from "./purchase-store";

export interface MemoryPurchaseStore extends PurchaseStore {
  snapshot(purchaseId: string): PurchaseRecord | null;
  /** 만든 순서의 복사본이다. 새 구매 기록 수를 세는 시험용. */
  all(): PurchaseRecord[];
  failNext(method: keyof PurchaseStore, error?: Error): void;
}

const UNKNOWN_SORT_TIME = new Date(8.64e15);

const copyTime = (time: Date | null): Date | null => (time === null ? null : new Date(time.getTime()));

function copyRecord(record: PurchaseRecord): PurchaseRecord {
  return {
    ...record,
    paymentConfirmedAt: copyTime(record.paymentConfirmedAt),
    openedAt: copyTime(record.openedAt),
    refundedAt: copyTime(record.refundedAt),
    refundInquiryAt: copyTime(record.refundInquiryAt),
    refundClaimedAt: copyTime(record.refundClaimedAt),
    ...(record.settleCheckedAt === undefined ? {} : { settleCheckedAt: copyTime(record.settleCheckedAt) }),
  };
}

export function createMemoryPurchaseStore(seed: readonly PurchaseRecord[]): MemoryPurchaseStore {
  const records = new Map<string, PurchaseRecord>(seed.map((record) => [record.id, copyRecord(record)]));
  const pendingErrors = new Map<keyof PurchaseStore, Error>();
  const snapshots = new Map<string, string>();
  // 기간 행 목록의 정렬 시각(표의 paid_at)이다. 시드한 결제 확인 전 행은 시각을 몰라 맨 뒤에 두고 시드 순서를 지킨다.
  const sortTimes = new Map<string, Date>(
    seed.map((record) => [record.id, record.paymentConfirmedAt === null ? UNKNOWN_SORT_TIME : new Date(record.paymentConfirmedAt.getTime())]),
  );

  const liveKeys = new Set<string>();
  for (const record of seed) {
    if (!isLivePeriodRow(record)) {
      continue;
    }
    const key = periodUniqueKey(record);
    if (liveKeys.has(key)) {
      throw new Error(`살아 있는 같은 기간 행이 둘 이상 시드됐습니다: ${key}`);
    }
    liveKeys.add(key);
  }

  function sortedPeriodRows(rows: readonly PurchaseRecord[]): PurchaseRecord[] {
    return rows
      .map((record) => ({ record, periodKey: record.periodKey ?? "", sortTime: sortTimes.get(record.id) ?? UNKNOWN_SORT_TIME }))
      .sort(comparePeriodRows)
      .map((row) => copyRecord(row.record));
  }

  function throwIfPending(method: keyof PurchaseStore): void {
    const error = pendingErrors.get(method);
    if (error !== undefined) {
      pendingErrors.delete(method);
      throw error;
    }
  }

  function read(purchaseId: string): PurchaseRecord | null {
    const record = records.get(purchaseId);
    return record === undefined ? null : copyRecord(record);
  }

  return {
    findBySubject: async (product, subjectId) => {
      throwIfPending("findBySubject");
      for (const record of records.values()) {
        if (record.product === product && record.subjectId === subjectId) {
          return copyRecord(record);
        }
      }
      return null;
    },
    findById: async (purchaseId) => {
      throwIfPending("findById");
      return read(purchaseId);
    },
    findByPaymentKey: async (paymentKey) => {
      throwIfPending("findByPaymentKey");
      if (paymentKey === "") return null;
      for (const record of records.values()) {
        if (record.paymentKey === paymentKey) {
          return copyRecord(record);
        }
      }
      return null;
    },
    markOpened: async (purchaseId, now) => {
      throwIfPending("markOpened");
      const stored = records.get(purchaseId);
      const miss = explainOpenMiss(stored === undefined ? null : copyRecord(stored));
      if (stored === undefined || miss !== null) {
        // 없는 구매이면 explainOpenMiss 가 not_confirmed 를 돌려주므로 miss 는 null 이 아니다.
        return miss as MarkOpenedResult;
      }
      stored.openedAt = new Date(now.getTime());
      return { result: "opened", openedAt: new Date(now.getTime()) };
    },
    claimRefund: async (purchaseId, claimedAt) => {
      throwIfPending("claimRefund");
      const stored = records.get(purchaseId);
      const miss = explainClaimMiss(stored ?? null);
      if (stored === undefined || miss !== null) {
        // 없는 구매이면 explainClaimMiss 가 already_refunded 를 돌려주므로 miss 는 null 이 아니다.
        return miss as ClaimRefundResult;
      }
      stored.refundClaimedAt = new Date(claimedAt.getTime());
      return "claimed";
    },
    completeRefund: async (purchaseId, refundedAt, inquiryAt) => {
      throwIfPending("completeRefund");
      const stored = records.get(purchaseId);
      // 처리 중 표시를 쥔 구매만 마무리한다. 조용히 넘어가면 환불 기록이 빠진다.
      if (stored === undefined || stored.refundClaimedAt === null) {
        throw new Error(`환불 처리 중 표시가 없는 구매는 환불을 마무리할 수 없습니다: ${purchaseId}`);
      }
      stored.refundedAt = new Date(refundedAt.getTime());
      stored.refundInquiryAt = new Date(inquiryAt.getTime());
    },
    releaseRefundClaim: async (purchaseId) => {
      throwIfPending("releaseRefundClaim");
      const stored = records.get(purchaseId);
      if (stored !== undefined) {
        stored.refundClaimedAt = null;
      }
    },
    backfillOpenedAt: async (deployedAt) => {
      throwIfPending("backfillOpenedAt");
      let updated = 0;
      for (const record of records.values()) {
        if (isPremiumProduct(record.product) && isBackfillTarget(record, deployedAt)) {
          record.openedAt = new Date(deployedAt.getTime());
          updated += 1;
        }
      }
      return { updated };
    },
    listPurchaseTimes: async () => {
      throwIfPending("listPurchaseTimes");
      return [...records.values()].flatMap((record) =>
        isPremiumProduct(record.product)
          ? [
              {
                product: record.product,
                paymentConfirmedAt: copyTime(record.paymentConfirmedAt),
                openedAt: copyTime(record.openedAt),
                refundedAt: copyTime(record.refundedAt),
                refundClaimedAt: copyTime(record.refundClaimedAt),
              },
            ]
          : [],
      );
    },
    // 판정과 쓰기 사이에 await 가 없어서 같은 입력으로 동시에 두 번 불러도 행은 하나다.
    createPendingPeriodPurchase: async (input) => {
      throwIfPending("createPendingPeriodPurchase");
      const record: PurchaseRecord = {
        id: newPurchaseId(),
        product: input.product,
        subjectId: input.subjectId,
        periodKey: input.periodKey,
        viewerResultId: input.viewerResultId,
        amount: input.amount,
        paymentKey: "",
        paymentConfirmedAt: null,
        openedAt: null,
        refundedAt: null,
        refundInquiryAt: null,
        refundClaimedAt: null,
        // 기간 상품은 국내 원화 결제만 받는다. D1 이관의 칸 기본값·파일 구현의 옛 행 읽기와 같다.
        currency: "KRW",
        payChannel: "domestic",
        settleFailure: null,
        settleCheckedAt: null,
      };
      const key = periodUniqueKey(record);
      for (const live of records.values()) {
        if (isLivePeriodRow(live) && periodUniqueKey(live) === key) {
          return { status: live.paymentConfirmedAt === null ? "reused" : "already_bought", purchase: copyRecord(live) };
        }
      }
      records.set(record.id, record);
      sortTimes.set(record.id, new Date(input.startedAt.getTime()));
      return { status: "created", purchase: copyRecord(record) };
    },
    settlePeriodPurchase: async (input) => {
      throwIfPending("settlePeriodPurchase");
      const stored = records.get(input.purchaseId);
      if (stored === undefined || stored.paymentConfirmedAt !== null) {
        return { settled: false };
      }
      stored.paymentKey = input.paymentKey;
      stored.paymentConfirmedAt = new Date(input.paidAt.getTime());
      sortTimes.set(stored.id, new Date(input.paidAt.getTime()));
      return { settled: true };
    },
    findPeriodPurchase: async (query) => {
      throwIfPending("findPeriodPurchase");
      const picked = pickPeriodPurchase(
        [...records.values()].filter(
          (record) =>
            record.product === query.product &&
            record.subjectId === query.subjectId &&
            record.periodKey === query.periodKey &&
            (record.viewerResultId ?? "") === (query.viewerResultId ?? ""),
        ),
      );
      return picked === null ? null : copyRecord(picked);
    },
    listPeriodPurchases: async (query) => {
      throwIfPending("listPeriodPurchases");
      return sortedPeriodRows(
        [...records.values()].filter(
          (record) =>
            record.product === query.product &&
            record.subjectId === query.subjectId &&
            (record.viewerResultId ?? "") === (query.viewerResultId ?? ""),
        ),
      );
    },
    listGroupDeepPurchases: async (groupId) => {
      throwIfPending("listGroupDeepPurchases");
      return sortedPeriodRows([...records.values()].filter((record) => record.product === "group-deep" && record.subjectId === groupId));
    },
    getDeepSnapshot: async (purchaseId) => {
      throwIfPending("getDeepSnapshot");
      return snapshots.get(purchaseId) ?? null;
    },
    putDeepSnapshot: async (purchaseId, content, _at) => {
      throwIfPending("putDeepSnapshot");
      if (!snapshots.has(purchaseId)) {
        snapshots.set(purchaseId, content);
      }
    },
    createPending: async (input, now) => {
      throwIfPending("createPending");
      let existing: PurchaseRecord | undefined;
      for (const record of records.values()) {
        if (record.product === input.product && record.subjectId === input.subjectId) {
          existing = record;
        }
      }
      if (existing !== undefined) {
        // 결제 창을 닫고 다시 누르는 흐름이다. 결제 확인 전 행만 결제 키·채널·통화·금액을 새로 받는다.
        if (existing.paymentConfirmedAt !== null) {
          throw new Error(`이미 결제가 확인된 구매에는 결제를 새로 시작할 수 없습니다: ${existing.id}`);
        }
        existing.paymentKey = input.paymentKey;
        existing.payChannel = input.payChannel;
        existing.currency = input.currency;
        existing.amount = input.amount;
        existing.settleFailure = null;
        existing.settleCheckedAt = null;
        return copyRecord(existing);
      }
      const created: PurchaseRecord = {
        id: crypto.randomUUID(),
        product: input.product,
        subjectId: input.subjectId,
        amount: input.amount,
        paymentKey: input.paymentKey,
        paymentConfirmedAt: null,
        openedAt: null,
        refundedAt: null,
        refundInquiryAt: null,
        refundClaimedAt: null,
        currency: input.currency,
        payChannel: input.payChannel,
        settleFailure: null,
        settleCheckedAt: null,
      };
      records.set(created.id, created);
      return copyRecord(created);
    },
    markSettled: async (purchaseId, paymentKey, paidAt) => {
      throwIfPending("markSettled");
      const stored = records.get(purchaseId);
      const miss = explainSettleMiss(stored === undefined ? null : copyRecord(stored), paymentKey);
      if (stored === undefined || miss !== null) {
        // 없는 구매이면 explainSettleMiss 가 not_found 를 돌려주므로 miss 는 null 이 아니다.
        return { result: "not_settled", reason: miss as NonNullable<typeof miss> };
      }
      stored.paymentConfirmedAt = new Date(paidAt.getTime());
      stored.settleFailure = null;
      return { result: "settled", paidAt: new Date(paidAt.getTime()) };
    },
    markSettleFailed: async (purchaseId, paymentKey, failure, checkedAt) => {
      throwIfPending("markSettleFailed");
      const stored = records.get(purchaseId);
      const miss = explainSettleMiss(stored === undefined ? null : copyRecord(stored), paymentKey);
      if (stored === undefined || miss !== null) {
        return { result: "not_recorded", reason: miss as NonNullable<typeof miss> };
      }
      stored.settleFailure = failure;
      stored.settleCheckedAt = new Date(checkedAt.getTime());
      return { result: "recorded" };
    },
    all: () => [...records.values()].map(copyRecord),
    snapshot: read,
    failNext: (method, error = new Error("메모리 저장소에 지정해 둔 실패가 났습니다")) => {
      pendingErrors.set(method, error);
    },
  };
}
