/**
 * 로컬 파일 불태우기 저장소다 (ADR-0041 2.6·6절). 파일 쓰기는 TASK-3 이 여기에 채운다.
 * 지금은 던지지 않고 타입 기본값을 돌려주는 스텁이라 `node:fs` 를 import 하지 않는다.
 */

import type { OmikujiBurnStore } from "./burn-store";

export function createFileOmikujiBurnStore(dir: string): OmikujiBurnStore {
  void dir;
  return {
    createBurnRequest: async () => {},
    burnRequestStatus: async () => "not_found",
    grantBurn: async () => "unknown_request",
    findBurn: async () => null,
    purgeBurnRequestsCreatedBefore: async () => 0,
    listBurnRequestRows: async () => [],
    listBurnRows: async () => [],
  };
}
