/**
 * 시험용 메모리 `PurchaseStore` 다 (ADR-0001 6절 `MemoryPurchaseStore`).
 *
 * 시드를 id 로 찾는 맵에 복사해 담는다. 읽기 메서드와 `snapshot` 은 복사본을 돌려주므로
 * 받은 쪽이 고쳐도 저장소 안쪽 기록은 그대로다.
 * `markOpened` 는 `await` 없이 판정하고 쓴다. 동시에 두 번 불러도 먼저 부른 쪽만 열람 시각을 쓴다.
 * `failNext` 는 메서드마다 대기 오류를 하나 두고, 그 메서드의 다음 호출이 상태를 건드리기 전에 한 번 던진 뒤 비운다.
 *
 * 환불·채우기 계열 다섯 메서드는 아직 스텁이다. 늘 같은 기본값을 돌려주고 `failNext` 도 받지 않는다.
 */

import { explainOpenMiss } from "./purchase-rules";
import type { MarkOpenedResult, PurchaseRecord, PurchaseStore } from "./purchase-store";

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
    claimRefund: async () => "already_refunded",
    completeRefund: async () => undefined,
    releaseRefundClaim: async () => undefined,
    backfillOpenedAt: async () => ({ updated: 0 }),
    listPurchaseTimes: async () => [],
    snapshot: read,
    failNext: (method, error = new Error("메모리 저장소에 지정해 둔 실패가 났습니다")) => {
      pendingErrors.set(method, error);
    },
  };
}
