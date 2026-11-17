/** D1 구현 스텁이다. 2.3 SQL 은 TASK-1 이 채운다. */

import type { D1Database } from "@/lib/db/d1";

import type { AdUnlockStore } from "./store";

export function createD1AdUnlockStore(db: D1Database): AdUnlockStore {
  void db;
  throw new Error("not implemented");
}
