/**
 * 시험용 메모리 `DrawStore` 다 (ADR-0035 2.3·6절).
 *
 * 발급 판정은 D1 의 넣기 한 문장과 같은 결과를 낸다. 같은 토큰·요청 키의 행이 있으면 날짜·횟수와 상관없이
 * 그 행을 `fresh: false` 로 돌려주고, 없으면 그날 행이 3개 미만일 때만 다음 회차로 넣는다.
 * 읽기 메서드는 복사본을 돌려주므로 받은 쪽이 고쳐도 저장소 안쪽 기록은 그대로다.
 * `failNext` 는 메서드마다 대기 오류를 하나 두고, 그 메서드의 다음 호출이 상태를 건드리기 전에 한 번 던진 뒤 비운다.
 */

import type { DrawRecord, DrawStore } from "./draw-store";
import { OMIKUJI_DAILY_LIMIT, type OmikujiDrawIndex } from "./grades";

export interface MemoryDrawStore extends DrawStore {
  failNext(method: keyof DrawStore, error?: Error): void;
}

const copyRecord = (record: DrawRecord): DrawRecord => ({ ...record, issuedAt: new Date(record.issuedAt.getTime()) });

export function createMemoryDrawStore(seed: readonly DrawRecord[] = []): MemoryDrawStore {
  let rows: DrawRecord[] = seed.map(copyRecord);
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
    purgeIssuedBefore: async (cutoff) => {
      throwIfPending("purgeIssuedBefore");
      const before = rows.length;
      rows = rows.filter((row) => row.issuedAt.getTime() >= cutoff.getTime());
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
