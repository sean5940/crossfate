/**
 * 로컬 파일 발급 기록 저장소다 (ADR-0035 2.3·6절). 판정과 쓰기 사이에 await 를 두지 않는다.
 *
 * TASK-1 이 파일 구현으로 바꾼다. 지금은 메모리 저장소를 돌려주는 스텁이다.
 */

import type { DrawStore } from "./draw-store";
import { createMemoryDrawStore } from "./memory-draw-store";

export function createFileDrawStore(dir: string): DrawStore {
  void dir;
  return createMemoryDrawStore();
}
