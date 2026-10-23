/**
 * 시험용 메모리 `PurchaseStore` 다 (ADR-0001 6절 `MemoryPurchaseStore`).
 *
 * 시드를 id 로 찾는 맵에 복사해 담는다. 읽기 메서드와 `snapshot` 은 복사본을 돌려주므로
 * 받은 쪽이 고쳐도 저장소 안쪽 기록은 그대로다.
 * `markOpened`·`claimRefund` 는 `await` 없이 판정하고 쓴다. 동시에 두 번 불러도 먼저 부른 쪽만 시각을 쓴다.
 * `failNext` 는 메서드마다 대기 오류를 하나 두고, 그 메서드의 다음 호출이 상태를 건드리기 전에 한 번 던진 뒤 비운다.
 * 여덟 메서드가 모두 이 오류를 받는다.
 */

import { explainClaimMiss, explainOpenMiss, isBackfillTarget, isPremiumProduct } from "./purchase-rules";
import type { ClaimRefundResult, MarkOpenedResult, PurchaseRecord, PurchaseStore } from "./purchase-store";

export interface MemoryPurchaseStore extends PurchaseStore {
  snapshot(purchaseId: string): PurchaseRecord | null;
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
    // 아래 일곱 메서드는 TASK-3 이 채우는 스텁이다. 저장하지 않고 반환 타입의 기본값을 돌려준다.
    createPendingPeriodPurchase: async (input) => ({
      status: "created",
      purchase: {
        id: "",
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
      },
    }),
    settlePeriodPurchase: async (_input) => ({ settled: false }),
    findPeriodPurchase: async (_query) => null,
    listPeriodPurchases: async (_query) => [],
    listGroupDeepPurchases: async (_groupId) => [],
    getDeepSnapshot: async (_purchaseId) => null,
    putDeepSnapshot: async (_purchaseId, _content, _at) => undefined,
    snapshot: read,
    failNext: (method, error = new Error("메모리 저장소에 지정해 둔 실패가 났습니다")) => {
      pendingErrors.set(method, error);
    },
  };
}
