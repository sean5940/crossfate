/**
 * 소원지 화면이 글을 받기 전에 먼저 그릴 만큼만 읽는다. 누구 앞인지와 상태와 쓴 사람인지다.
 * 글과 결제 번호와 까닭은 돌려주지 않는다. 화면이 뜬 뒤 API 가 준다. 대화방 카드도 이것만 본다.
 */
import { ownsWish } from "@/lib/ownership";

import { getPaidWishStore } from "./get-wish-store";
import { isWishKey } from "./http";
import { sheetOf, type WishSheet } from "./view";
import type { PaidWishStore } from "./wish-store";

export interface WishPeek {
  whom: number;
  mine: boolean;
  state: WishSheet["state"];
  over: boolean;
}

/** 읽지 못했으면 null 이고 그런 소원지가 없으면 `gone` 이다. */
export async function peekWish(key: string, cookie: string | null, { store, now = new Date() }: { store?: PaidWishStore; now?: Date } = {}): Promise<WishPeek | "gone" | null> {
  if (!isWishKey(key)) return "gone";
  try {
    const wish = await (store ?? getPaidWishStore()).findByKey(key);
    if (wish === null) return "gone";
    const { whom, mine, state, over } = sheetOf(wish, await ownsWish(wish.id, cookie), now);
    return { whom, mine, state, over };
  } catch (error) {
    console.error(`[wish] 소원지 화면 읽기 실패: ${error instanceof Error ? error.name : "unknown"}`);
    return null;
  }
}
