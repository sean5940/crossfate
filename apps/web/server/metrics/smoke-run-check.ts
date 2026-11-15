/* eslint-disable @typescript-eslint/no-unused-vars -- 해석·점검 몸체는 뒤 task 가 채우는 스텁 */
/**
 * 연기 테스트가 낸 실행 요약을 읽어 표지 없는 결과가 남았는지 점검하는 모듈이다 (ADR-0031 6절, ADR-0038 6절).
 *
 * `SmokeRunSummary` 는 `scripts/smoke-lib.d.mts` 의 같은 이름 타입과 따로 선언한다(scripts/ 는 apps/web/ 을 import 하지 않는다).
 * 지금은 스텁이라 칸마다 기본값을 낸다.
 */

export interface SmokeRunSummary {
  kind: "smoke_run_summary";
  runId: string;
  baseUrl: string;
  resultIds: string[];
  unmarkedResultIds: string[] | null;
  markerCheck: "ok" | "skipped" | "failed";
  aborted?: true;
}

/** 마지막 `smoke_run_summary` JSON 줄을 읽는다. 몸체는 줄이 없거나 꼴이 틀리면 던진다(`aborted` 가 true 가 아닌 값이어도). */
export function parseSmokeRunSummary(text: string): SmokeRunSummary {
  return {
    kind: "smoke_run_summary",
    runId: "",
    baseUrl: "",
    resultIds: [],
    unmarkedResultIds: null,
    markerCheck: "skipped",
  };
}

export type LeakBucket = "none" | "1_2" | "3_or_more";

export type SmokeCheckMode = "summary" | "window";

export interface SmokeRunWindow {
  from: Date;
  to: Date;
}

/** 점검 창 끝에 더 보는 꼬리 시간이다(15분). */
export const RUN_WINDOW_TAIL_MS: number = 15 * 60 * 1000;

export interface SmokeRunCheckResult {
  mode: SmokeCheckMode;
  runId: string | null;
  aborted: boolean | null;
  window: SmokeRunWindow | null;
  checked: number;
  missingFromResults: number;
  unmarked: number;
  unmarkedResultIds: string[];
  leak: LeakBucket;
}

function emptyCheckResult(): SmokeRunCheckResult {
  return {
    mode: "summary",
    runId: null,
    aborted: null,
    window: null,
    checked: 0,
    missingFromResults: 0,
    unmarked: 0,
    unmarkedResultIds: [],
    leak: "none",
  };
}

/** 몸체는 mode `summary`, aborted 는 `summary.aborted === true`, window 는 null 이다. */
export function checkSmokeRun(
  summary: SmokeRunSummary,
  existingResultIds: ReadonlySet<string>,
  marked: ReadonlySet<string>,
): SmokeRunCheckResult {
  return emptyCheckResult();
}

/** 몸체는 `from <= createdAt < to + RUN_WINDOW_TAIL_MS` 이면 참이다. */
export function inRunWindow(createdAt: Date, window: SmokeRunWindow): boolean {
  return false;
}

/**
 * 몸체는 mode `window`, aborted null, missingFromResults 0 이고 창 안 결과만 센다.
 * unmarkedResultIds 는 창 안 표지 없는 결과를 만든 시각 순으로 둔다. from 이 to 보다 늦으면 던진다.
 */
export function checkSmokeWindow(
  results: ReadonlyArray<{ id: string; createdAt: Date }>,
  marked: ReadonlySet<string>,
  window: SmokeRunWindow,
  runId?: string | null,
): SmokeRunCheckResult {
  return emptyCheckResult();
}

/** 몸체는 끝 줄에 `{"record":"smoke_run_checked",…}` JSON 을 낸다. */
export function formatSmokeRunCheck(result: SmokeRunCheckResult, checkedAt: Date): string[] {
  return [];
}
