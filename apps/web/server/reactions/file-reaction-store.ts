/**
 * 파일 `ReactionStore` 다 (ADR-0017 6절). 로컬 `next dev` 에서만 쓴다.
 *
 * 결과 저장소와 같은 `store.json` 의 `reactions` 칸에 둔다. 결과를 지울 때 반응도 같은 파일에서
 * 한 번에 지우려는 것이다. 파일을 직접 읽고 쓰는 일은 `lib/db/file.ts` 의 도우미가 맡는다.
 * 읽고 판정하고 쓰는 사이에 다른 호출이 끼지 않게 `exclusive` 안에서 돈다.
 */

import { exclusive, loadFileDb, saveFileDb } from "@/lib/db/file";

import type { ReactionStore, ReactionValue } from "./reaction-store";

export function createFileReactionStore(dir: string): ReactionStore {
  return {
    async listReactions(resultId) {
      const db = await loadFileDb(dir);
      const listed: Record<string, ReactionValue> = {};
      for (const row of db.reactions) {
        if (row.resultId === resultId) listed[row.itemKey] = row.value;
      }
      return listed;
    },

    saveReaction(resultId, itemKey, value, now) {
      return exclusive(async () => {
        const db = await loadFileDb(dir);
        const reactedAt = now.toISOString();
        const existing = db.reactions.find((row) => row.resultId === resultId && row.itemKey === itemKey);
        if (existing) {
          existing.value = value;
          existing.reactedAt = reactedAt;
        } else {
          db.reactions.push({ resultId, itemKey, value, reactedAt });
        }
        await saveFileDb(db, dir);
        return { resultId, itemKey, value, reactedAt: new Date(reactedAt) };
      });
    },

    clearReaction(resultId, itemKey) {
      return exclusive(async () => {
        const db = await loadFileDb(dir);
        const kept = db.reactions.filter((row) => !(row.resultId === resultId && row.itemKey === itemKey));
        const removed = kept.length !== db.reactions.length;
        if (removed) {
          db.reactions = kept;
          await saveFileDb(db, dir);
        }
        return { removed };
      });
    },

    async listReactionRows() {
      const db = await loadFileDb(dir);
      return db.reactions.map((row) => ({
        resultId: row.resultId,
        itemKey: row.itemKey,
        value: row.value,
        reactedAt: new Date(row.reactedAt),
      }));
    },
  };
}
