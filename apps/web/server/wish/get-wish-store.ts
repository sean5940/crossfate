/**
 * 요청이 쓸 소원지 저장소를 고른다. Workers 는 D1 이고 로컬 `next dev` 는 메모리다. 껐다 켜면 빈다.
 * 개발 서버는 라우트마다 모듈을 따로 올리기도 해서 메모리 저장소를 `globalThis` 에 둔다.
 */
import { d1Binding } from "@/lib/db";

import { createD1PaidWishStore } from "./d1-wish-store";
import { createMemoryPaidWishStore } from "./memory-wish-store";
import type { PaidWishStore } from "./wish-store";

const shared = globalThis as { __paidWishStore?: PaidWishStore };

export function getPaidWishStore(): PaidWishStore {
  const db = d1Binding();
  if (db) return createD1PaidWishStore(db);
  shared.__paidWishStore ??= createMemoryPaidWishStore();
  return shared.__paidWishStore;
}
