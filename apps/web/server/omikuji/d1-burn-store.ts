/**
 * D1 불태우기 저장소다 (ADR-0041 2.6·6절). SQL 은 TASK-3 이 여기에 채운다.
 * 지금은 던지지 않고 타입 기본값을 돌려주는 스텁이다.
 */

import type { D1Database } from "@/lib/db/d1";

import type { OmikujiBurnStore } from "./burn-store";

export function createD1OmikujiBurnStore(db: D1Database): OmikujiBurnStore {
  void db;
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
