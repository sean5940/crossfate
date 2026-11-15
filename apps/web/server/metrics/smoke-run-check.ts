/**
 * 연기 테스트가 낸 실행 요약을 읽어 표지 없는 결과가 남았는지 점검하는 모듈이다 (ADR-0031 2.5·6절, ADR-0038 2.3·6절).
 *
 * 두 모드가 있다. 요약 모드(`checkSmokeRun`)는 요약 줄의 아이디를 보고, 시각 창 모드(`checkSmokeWindow`)는
 * 요약이 없는 실행을 위해 시작부터 끝 뒤 15분 미만에 만든 개인 결과를 본다. 둘 다 읽기만 한다.
 *
 * `SmokeRunSummary` 는 `scripts/smoke-lib.d.mts` 의 같은 이름 타입과 따로 선언한다(scripts/ 는 apps/web/ 을 import 하지 않는다).
 * 운영자가 Node 로 직접 부르는 진입점(`scripts/ops/smoke-marker-check.ts`)이 import 하므로 상대 경로에 `.ts` 를 붙인다.
 */

import { formatKst } from "../time.ts";

export interface SmokeRunSummary {
  kind: "smoke_run_summary";
  runId: string;
  baseUrl: string;
  resultIds: string[];
  unmarkedResultIds: string[] | null;
  markerCheck: "ok" | "skipped" | "failed";
  aborted?: true;
}

const MARKER_CHECKS = new Set(["ok", "skipped", "failed"]);

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

/** JSON 으로 읽히고 `kind` 가 `smoke_run_summary` 인 줄만 고른다. 다른 JSON 줄(시작 줄 등)과 사람이 읽는 줄은 건너뛴다. */
function isSummaryLine(line: string): boolean {
  const trimmed = line.trim();
  if (!trimmed.startsWith("{") || !trimmed.includes('"smoke_run_summary"')) return false;
  try {
    return (JSON.parse(trimmed) as { kind?: unknown }).kind === "smoke_run_summary";
  } catch {
    // 깨진 요약 줄도 요약 줄 후보로 세어 아래에서 꼴 오류로 던진다.
    return true;
  }
}

/**
 * 마지막 `smoke_run_summary` JSON 줄을 읽는다. 시작 줄(`smoke_run_start`)은 읽지 않는다.
 * 줄이 없거나 JSON 이 깨졌거나 칸 꼴이 틀리면 던진다. `aborted` 칸은 없거나 `true` 여야 하고 다른 값이면 꼴 오류다.
 */
export function parseSmokeRunSummary(text: string): SmokeRunSummary {
  const line = text.split(/\r?\n/).filter(isSummaryLine).at(-1);
  if (line === undefined) throw new Error("smoke_run_summary 줄이 없다");

  let parsed: unknown;
  try {
    parsed = JSON.parse(line.trim());
  } catch {
    throw new Error("smoke_run_summary 줄의 JSON 을 읽을 수 없다");
  }
  const raw = parsed as Record<string, unknown>;
  if (
    typeof raw.runId !== "string" ||
    typeof raw.baseUrl !== "string" ||
    !isStringArray(raw.resultIds) ||
    !(raw.unmarkedResultIds === null || isStringArray(raw.unmarkedResultIds)) ||
    typeof raw.markerCheck !== "string" ||
    !MARKER_CHECKS.has(raw.markerCheck)
  ) {
    throw new Error("smoke_run_summary 줄의 칸 꼴이 맞지 않는다");
  }
  if ("aborted" in raw && raw.aborted !== true) {
    throw new Error("smoke_run_summary 줄의 aborted 칸은 true 만 쓴다");
  }

  const summary: SmokeRunSummary = {
    kind: "smoke_run_summary",
    runId: raw.runId,
    baseUrl: raw.baseUrl,
    resultIds: raw.resultIds,
    unmarkedResultIds: raw.unmarkedResultIds,
    markerCheck: raw.markerCheck as SmokeRunSummary["markerCheck"],
  };
  if (raw.aborted === true) summary.aborted = true;
  return summary;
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

/** 표지 없는 결과 수를 0·1~2·3 이상 세 칸으로 나눈다(1증분 hypothesis 3절의 조기 중단 3건). */
function leakOf(unmarked: number): LeakBucket {
  if (unmarked === 0) return "none";
  return unmarked <= 2 ? "1_2" : "3_or_more";
}

/**
 * 요약 모드다. 요약의 아이디 가운데 결과 표에 있고 표지 표에 없는 것을 낸다. 결과 표에 없는 아이디 수는 따로 센다.
 * 같은 아이디가 요약에 두 번 있어도 한 번만 센다. 중단 여부는 요약의 `aborted` 칸을 옮긴다.
 */
export function checkSmokeRun(
  summary: SmokeRunSummary,
  existingResultIds: ReadonlySet<string>,
  marked: ReadonlySet<string>,
): SmokeRunCheckResult {
  const ids = [...new Set(summary.resultIds)];
  const present = ids.filter((id) => existingResultIds.has(id));
  const unmarkedResultIds = present.filter((id) => !marked.has(id));
  return {
    mode: "summary",
    runId: summary.runId,
    aborted: summary.aborted === true,
    window: null,
    checked: ids.length,
    missingFromResults: ids.length - present.length,
    unmarked: unmarkedResultIds.length,
    unmarkedResultIds,
    leak: leakOf(unmarkedResultIds.length),
  };
}

/** `from <= createdAt < to + RUN_WINDOW_TAIL_MS` 이면 참이다. 끝은 반열린 구간이다. */
export function inRunWindow(createdAt: Date, window: SmokeRunWindow): boolean {
  const at = createdAt.getTime();
  return at >= window.from.getTime() && at < window.to.getTime() + RUN_WINDOW_TAIL_MS;
}

/**
 * 시각 창 모드다. 창 안에 만든 개인 결과를 세고 그 가운데 표지 없는 것을 만든 시각 순으로 낸다.
 * 중단 여부는 모르므로 aborted 는 null 이고 결과 목록에서 고르므로 missingFromResults 는 0 이다.
 * from 이 to 보다 늦으면 던진다.
 */
export function checkSmokeWindow(
  results: ReadonlyArray<{ id: string; createdAt: Date }>,
  marked: ReadonlySet<string>,
  window: SmokeRunWindow,
  runId: string | null = null,
): SmokeRunCheckResult {
  if (window.from.getTime() > window.to.getTime()) {
    throw new Error("점검 창의 시작이 끝보다 늦다");
  }
  const inside = results
    .filter((row) => inRunWindow(row.createdAt, window))
    .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime() || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  const unmarkedResultIds = inside.filter((row) => !marked.has(row.id)).map((row) => row.id);
  return {
    mode: "window",
    runId,
    aborted: null,
    window,
    checked: inside.length,
    missingFromResults: 0,
    unmarked: unmarkedResultIds.length,
    unmarkedResultIds,
    leak: leakOf(unmarkedResultIds.length),
  };
}

/**
 * 사람이 읽는 줄 뒤에 JSON 한 줄 `{"record":"smoke_run_checked",…}` 을 낸다(EVT-scripts-smoke-mjs-db-i2-02 기록).
 * 요약 모드는 `중단된 실행: 예|아니오`, 시각 창 모드는 `점검 창: <from>~<to> + 15분` 한 줄이 든다.
 * 결과 아이디 밖의 값은 싣지 않는다.
 */
export function formatSmokeRunCheck(result: SmokeRunCheckResult, checkedAt: Date): string[] {
  const modeLine =
    result.mode === "window" && result.window !== null
      ? `점검 창: ${formatKst(result.window.from)}~${formatKst(result.window.to)} + 15분`
      : `중단된 실행: ${result.aborted === true ? "예" : "아니오"}`;
  const window =
    result.window === null ? null : { from: result.window.from.toISOString(), to: result.window.to.toISOString() };
  return [
    `실행 아이디: ${result.runId ?? "없음"}`,
    `점검 시각: ${formatKst(checkedAt)}`,
    modeLine,
    `확인한 결과: ${result.checked}건 (결과 표에 없음 ${result.missingFromResults}건)`,
    `표지 없는 결과: ${result.unmarked}건`,
    ...result.unmarkedResultIds.map((id) => `표지 없음 ${id}`),
    JSON.stringify({
      record: "smoke_run_checked",
      mode: result.mode,
      runId: result.runId,
      aborted: result.aborted,
      window,
      checked: result.checked,
      missingFromResults: result.missingFromResults,
      unmarked: result.unmarked,
      unmarkedResultIds: result.unmarkedResultIds,
      leak: result.leak,
    }),
  ];
}
