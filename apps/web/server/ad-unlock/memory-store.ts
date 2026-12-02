/**
 * 시험용 메모리 `AdUnlockStore` 다 (ADR-0037 2.3·6절).
 *
 * `grant` 는 D1 batch 한 번과 같은 결과를 낸다. 판정 순서는 (1) 행 없음 (2) 이미 확정 (3) 60분 창 지남
 * (4) 같은 `transactionId` 를 쓴 다른 요청 (5) 그 밖은 확정이다. 판정과 쓰기 사이에 `await` 를 두지 않는다.
 * 경계는 모두 「미만」이다. 정확히 60분 된 요청은 유효하고 61분 된 요청은 만료다.
 * `expiresAt` 이 `now` 와 같으면 기록이 없는 것으로 본다.
 * 읽기 메서드는 복사본을 돌려준다. `failNext` 는 메서드마다 대기 오류를 하나 두고 다음 호출이 상태를 건드리기 전에 한 번 던진 뒤 비운다.
 * 이 파일과 `store.ts` 가 서로 import 하므로 상수는 함수 본문 안에서만 읽는다.
 */

import { kstDateKey, type DateKey } from "@/server/fortune-calendar/kst-period";

import { unlockExpiresAt } from "./slot";
import {
  AD_REQUEST_GRANT_WINDOW_MINUTES,
  type AdRequestStatus,
  type AdUnlockRecord,
  type AdUnlockRequestRow,
  type AdUnlockStore,
  type RewardCountRow,
} from "./store";

export interface MemoryAdUnlockStore extends AdUnlockStore {
  failNext(method: keyof AdUnlockStore, error?: Error): void;
}

const MS_PER_MINUTE = 60_000;

const copyDate = (date: Date | null): Date | null => (date === null ? null : new Date(date.getTime()));

const copyRequest = (row: AdUnlockRequestRow): AdUnlockRequestRow => ({
  ...row,
  createdAt: new Date(row.createdAt.getTime()),
  grantedAt: copyDate(row.grantedAt),
});

const copyUnlock = (row: AdUnlockRecord): AdUnlockRecord => ({
  ...row,
  unlockedAt: new Date(row.unlockedAt.getTime()),
  expiresAt: new Date(row.expiresAt.getTime()),
});

const copyCount = (row: RewardCountRow): RewardCountRow => ({ ...row });

export function createMemoryAdUnlockStore(seed: {
  requests?: readonly AdUnlockRequestRow[];
  unlocks?: readonly AdUnlockRecord[];
  counts?: readonly RewardCountRow[];
} = {}): MemoryAdUnlockStore {
  let requests: AdUnlockRequestRow[] = (seed.requests ?? []).map(copyRequest);
  let unlocks: AdUnlockRecord[] = (seed.unlocks ?? []).map(copyUnlock);
  let counts: RewardCountRow[] = (seed.counts ?? []).map(copyCount);
  const pendingErrors = new Map<keyof AdUnlockStore, Error>();

  function throwIfPending(method: keyof AdUnlockStore): void {
    const error = pendingErrors.get(method);
    if (error !== undefined) {
      pendingErrors.delete(method);
      throw error;
    }
  }

  const windowStart = (now: Date): number => now.getTime() - AD_REQUEST_GRANT_WINDOW_MINUTES * MS_PER_MINUTE;

  return {
    createRequest: async (input) => {
      throwIfPending("createRequest");
      requests.push({
        ...input,
        createdAt: new Date(input.createdAt.getTime()),
        grantedAt: null,
        transactionId: null,
      });
    },
    requestStatus: async (requestId, token, now): Promise<AdRequestStatus> => {
      throwIfPending("requestStatus");
      const row = requests.find((request) => request.requestId === requestId);
      if (row === undefined || row.token !== token) return "not_found";
      if (row.grantedAt !== null) return "granted";
      return row.createdAt.getTime() < windowStart(now) ? "expired" : "pending";
    },
    grant: async ({ requestId, transactionId, now }) => {
      throwIfPending("grant");
      const row = requests.find((request) => request.requestId === requestId);
      if (row === undefined) return "unknown_request";
      if (row.grantedAt !== null) return "duplicate";
      if (row.createdAt.getTime() < windowStart(now)) return "expired_request";
      if (requests.some((other) => other.transactionId === transactionId)) return "duplicate";

      row.grantedAt = new Date(now.getTime());
      row.transactionId = transactionId;

      const unlock: AdUnlockRecord = {
        token: row.token,
        product: row.product,
        subjectId: row.subjectId,
        unlockedAt: new Date(now.getTime()),
        expiresAt: unlockExpiresAt(now),
      };
      const sameKey = (record: AdUnlockRecord): boolean =>
        record.token === unlock.token && record.product === unlock.product && record.subjectId === unlock.subjectId;
      const existing = unlocks.findIndex(sameKey);
      if (existing === -1) unlocks.push(unlock);
      else unlocks[existing] = unlock;

      const kstDay = kstDateKey(now);
      const count = counts.find((c) => c.kstDay === kstDay && c.product === row.product && c.locale === row.locale);
      if (count === undefined) counts.push({ kstDay, product: row.product, locale: row.locale, count: 1 });
      else count.count += 1;
      return "granted";
    },
    findActiveUnlock: async (token, product, subjectId, now) => {
      throwIfPending("findActiveUnlock");
      const found = unlocks.find(
        (record) =>
          record.token === token &&
          record.product === product &&
          record.subjectId === subjectId &&
          record.expiresAt.getTime() > now.getTime(),
      );
      return found === undefined ? null : copyUnlock(found);
    },
    purgeRequestsCreatedBefore: async (cutoff) => {
      throwIfPending("purgeRequestsCreatedBefore");
      const before = requests.length;
      requests = requests.filter((row) => row.createdAt.getTime() >= cutoff.getTime());
      return before - requests.length;
    },
    purgeUnlocksExpiredBefore: async (cutoff) => {
      throwIfPending("purgeUnlocksExpiredBefore");
      const before = unlocks.length;
      unlocks = unlocks.filter((row) => row.expiresAt.getTime() >= cutoff.getTime());
      return before - unlocks.length;
    },
    purgeCountsBefore: async (kstDay: DateKey) => {
      throwIfPending("purgeCountsBefore");
      const before = counts.length;
      counts = counts.filter((row) => row.kstDay >= kstDay);
      return before - counts.length;
    },
    listRequestRows: async () => {
      throwIfPending("listRequestRows");
      return requests.map(copyRequest);
    },
    listUnlockRows: async () => {
      throwIfPending("listUnlockRows");
      return unlocks.map(copyUnlock);
    },
    listRewardCounts: async () => {
      throwIfPending("listRewardCounts");
      return counts.map(copyCount);
    },
    // 대조 건수는 TASK-1 이 채운다. 지금은 세지 않는다.
    countAdUnitMismatch: async () => {
      throwIfPending("countAdUnitMismatch");
    },
    readAdUnitMismatchCount: async () => {
      throwIfPending("readAdUnitMismatchCount");
      return 0;
    },
    failNext: (method, error = new Error("메모리 저장소에 지정해 둔 실패가 났습니다")) => {
      pendingErrors.set(method, error);
    },
  };
}
