/** 종 저장소의 D1 구현이다. 셈은 update 한 문장이 올리므로 동시에 쳐도 같은 번째가 둘 나오지 않는다. */
import type { D1Database } from "@/lib/db/d1";

import type { BellRecord, BellStore } from "./bell-store";

const COLUMNS =
  'id, goal, strikes, created_at as "createdAt", last_struck_at as "lastStruckAt", completed_at as "completedAt"';

export function createD1BellStore(db: D1Database): BellStore {
  const findBell = (id: string) => db.prepare(`select ${COLUMNS} from bells where id = ?`).bind(id).first<BellRecord>();

  return {
    async createBell({ id, goal, strikes, now }) {
      const at = now.toISOString();
      await db
        .prepare("insert into bells (id, goal, strikes, created_at, last_struck_at) values (?, ?, ?, ?, ?)")
        .bind(id, goal, strikes, at, strikes > 0 ? at : null)
        .run();
    },

    findBell,

    async strikeBell(id, now) {
      const at = now.toISOString();
      const struck = await db
        .prepare(
          "update bells set strikes = strikes + 1, last_struck_at = ?, " +
            "completed_at = case when strikes + 1 = goal then ? end " +
            "where id = ? and strikes < goal returning goal, strikes",
        )
        .bind(at, at, id)
        .first<{ goal: number; strikes: number }>();
      if (struck !== null) return { goal: struck.goal, strikes: struck.strikes, rung: true };
      const bell = await findBell(id);
      return bell === null ? null : { goal: bell.goal, strikes: bell.strikes, rung: false };
    },

    // created_at 은 늘 toISOString() 의 같은 길이 글이라 글자 비교가 시각 비교와 같다.
    async countCreatedSince(since) {
      const row = await db.prepare("select count(*) as n from bells where created_at >= ?").bind(since.toISOString()).first<{ n: number }>();
      return row?.n ?? 0;
    },

    async purgeCreatedBefore(cutoff) {
      const { meta } = await db.prepare("delete from bells where created_at < ?").bind(cutoff.toISOString()).run();
      return meta.changes;
    },
  };
}
