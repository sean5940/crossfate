/**
 * 시험용 메모리 `DrawStore` 다 (ADR-0035 2.3·6절).
 *
 * 발급 판정은 D1 의 넣기 한 문장과 같은 결과를 낸다. 같은 토큰·요청 키의 행이 있으면 날짜·횟수와 상관없이
 * 그 행을 `fresh: false` 로 돌려주고, 없으면 그날 행이 3개 미만일 때만 다음 회차로 넣는다.
 * 읽기 메서드는 복사본을 돌려주므로 받은 쪽이 고쳐도 저장소 안쪽 기록은 그대로다.
 * `failNext` 는 메서드마다 대기 오류를 하나 두고, 그 메서드의 다음 호출이 상태를 건드리기 전에 한 번 던진 뒤 비운다.
 */

import { SHARE_ID_MAX_ATTEMPTS, ShareIdConflictError, type DrawRecord, type DrawStore } from "./draw-store";
import { OMIKUJI_DAILY_LIMIT, type OmikujiDrawIndex } from "./grades";
import { SHARE_ID_PATTERN, newShareId } from "./share-id";

export interface MemoryDrawStore extends DrawStore {
  failNext(method: keyof DrawStore, error?: Error): void;
}

const copyRecord = (record: DrawRecord): DrawRecord => ({ ...record, issuedAt: new Date(record.issuedAt.getTime()) });

export function createMemoryDrawStore(seed: readonly DrawRecord[] = []): MemoryDrawStore {
  let rows: DrawRecord[] = seed.map(copyRecord);
  let shares: { drawId: string; shareId: string; createdAt: Date }[] = [];
  const pendingErrors = new Map<keyof DrawStore, Error>();

  function throwIfPending(method: keyof DrawStore): void {
    const error = pendingErrors.get(method);
    if (error !== undefined) {
      pendingErrors.delete(method);
      throw error;
    }
  }

  const rowsOfDay = (token: string, kstDay: string): DrawRecord[] =>
    rows.filter((row) => row.token === token && row.kstDay === kstDay);

  return {
    // ADR-0069 쪽지 발급 스텁이다. failNext 는 새 메서드에도 걸린다.
    issueSlip: async () => {
      throwIfPending("issueSlip");
      return { status: "exhausted" };
    },
    findSlipByDay: async () => {
      throwIfPending("findSlipByDay");
      return null;
    },
    findSlipByRequestKey: async () => {
      throwIfPending("findSlipByRequestKey");
      return null;
    },
    issueDraw: async (input) => {
      throwIfPending("issueDraw");
      const earlier = rows.find((row) => row.token === input.token && row.requestKey === input.requestKey);
      if (earlier !== undefined) return { kind: "issued", record: copyRecord(earlier), fresh: false };
      const used = rowsOfDay(input.token, input.kstDay).length;
      if (used >= OMIKUJI_DAILY_LIMIT) return { kind: "exhausted" };
      const record: DrawRecord = {
        ...input,
        drawIndex: (used + 1) as OmikujiDrawIndex,
        issuedAt: new Date(input.issuedAt.getTime()),
      };
      rows.push(record);
      return { kind: "issued", record: copyRecord(record), fresh: true };
    },
    findDraw: async (token, kstDay, drawIndex) => {
      throwIfPending("findDraw");
      const found = rowsOfDay(token, kstDay).find((row) => row.drawIndex === drawIndex);
      return found === undefined ? null : copyRecord(found);
    },
    countDraws: async (token, kstDay) => {
      throwIfPending("countDraws");
      return rowsOfDay(token, kstDay).length;
    },
    listTokenDraws: async (token) => {
      throwIfPending("listTokenDraws");
      return rows.filter((row) => row.token === token).map(({ kstDay, drawIndex }) => ({ kstDay, drawIndex }));
    },
    ensureShareId: async (drawId, newId = newShareId) => {
      throwIfPending("ensureShareId");
      const earlier = shares.find((share) => share.drawId === drawId);
      if (earlier !== undefined) return earlier.shareId;
      for (let attempt = 0; attempt < SHARE_ID_MAX_ATTEMPTS; attempt++) {
        const shareId = newId();
        if (shares.some((share) => share.shareId === shareId)) continue;
        shares.push({ drawId, shareId, createdAt: new Date() });
        return shareId;
      }
      throw new ShareIdConflictError();
    },
    findByShareId: async (shareId) => {
      // D1·파일처럼 꼴이 틀린 ID 는 저장소에 닿기 전에 null 이다. 실패 주입도 그 뒤에서만 걸린다.
      if (!SHARE_ID_PATTERN.test(shareId)) return null;
      throwIfPending("findByShareId");
      const share = shares.find((row) => row.shareId === shareId);
      const found = share === undefined ? undefined : rows.find((row) => row.drawId === share.drawId);
      return found === undefined ? null : copyRecord(found);
    },
    listShareRows: async () => {
      throwIfPending("listShareRows");
      return shares.map((share) => ({ ...share, createdAt: new Date(share.createdAt.getTime()) }));
    },
    purgeIssuedBefore: async (cutoff) => {
      throwIfPending("purgeIssuedBefore");
      const before = rows.length;
      const purgedIds = new Set(rows.filter((row) => row.issuedAt.getTime() < cutoff.getTime()).map((row) => row.drawId));
      shares = shares.filter((share) => !purgedIds.has(share.drawId));
      rows = rows.filter((row) => !purgedIds.has(row.drawId));
      return before - rows.length;
    },
    listDrawRows: async () => {
      throwIfPending("listDrawRows");
      return rows.map(copyRecord);
    },
    failNext: (method, error = new Error("메모리 저장소에 지정해 둔 실패가 났습니다")) => {
      pendingErrors.set(method, error);
    },
  };
}
