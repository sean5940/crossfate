/** 철마다의 셈 위에 짓는 소원줄 저장소다. 읽기·판정·쓰기 사이에 await 가 없어 한 프로세스 안에서는 차례가 겹치지 않는다. */
import { WISH_COUNT, WISH_RECENT, wishLetter } from "@/lib/bell/wish";

import type { WishStore, WishTally } from "./wish-store";

/** 철 하나의 줄이다. `hours` 는 시간대마다의 소원별 장수다. */
export interface WishSeason extends WishTally {
  hours: Record<string, number[]>;
}
export type WishSeasons = Readonly<Record<string, WishSeason>>;

const none = () => Array.from({ length: WISH_COUNT }, () => 0);
const sum = (numbers: readonly number[]) => numbers.reduce((a, b) => a + b, 0);
const addOne = (numbers: readonly number[], wish: number) => numbers.map((n, i) => (i === wish - 1 ? n + 1 : n));

export function createSeasonsWishStore(load: () => WishSeasons, save: (seasons: WishSeasons) => void): WishStore {
  const seasonOf = (season: string): WishSeason => load()[season] ?? { total: 0, recent: "", counts: none(), hours: {} };
  const tally = ({ total, recent, counts }: WishSeason): WishTally => ({ total, recent, counts: [...counts] });

  return {
    async hang({ season, wish, hour, limit }) {
      const line = seasonOf(season);
      const inHour = line.hours[hour] ?? none();
      if (sum(inHour) >= limit) return null;
      const next: WishSeason = {
        total: line.total + 1,
        recent: (line.recent + wishLetter(wish)).slice(-WISH_RECENT),
        counts: addOne(line.counts, wish),
        hours: { ...line.hours, [hour]: addOne(inHour, wish) },
      };
      save({ ...load(), [season]: next });
      return tally(next);
    },

    async read(season) {
      return tally(seasonOf(season));
    },

    async countOn(season, day) {
      return sum(Object.entries(seasonOf(season).hours).flatMap(([hour, hung]) => (hour.startsWith(`${day}T`) ? hung : [])));
    },
  };
}

export function createMemoryWishStore(): WishStore {
  let seasons: WishSeasons = {};
  return createSeasonsWishStore(
    () => seasons,
    (next) => {
      seasons = next;
    },
  );
}
