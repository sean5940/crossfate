/**
 * 시험용 메모리 `ReactionStore` 다 (ADR-0017 6절).
 *
 * 결과 id 와 항목 키를 합친 키로 기록을 담고, 삽입 순서를 지킨다. 같은 키에 다시 저장하면
 * 값과 시각만 새로 쓴다. 읽기 메서드와 `snapshot` 은 복사본을 돌려주므로 받은 쪽이 고쳐도
 * 저장소 안쪽 기록은 그대로다.
 * `failNext` 는 메서드마다 대기 오류를 하나 두고, 그 메서드의 다음 호출이 상태를 건드리기 전에
 * 한 번 던진 뒤 비운다.
 */

import type { ReactionRecord, ReactionStore, ReactionValue } from "./reaction-store";

export interface MemoryReactionStore extends ReactionStore {
  snapshot(): ReactionRecord[];
  failNext(method: keyof ReactionStore, error?: Error): void;
}

const copyRecord = (record: ReactionRecord): ReactionRecord => ({
  ...record,
  reactedAt: new Date(record.reactedAt.getTime()),
});

// 항목 키에는 NUL 이 들어갈 수 없으므로 두 값을 이 문자로 이으면 키가 겹치지 않는다.
const keyOf = (resultId: string, itemKey: string): string => `${resultId}\u0000${itemKey}`;

export function createMemoryReactionStore(seed: readonly ReactionRecord[] = []): MemoryReactionStore {
  const records = new Map<string, ReactionRecord>(
    seed.map((record) => [keyOf(record.resultId, record.itemKey), copyRecord(record)]),
  );
  const pendingErrors = new Map<keyof ReactionStore, Error>();

  function throwIfPending(method: keyof ReactionStore): void {
    const error = pendingErrors.get(method);
    if (error !== undefined) {
      pendingErrors.delete(method);
      throw error;
    }
  }

  return {
    listReactions: async (resultId) => {
      throwIfPending("listReactions");
      const listed: Record<string, ReactionValue> = {};
      for (const record of records.values()) {
        if (record.resultId === resultId) listed[record.itemKey] = record.value;
      }
      return listed;
    },
    saveReaction: async (resultId, itemKey, value, now) => {
      throwIfPending("saveReaction");
      const record: ReactionRecord = { resultId, itemKey, value, reactedAt: new Date(now.getTime()) };
      records.set(keyOf(resultId, itemKey), record);
      return copyRecord(record);
    },
    clearReaction: async (resultId, itemKey) => {
      throwIfPending("clearReaction");
      return { removed: records.delete(keyOf(resultId, itemKey)) };
    },
    listReactionRows: async () => {
      throwIfPending("listReactionRows");
      return [...records.values()].map(copyRecord);
    },
    snapshot: () => [...records.values()].map(copyRecord),
    failNext: (method, error = new Error("메모리 저장소에 지정해 둔 실패가 났습니다")) => {
      pendingErrors.set(method, error);
    },
  };
}
