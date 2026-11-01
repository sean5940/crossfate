// TASK-0a 스텁. 몸체는 구현 task 가 채운다(ADR-0017 6절).
import type { ReactionRecord, ReactionStore } from "./reaction-store";

export interface MemoryReactionStore extends ReactionStore {
  snapshot(): ReactionRecord[];
  failNext(method: keyof ReactionStore, error?: Error): void;
}

export function createMemoryReactionStore(_seed?: readonly ReactionRecord[]): MemoryReactionStore {
  return {
    listReactions: async () => ({}),
    saveReaction: async (resultId, itemKey, value, now) => ({ resultId, itemKey, value, reactedAt: now }),
    clearReaction: async () => ({ removed: false }),
    listReactionRows: async () => [],
    snapshot: () => [],
    failNext: () => {},
  };
}
