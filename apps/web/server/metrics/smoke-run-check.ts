/* eslint-disable @typescript-eslint/no-unused-vars -- 해석·점검 몸체는 TASK-2 가 채우는 스텁 */
/**
 * 연기 테스트가 낸 실행 요약을 읽어 표지 없는 결과가 남았는지 점검하는 모듈이다 (ADR-0031 6절).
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
}

/** 마지막 `smoke_run_summary` JSON 줄을 읽는다. 몸체는 줄이 없거나 꼴이 틀리면 던진다. */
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

export interface SmokeRunCheckResult {
  runId: string;
  checked: number;
  missingFromResults: number;
  unmarked: number;
  unmarkedResultIds: string[];
  leak: LeakBucket;
}

export function checkSmokeRun(
  summary: SmokeRunSummary,
  existingResultIds: ReadonlySet<string>,
  marked: ReadonlySet<string>,
): SmokeRunCheckResult {
  return { runId: "", checked: 0, missingFromResults: 0, unmarked: 0, unmarkedResultIds: [], leak: "none" };
}

/** 몸체는 끝 줄에 `{"record":"smoke_run_checked",…}` JSON 을 낸다. */
export function formatSmokeRunCheck(result: SmokeRunCheckResult, checkedAt: Date): string[] {
  return [];
}
