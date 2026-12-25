/**
 * 소원줄의 저장소 모양이다. 소원 번호와 장수, 최근 걸린 차례, 시간대마다의 장수만 있고 건 사람을 알 수 있는 칸이 없다.
 * `getWishStore` 는 `getBellStore` 와 같은 꼴로 D1·파일 구현을 고르고 한 번 만든 저장소를 다시 쓴다.
 */
import { d1Binding } from "@/lib/db";
import { DATA_DIR } from "@/lib/db/file";

import { createD1WishStore } from "./d1-wish-store";
import { createFileWishStore } from "./file-wish-store";

export interface WishTally {
  /** 모두 몇 장인지. 방금 걸었다면 그 장의 차례이기도 하다. */
  total: number;
  /** 최근 차례. 글자 하나가 소원 번호 하나이고 66자까지다. */
  recent: string;
  /** 소원 번호마다의 장수(1번이 맨 앞) */
  counts: number[];
}

export interface WishStore {
  /**
   * 한 장 건다. 동시에 걸어도 저마다 다른 차례를 받는다.
   * `hour` 에 이미 `limit` 장이 걸렸으면 아무것도 바꾸지 않고 null 을 돌려준다.
   */
  hang(input: { season: string; wish: number; hour: string; limit: number }): Promise<WishTally | null>;
  read(season: string): Promise<WishTally>;
  /** 하루(`2026-12-31`)에 걸린 장수다. */
  countOn(season: string, day: string): Promise<number>;
}

let cached: WishStore | undefined;

export function getWishStore(): WishStore {
  if (cached) return cached;
  const db = d1Binding();
  cached = db ? createD1WishStore(db) : createFileWishStore(DATA_DIR);
  return cached;
}
