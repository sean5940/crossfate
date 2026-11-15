/**
 * D1 발급 기록 저장소다 (ADR-0035 2.3·6절). 넣기 한 문장과 다시 읽기 SQL 은 여기에만 둔다.
 *
 * TASK-1 이 SQL 로 바꾼다. 지금은 메모리 저장소를 돌려주는 스텁이다.
 */

import type { D1Database } from "@/lib/db/d1";

import type { DrawStore } from "./draw-store";
import { createMemoryDrawStore } from "./memory-draw-store";

export function createD1DrawStore(db: D1Database): DrawStore {
  void db;
  return createMemoryDrawStore();
}
