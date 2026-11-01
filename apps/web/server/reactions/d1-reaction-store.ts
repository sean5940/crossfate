// TASK-0a 스텁. 몸체는 구현 task 가 채운다(ADR-0017 6절).
import type { D1Database } from "@/lib/db/d1";

import type { ReactionStore } from "./reaction-store";

export function createD1ReactionStore(_db: D1Database): ReactionStore {
  return {
    listReactions: async () => ({}),
    saveReaction: async (resultId, itemKey, value, now) => ({ resultId, itemKey, value, reactedAt: now }),
    clearReaction: async () => ({ removed: false }),
    listReactionRows: async () => [],
  };
}
