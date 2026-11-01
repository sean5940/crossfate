// TASK-0a 스텁. 몸체는 구현 task 가 채운다(ADR-0017 6절).
export type ReactionValue = "yes" | "no";

export const RESULT_REACTION_COLUMNS = ["result_id", "item_key", "value", "reacted_at"] as const;

export interface ReactionRecord {
  resultId: string;
  itemKey: string;
  value: ReactionValue;
  reactedAt: Date;
}

export interface ReactionStore {
  listReactions(resultId: string): Promise<Readonly<Record<string, ReactionValue>>>;
  saveReaction(resultId: string, itemKey: string, value: ReactionValue, now: Date): Promise<ReactionRecord>;
  clearReaction(resultId: string, itemKey: string): Promise<{ removed: boolean }>;
  listReactionRows(): Promise<ReactionRecord[]>;
}

export function getReactionStore(): ReactionStore {
  return {
    listReactions: async () => ({}),
    saveReaction: async (resultId, itemKey, value, now) => ({ resultId, itemKey, value, reactedAt: now }),
    clearReaction: async () => ({ removed: false }),
    listReactionRows: async () => [],
  };
}
