import { d1Binding } from "@/lib/db";
import { DATA_DIR } from "@/lib/db/file";

import { createD1ReactionStore } from "./d1-reaction-store";
import { createFileReactionStore } from "./file-reaction-store";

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

let cached: ReactionStore | null = null;

/** D1 바인딩이 있으면 D1, 없으면(로컬 `next dev`) 파일에 둔다. 결과 저장소와 같은 기준이다. */
export function getReactionStore(): ReactionStore {
  if (cached) return cached;
  const db = d1Binding();
  cached = db ? createD1ReactionStore(db) : createFileReactionStore(DATA_DIR);
  return cached;
}
