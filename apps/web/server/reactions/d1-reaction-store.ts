/**
 * D1 `ReactionStore` (ADR-0017 2절). 표 이름과 SQL 은 이 파일에만 둔다.
 * 같은 결과·항목 키에 다시 저장하면 값과 시각만 덮어쓴다(upsert).
 */
import type { D1Database } from "@/lib/db/d1";

import type { ReactionRecord, ReactionStore, ReactionValue } from "./reaction-store";

interface ReactionRow {
  result_id: string;
  item_key: string;
  value: ReactionValue;
  reacted_at: string;
}

export function createD1ReactionStore(db: D1Database): ReactionStore {
  return {
    async listReactions(resultId) {
      const res = await db
        .prepare("select item_key, value from result_reactions where result_id = ?")
        .bind(resultId)
        .run<Pick<ReactionRow, "item_key" | "value">>();
      const listed: Record<string, ReactionValue> = {};
      for (const row of res.results) listed[row.item_key] = row.value;
      return listed;
    },

    async saveReaction(resultId, itemKey, value, now) {
      const reactedAt = now.toISOString();
      await db
        .prepare(
          `insert into result_reactions (result_id, item_key, value, reacted_at)
           values (?, ?, ?, ?)
           on conflict (result_id, item_key) do update set
             value = excluded.value,
             reacted_at = excluded.reacted_at`,
        )
        .bind(resultId, itemKey, value, reactedAt)
        .run();
      return { resultId, itemKey, value, reactedAt: new Date(reactedAt) };
    },

    async clearReaction(resultId, itemKey) {
      const res = await db
        .prepare("delete from result_reactions where result_id = ? and item_key = ?")
        .bind(resultId, itemKey)
        .run();
      return { removed: res.meta.changes > 0 };
    },

    async listReactionRows() {
      const res = await db
        .prepare(
          "select result_id, item_key, value, reacted_at from result_reactions order by julianday(reacted_at), result_id, item_key",
        )
        .run<ReactionRow>();
      return res.results.map(
        (row): ReactionRecord => ({
          resultId: row.result_id,
          itemKey: row.item_key,
          value: row.value,
          reactedAt: new Date(row.reacted_at),
        }),
      );
    },
  };
}
