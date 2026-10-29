/**
 * 시험용 메모리 `PurchaseStore` 다 (ADR-0001 6절 `MemoryPurchaseStore`).
 *
 * 시드를 id 로 찾는 맵에 복사해 담는다. 읽기 메서드와 `snapshot` 은 복사본을 돌려주므로
 * 받은 쪽이 고쳐도 저장소 안쪽 기록은 그대로다.
 * `markOpened`·`claimRefund` 는 `await` 없이 판정하고 쓴다. 동시에 두 번 불러도 먼저 부른 쪽만 시각을 쓴다.
 * `failNext` 는 메서드마다 대기 오류를 하나 두고, 그 메서드의 다음 호출이 상태를 건드리기 전에 한 번 던진 뒤 비운다.
 * 여덟 메서드가 모두 이 오류를 받는다.
 */

import { explainClaimMiss, explainOpenMiss, explainSettleMiss, isBackfillTarget } from "./purchase-rules";
import type { ClaimRefundResult, MarkOpenedResult, PurchaseRecord, PurchaseStore } from "./purchase-store";

export interface MemoryPurchaseStore extends PurchaseStore {
  snapshot(purchaseId: string): PurchaseRecord | null;
  /** 만든 순서의 복사본이다. 새 구매 기록 수를 세는 시험용. */
  all(): PurchaseRecord[];
  failNext(method: keyof PurchaseStore, error?: Error): void;
}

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
        if (isBackfillTarget(record, deployedAt)) {
          record.openedAt = new Date(deployedAt.getTime());
          updated += 1;
        }
      }
      return { updated };
    },
    listPurchaseTimes: async () => {
      throwIfPending("listPurchaseTimes");
      return [...records.values()].map((record) => ({
        product: record.product,
        paymentConfirmedAt: copyTime(record.paymentConfirmedAt),
        openedAt: copyTime(record.openedAt),
        refundedAt: copyTime(record.refundedAt),
        refundClaimedAt: copyTime(record.refundClaimedAt),
      }));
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
