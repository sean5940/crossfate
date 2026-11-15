/* eslint-disable @typescript-eslint/no-unused-vars -- 후보·적용 몸체는 TASK-2 가 채우는 스텁 */
/**
 * 과거분 결과 가운데 표지를 붙일 후보를 내고 운영자가 고른 목록에만 표지 행을 더하는 모듈이다 (ADR-0031 6절).
 *
 * 지금은 스텁이라 칸마다 기본값을 낸다.
 * 운영자가 Node 로 직접 읽는 파일이라 상대 import 에 `.ts` 확장자를 붙이고 `@/` 별칭을 값 import 에 쓰지 않는다.
 */
import type { D1Database } from "@/lib/db/d1";

import type { SmokeMarkerStore } from "../smoke-marker/smoke-marker-store.ts";
import type { Period } from "./period.ts";
import type { ResultCreatedSource } from "./result-created-source.ts";

/** 과거분 표지 접두는 `marker.ts` 에 두고 여기서는 값 그대로 다시 내보낸다(ADR-0038 6절). */
export { BACKFILL_RUN_ID_PREFIX } from "../smoke-marker/marker.ts";

/** 배포 시각부터 30분이 배포 창이다. */
export const DEPLOY_WINDOW_MS = 30 * 60 * 1000;

/** 몸체는 `backfill-` 뒤에 `YYYYMMDDTHHmmssZ` 를 붙인다. */
export function backfillRunId(now: Date): string {
  return "";
}

/** 몸체는 줄마다 `parseIsoWithOffset` 로 읽고 `#` 줄·빈 줄을 건너뛴다. 꼴 오류면 던진다. */
export function parseDeployTimes(text: string): Date[] {
  return [];
}

/** 어떤 배포 시각 t 에 대해 `t <= createdAt < t + DEPLOY_WINDOW_MS` 이면 참이다. */
export function inDeployWindow(createdAt: Date, deploys: readonly Date[]): boolean {
  return false;
}

/** `purchases.target_id` 가운데 결제 확인된(`settled = 1`) 것이다. 상품·환불과 무관하다. */
export interface SettledPurchaseTargetSource {
  listSettledTargetIds(): Promise<ReadonlySet<string>>;
}

export function getSettledPurchaseTargetSource(): SettledPurchaseTargetSource {
  return { listSettledTargetIds: async () => new Set<string>() };
}

export function createD1SettledPurchaseTargetSource(db: D1Database): SettledPurchaseTargetSource {
  return { listSettledTargetIds: async () => new Set<string>() };
}

export interface UnmarkedResultWindow {
  resultId: string;
  window: "in" | "out";
}

/** `unmarked` 는 기간 안 표지 없는 개인 결과 전부다(만든 시각 순, 후보와 상관없이). */
export interface BackfillCandidates {
  period: Period;
  deployCount: number;
  resultIds: string[];
  unmarked: UnmarkedResultWindow[];
  unmarkedResults: number;
  unmarkedInWindow: number;
  windowSharePercent: number | null;
}

export function selectBackfillCandidates(
  results: ReadonlyArray<{ id: string; createdAt: Date }>,
  settledTargetIds: ReadonlySet<string>,
  marked: ReadonlySet<string>,
  deploys: readonly Date[],
  period: Period,
): BackfillCandidates {
  return {
    period,
    deployCount: 0,
    resultIds: [],
    unmarked: [],
    unmarkedResults: 0,
    unmarkedInWindow: 0,
    windowSharePercent: null,
  };
}

/** 몸체는 `#` 머리 줄 하나 뒤에 한 줄에 아이디 하나를 적는다. */
export function formatCandidateList(candidates: BackfillCandidates): string {
  return "";
}

export function parseCandidateList(text: string): string[] {
  return [];
}

export function formatBackfillCandidates(candidates: BackfillCandidates): string[] {
  return [];
}

export interface BackfillApplyResult {
  runId: string;
  appliedAt: Date;
  listed: number;
  skippedMissing: number;
  added: number;
}

export interface BackfillApplyDeps {
  results: ResultCreatedSource;
  markers: SmokeMarkerStore;
}

export async function applyBackfill(
  listText: string,
  deps: BackfillApplyDeps,
  now: Date,
): Promise<BackfillApplyResult> {
  return { runId: "", appliedAt: now, listed: 0, skippedMissing: 0, added: 0 };
}

export function formatBackfillApply(result: BackfillApplyResult): string[] {
  return [];
}

/** `listed` 는 중복을 뺀 목록 수다. `skippedSmokeRun` 은 `backfill-` 가 아닌 표지, `skippedUnmarked` 는 표지가 없는 아이디다. */
export interface BackfillRemoveResult {
  listed: number;
  removed: number;
  removedResultIds: string[];
  skippedSmokeRun: string[];
  skippedUnmarked: string[];
}

/**
 * 몸체는 목록을 `parseCandidateList` 로 읽어 중복을 빼고 `listMarkers` 로 표지를 본 뒤
 * `backfill-` 표지만 `removeBackfillMarkers` 한 번으로 지운다.
 */
export async function removeBackfill(listText: string, markers: SmokeMarkerStore): Promise<BackfillRemoveResult> {
  return { listed: 0, removed: 0, removedResultIds: [], skippedSmokeRun: [], skippedUnmarked: [] };
}

/** 몸체는 끝 줄에 `{"record":"smoke_marker_removed",…}` JSON 을 낸다. */
export function formatBackfillRemove(result: BackfillRemoveResult): string[] {
  return [];
}
