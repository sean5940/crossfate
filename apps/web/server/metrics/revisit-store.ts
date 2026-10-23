/**
 * 재방문율 실행 기록 저장소의 스텁이다 (ADR-0008 6절 `revisit-store.ts`). TASK-9 가 채운다.
 *
 * Source 배치 확인(impl 문서 N절 행 16·17): 운영 스크립트는 `ops-store.ts` 처럼 wrangler D1 질의를 쓴다 (`scripts/ops/ops-store.ts`).
 * 새 표 `revisit_reports` 는 이관 0006 이 만든다. 기존 cron 은 매일 03:00 KST 다 (`apps/web/wrangler.jsonc:27-30,43-44`).
 */

import type { D1Database } from "@/lib/db/d1";

import type { RevisitReportRow } from "./revisit";

export interface RevisitReportStore {
  append(rows: readonly RevisitReportRow[]): Promise<void>;
  list(): Promise<RevisitReportRow[]>;
}

function stubStore(): RevisitReportStore {
  return {
    append: async (_rows) => undefined,
    list: async () => [],
  };
}

export function createD1RevisitReportStore(_db: D1Database): RevisitReportStore {
  return stubStore();
}

export function getRevisitReportStore(): RevisitReportStore {
  return stubStore();
}
