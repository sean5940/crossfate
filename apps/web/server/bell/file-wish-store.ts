/** 로컬 개발용 파일 소원줄 저장소다. 종의 `bells.json` 옆 `bell-wishes.json` 에 쓴다. 파일이 없거나 깨졌으면 빈 줄로 시작한다. */
import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import path from "node:path";

import { createSeasonsWishStore, type WishSeasons } from "./memory-wish-store";
import type { WishStore } from "./wish-store";

export function createFileWishStore(dir: string): WishStore {
  const file = path.join(/*turbopackIgnore: true*/ dir, "bell-wishes.json");
  return createSeasonsWishStore(
    () => {
      try {
        const seasons: unknown = JSON.parse(readFileSync(/*turbopackIgnore: true*/ file, "utf8"));
        return typeof seasons === "object" && seasons !== null ? (seasons as WishSeasons) : {};
      } catch {
        return {};
      }
    },
    (seasons) => {
      mkdirSync(/*turbopackIgnore: true*/ dir, { recursive: true });
      const temp = `${file}.${crypto.randomUUID()}.tmp`;
      writeFileSync(/*turbopackIgnore: true*/ temp, JSON.stringify(seasons, null, 2), "utf8");
      renameSync(/*turbopackIgnore: true*/ temp, /*turbopackIgnore: true*/ file);
    },
  );
}
