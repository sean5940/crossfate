/**
 * 시험용 메모리 `OmikujiBurnStore` 다 (ADR-0041 2.6·6절).
 *
 * `grantBurn` 은 D1 batch 한 번과 같은 결과를 낸다. 판정 순서는 (1) 행 없음 (2) 이미 확정 (3) 60분 창 지남
 * (4) 같은 `transactionId` 를 쓴 다른 요청 (5) 그 밖은 확정이다. 판정과 쓰기 사이에 `await` 를 두지 않는다.
 * 경계는 모두 「미만」이다. 정확히 60분 된 요청은 유효하고 61분 된 요청은 만료다.
 * 확정되면 그 뽑기의 태운 시각을 한 번만 적는다(이미 있으면 그대로 둔다).
 * 읽기 메서드는 복사본을 돌려준다. `failNext` 는 메서드마다 대기 오류를 하나 두고 다음 호출이 상태를 건드리기 전에 한 번 던진 뒤 비운다.
 */

import { AD_REQUEST_GRANT_WINDOW_MINUTES } from "@/server/ad-unlock/store";

import type { BurnRequestRow, BurnRequestStatus, OmikujiBurnStore } from "./burn-store";

export interface MemoryOmikujiBurnStore extends OmikujiBurnStore {
  failNext(method: keyof OmikujiBurnStore, error?: Error): void;
}

const MS_PER_MINUTE = 60_000;

const copyDate = (date: Date | null): Date | null => (date === null ? null : new Date(date.getTime()));

const copyRequest = (row: BurnRequestRow): BurnRequestRow => ({
  ...row,
  createdAt: new Date(row.createdAt.getTime()),
  grantedAt: copyDate(row.grantedAt),
});

export function createMemoryOmikujiBurnStore(
  seed: {
    requests?: readonly {
      requestId: string;
      drawId: string;
      token: string;
      createdAt: Date;
      grantedAt?: Date | null;
      transactionId?: string | null;
    }[];
    burns?: readonly { drawId: string; burnedAt: Date }[];
  } = {},
): MemoryOmikujiBurnStore {
  let requests: BurnRequestRow[] = (seed.requests ?? []).map((row) =>
    copyRequest({ ...row, grantedAt: row.grantedAt ?? null, transactionId: row.transactionId ?? null }),
  );
  const burns: { drawId: string; burnedAt: Date }[] =(seed.burns ?? []).map((row) => ({
    drawId: row.drawId,
    burnedAt: new Date(row.burnedAt.getTime()),
  }));
  const pendingErrors = new Map<keyof OmikujiBurnStore, Error>();

  function throwIfPending(method: keyof OmikujiBurnStore): void {
    const error = pendingErrors.get(method);
    if (error !== undefined) {
      pendingErrors.delete(method);
      throw error;
    }
  }

  const windowStart = (now: Date): number => now.getTime() - AD_REQUEST_GRANT_WINDOW_MINUTES * MS_PER_MINUTE;

  return {
    createBurnRequest: async (input) => {
      throwIfPending("createBurnRequest");
      requests.push({
        ...input,
        createdAt: new Date(input.createdAt.getTime()),
        grantedAt: null,
        transactionId: null,
      });
    },
    burnRequestStatus: async (requestId, token, now): Promise<BurnRequestStatus> => {
      throwIfPending("burnRequestStatus");
      const row = requests.find((request) => request.requestId === requestId);
      if (row === undefined || row.token !== token) return "not_found";
      if (row.grantedAt !== null) return "granted";
      return row.createdAt.getTime() < windowStart(now) ? "expired" : "pending";
    },
    grantBurn: async ({ requestId, transactionId, now }) => {
      throwIfPending("grantBurn");
      const row = requests.find((request) => request.requestId === requestId);
      if (row === undefined) return "unknown_request";
      if (row.grantedAt !== null) return "duplicate";
      if (row.createdAt.getTime() < windowStart(now)) return "expired_request";
      if (requests.some((other) => other.transactionId === transactionId)) return "duplicate";

      row.grantedAt = new Date(now.getTime());
      row.transactionId = transactionId;
      if (!burns.some((burn) => burn.drawId === row.drawId)) {
        burns.push({ drawId: row.drawId, burnedAt: new Date(now.getTime()) });
      }
      return "granted";
    },
    findBurn: async (drawId) => {
      throwIfPending("findBurn");
      return copyDate(burns.find((burn) => burn.drawId === drawId)?.burnedAt ?? null);
    },
    purgeBurnRequestsCreatedBefore: async (cutoff) => {
      throwIfPending("purgeBurnRequestsCreatedBefore");
      const before = requests.length;
      requests = requests.filter((row) => row.createdAt.getTime() >= cutoff.getTime());
      return before - requests.length;
    },
    listBurnRequestRows: async () => {
      throwIfPending("listBurnRequestRows");
      return requests.map(copyRequest);
    },
    listBurnRows: async () => {
      throwIfPending("listBurnRows");
      return burns.map((burn) => ({ drawId: burn.drawId, burnedAt: new Date(burn.burnedAt.getTime()) }));
    },
    failNext: (method, error = new Error("메모리 저장소에 지정해 둔 실패가 났습니다")) => {
      pendingErrors.set(method, error);
    },
  };
}
