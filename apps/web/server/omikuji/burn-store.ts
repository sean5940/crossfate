/**
 * 불태우기 저장소의 모양이다 (ADR-0041 2.6·6절).
 *
 * `getOmikujiBurnStore` 는 `getDrawStore` 와 같은 기준으로 D1·파일 구현을 고르고 한 번 만든 저장소를 재사용한다.
 * D1·파일 구현은 TASK-3 이 채운다(지금은 던지지 않는 스텁). 메모리 구현(`memory-burn-store.ts`)은 시험이 직접 만든다.
 * 이 파일과 `d1-burn-store.ts`·`file-burn-store.ts` 가 서로 import 하므로 상수는 함수 본문 안에서만 읽는다.
 */

import { d1Binding } from "@/lib/db";
import { DATA_DIR } from "@/lib/db/file";
import { newAdRequestId } from "@/server/ad-unlock/token";

import { createD1OmikujiBurnStore } from "./d1-burn-store";
import { createFileOmikujiBurnStore } from "./file-burn-store";

export const BURN_REQUEST_ID_PATTERN = /^burn-[0-9a-f]{32}$/;

/** 광고 보상 요청 ID(hex 32자)에 `burn-` 을 붙여 SSV 처리기가 광고로 열기 요청과 가를 수 있게 한다. */
export function newBurnRequestId(): string {
  return `burn-${newAdRequestId()}`;
}

export const BURN_REQUEST_RETENTION_HOURS = 24;

export type BurnRequestStatus = "pending" | "granted" | "expired" | "not_found";

export type BurnGrantResult = "granted" | "duplicate" | "expired_request" | "unknown_request";

export interface BurnRequestRow {
  requestId: string;
  drawId: string;
  token: string;
  createdAt: Date;
  grantedAt: Date | null;
  transactionId: string | null;
}

export interface OmikujiBurnStore {
  createBurnRequest(input: { requestId: string; drawId: string; token: string; createdAt: Date }): Promise<void>;
  /** 토큰이 다르면 not_found. 창(60분)이 지난 미확정은 expired. */
  burnRequestStatus(requestId: string, token: string, now: Date): Promise<BurnRequestStatus>;
  /** 확정 한 번과 다시 읽기. 실패하면 던진다. */
  grantBurn(input: { requestId: string; transactionId: string; grantId: string; now: Date }): Promise<BurnGrantResult>;
  /** 태운 시각 */
  findBurn(drawId: string): Promise<Date | null>;
  purgeBurnRequestsCreatedBefore(cutoff: Date): Promise<number>;
  /** 시험·운영 확인용 */
  listBurnRequestRows(): Promise<BurnRequestRow[]>;
  listBurnRows(): Promise<{ drawId: string; burnedAt: Date }[]>;
}

let cached: OmikujiBurnStore | null = null;

/** D1 바인딩이 있으면 D1, 없으면(로컬 `next dev`) 파일에 둔다. 뽑기 저장소와 같은 기준이다. */
export function getOmikujiBurnStore(): OmikujiBurnStore {
  if (cached) return cached;
  const db = d1Binding();
  cached = db ? createD1OmikujiBurnStore(db) : createFileOmikujiBurnStore(DATA_DIR);
  return cached;
}
