// TASK-0a 스텁. 몸체는 구현 task 가 채운다(ADR-0017 6절).
import type { ReactionStore } from "./reaction-store";

export function createFileReactionStore(_dir: string): ReactionStore {
  return {
    listReactions: async () => ({}),
    saveReaction: async (resultId, itemKey, value, now) => ({ resultId, itemKey, value, reactedAt: now }),
    clearReaction: async () => ({ removed: false }),
    listReactionRows: async () => [],
  };
}
