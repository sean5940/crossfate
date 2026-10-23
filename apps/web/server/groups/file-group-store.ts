/**
 * 파일 그룹 저장소의 스텁이다 (ADR-0007 6절 `file-group-store.ts`). TASK-4 가 채운다.
 *
 * Source 배치 확인(impl 문서 N절 행 25): 파일 저장소는 `<DATA_DIR>/store.json` 이고 구매 키는 `${productId}:${targetId}` 다
 * (`lib/db/file.ts:77`·`server/purchases/file-purchase-store.ts:25-100`). 스텁은 파일을 읽지 않고 메모리 스텁의 기본값을 돌려준다.
 */

import type { GroupStore } from "./group-store";
import { createMemoryGroupStore } from "./memory-group-store";

/** D1 구현과 같은 판정을 내야 하고 판정과 쓰기 사이에 await 이 없어야 한다. */
export function createFileGroupStore(_dir: string): GroupStore {
  return createMemoryGroupStore();
}
