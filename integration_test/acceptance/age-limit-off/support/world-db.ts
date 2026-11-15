/**
 * 제출 세계의 모듈 대체 값(`@/lib/db`·`next/headers`)과 지금 DB 다.
 *
 * `vi.mock` 공장이 이 파일만 import 하도록 `world.ts` 와 나눴다. 공장이 `world.ts` 를 import 하면
 * `world.ts` 가 부르는 `@/lib/birth-submit` 이 다시 대체 중인 `@/lib/db` 를 기다려 수집이 멈춘다.
 * 그래서 이 파일은 `@/lib/db` 를 거치는 모듈을 import 하지 않는다(`@/lib/db/d1` 은 대체 대상이 아니다).
 * 원천 커밋에 있던 심볼만 쓴다(골든 추출이 원천 커밋 작업트리에서 그대로 쓴다).
 */

import { numberedD1 } from "@/lib/__tests__/numberedD1";
import { d1Store, type D1Database } from "@/lib/db/d1";
import { createD1PurchaseStore } from "@/server/purchases/d1-purchase-store";

let currentDb: D1Database | null = null;
const cookieJar = new Map<string, string>();

/** 이관을 모두 적용한 새 DB 를 열고 요청 쿠키를 비운다. 테스트마다 부른다. */
export function newWorld(): D1Database {
  currentDb = numberedD1();
  cookieJar.clear();
  return currentDb;
}

export function worldDb(): D1Database {
  if (currentDb === null) throw new Error("newWorld() 를 먼저 불러야 한다");
  return currentDb;
}

/** `@/lib/db` 를 대신한다. */
export const worldDbModule = {
  d1Binding: () => worldDb(),
  store: () => d1Store(worldDb()),
  storeKind: () => "d1" as const,
};

/** `@/server/purchases/purchase-store` 의 원래 모듈에 덧씌운다. 구매 기록도 같은 DB 의 D1 구현이다(`d1-purchase-store` 는 그 모듈을 타입으로만 읽는다). */
export const worldPurchaseStoreModule = {
  getPurchaseStore: () => createD1PurchaseStore(worldDb()),
};

/** `next/headers` 를 대신한다. 서버 함수가 `cookies().set` 으로 준 쿠키가 같은 요청 쿠키에 남는다. */
export const worldHeadersModule = {
  headers: async () =>
    new Headers(cookieJar.size > 0 ? { cookie: [...cookieJar].map(([name, value]) => `${name}=${value}`).join("; ") } : {}),
  cookies: async () => ({
    get: (name: string) => (cookieJar.has(name) ? { name, value: cookieJar.get(name) as string } : undefined),
    getAll: () => [...cookieJar].map(([name, value]) => ({ name, value })),
    has: (name: string) => cookieJar.has(name),
    set: (name: string | { name: string; value: string }, value?: string) => {
      if (typeof name === "string") cookieJar.set(name, value ?? "");
      else cookieJar.set(name.name, name.value);
    },
    delete: (name: string) => {
      cookieJar.delete(name);
    },
  }),
};

/** 소유 쿠키 없는 브라우저로 돌린다. */
export function clearWorldCookies(): void {
  cookieJar.clear();
}
