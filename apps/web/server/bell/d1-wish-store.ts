/** 소원줄 저장소의 D1 구현이다. 더하기와 읽기를 한 묶음(트랜잭션)으로 보내므로 읽은 장수가 곧 이번에 건 장의 차례다. */
import type { D1Database } from "@/lib/db/d1";
import { WISH_COUNT, WISH_RECENT, wishLetter } from "@/lib/bell/wish";

import type { WishStore, WishTally } from "./wish-store";

/** 이 시간에 걸린 장수가 상한보다 적을 때만 쓴다. 세 문장이 같은 조건을 보도록 시간대 표는 맨 뒤에 바꾼다. */
const UNDER_LIMIT = "where (select coalesce(sum(hung), 0) from bell_wish_hours where season = ? and hour = ?) < ?";

function tallyOf(lines: readonly unknown[], counts: readonly unknown[]): WishTally {
  const [line] = lines as { hung: number; recent: string }[];
  const byWish = new Map((counts as { wish: number; hung: number }[]).map(({ wish, hung }) => [wish, hung]));
  return {
    total: line?.hung ?? 0,
    recent: line?.recent ?? "",
    counts: Array.from({ length: WISH_COUNT }, (_, i) => byWish.get(i + 1) ?? 0),
  };
}

export function createD1WishStore(db: D1Database): WishStore {
  const readBoth = (season: string) => [
    db.prepare("select hung, recent from bell_wish_lines where season = ?").bind(season),
    db.prepare("select wish, hung from bell_wish_counts where season = ?").bind(season),
  ];

  return {
    async hang({ season, wish, hour, limit }) {
      const [added, , , line, counts] = await db.batch([
        db
          .prepare(
            `insert into bell_wish_lines (season, hung, recent) select ?, 1, ? ${UNDER_LIMIT} ` +
              `on conflict (season) do update set hung = bell_wish_lines.hung + 1, recent = substr(bell_wish_lines.recent || excluded.recent, -${WISH_RECENT})`,
          )
          .bind(season, wishLetter(wish), season, hour, limit),
        db
          .prepare(
            `insert into bell_wish_counts (season, wish, hung) select ?, ?, 1 ${UNDER_LIMIT} ` +
              "on conflict (season, wish) do update set hung = bell_wish_counts.hung + 1",
          )
          .bind(season, wish, season, hour, limit),
        db
          .prepare(
            `insert into bell_wish_hours (season, hour, wish, hung) select ?, ?, ?, 1 ${UNDER_LIMIT} ` +
              "on conflict (season, hour, wish) do update set hung = bell_wish_hours.hung + 1",
          )
          .bind(season, hour, wish, season, hour, limit),
        ...readBoth(season),
      ]);
      return added === undefined || added.meta.changes === 0 ? null : tallyOf(line?.results ?? [], counts?.results ?? []);
    },

    async read(season) {
      const [line, counts] = await db.batch(readBoth(season));
      return tallyOf(line?.results ?? [], counts?.results ?? []);
    },

    async countOn(season, day) {
      const row = await db
        .prepare("select coalesce(sum(hung), 0) as n from bell_wish_hours where season = ? and hour between ? and ?")
        .bind(season, `${day}T00`, `${day}T23`)
        .first<{ n: number }>();
      return row?.n ?? 0;
    },
  };
}
