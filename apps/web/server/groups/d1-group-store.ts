/**
 * D1 그룹 저장소의 스텁이다 (ADR-0007 6절 `d1-group-store.ts`). TASK-4 가 SQL 을 채운다.
 * `D1Database` 는 `lib/db/d1.ts` 의 기존 포트를 그대로 쓴다. 시험은 `sqliteD1()` (0006 까지 적용된 메모리 SQLite) 을 넘긴다.
 * 스텁은 DB 를 읽지 않고 메모리 스텁의 기본값을 돌려준다.
 */

import type { D1Database } from "@/lib/db/d1";

import type { GroupStore } from "./group-store";
import { createMemoryGroupStore } from "./memory-group-store";

export function createD1GroupStore(_db: D1Database): GroupStore {
  return createMemoryGroupStore();
}
