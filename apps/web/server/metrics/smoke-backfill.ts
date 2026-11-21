/**
 * 과거분 결과 가운데 표지를 붙일 후보를 내고 운영자가 고른 목록에만 표지 행을 더하거나 빼는 모듈이다 (ADR-0031 6절, ADR-0038 2.4·2.5).
 *
 * 후보는 기간 `[from, to)` 에 만든 표지 없는 결과 가운데 배포 창 안이고 결제 확인 구매가 없는 결과다.
 * 후보를 내는 함수는 아무것도 쓰지 않는다. 적용과 빼기만 표지 표에 쓰고 결과 표와 구매 표는 읽기만 한다.
 * 운영자가 Node 로 직접 읽는 파일이라 상대 import 에 `.ts` 확장자를 붙이고 `@/` 별칭을 값 import 에 쓰지 않는다.
 * 파일 저장소 모듈은 쓸 때 늦게 불러온다.
 */
import type { D1Database } from "@/lib/db/d1";

import { BACKFILL_RUN_ID_PREFIX } from "../smoke-marker/marker.ts";
import type { SmokeMarkerStore } from "../smoke-marker/smoke-marker-store.ts";
import { formatKst, parseIsoWithOffset } from "../time.ts";
import { inPeriod, ratePercent } from "./period.ts";
import type { Period } from "./period.ts";
import type { ResultCreatedSource } from "./result-created-source.ts";

/** 과거분 표지 접두는 `marker.ts` 에 두고 여기서는 값 그대로 다시 내보낸다(ADR-0038 6절). */
export { BACKFILL_RUN_ID_PREFIX } from "../smoke-marker/marker.ts";

/** 배포 시각부터 30분이 배포 창이다. */
export const DEPLOY_WINDOW_MS = 30 * 60 * 1000;

/** `backfill-` 뒤에 적용 시각의 UTC `YYYYMMDDTHHmmssZ` 를 붙인다. */
export function backfillRunId(now: Date): string {
  const utc = now.toISOString().slice(0, 19).replace(/[-:]/g, "");
  return `${BACKFILL_RUN_ID_PREFIX}${utc}Z`;
}

/** 줄마다 `parseIsoWithOffset` 로 읽고 `#` 줄·빈 줄은 건너뛴다. 꼴이 틀린 줄이 있으면 줄 번호를 담아 던진다. */
export function parseDeployTimes(text: string): Date[] {
  const times: Date[] = [];
  text.split(/\r?\n/).forEach((raw, index) => {
    const line = raw.trim();
    if (line === "" || line.startsWith("#")) return;
    try {
      times.push(parseIsoWithOffset(line));
    } catch {
      throw new Error(`배포 시각 ${index + 1}번째 줄을 읽을 수 없다: ${line} (오프셋이 든 ISO 8601 시각이어야 한다)`);
    }
  });
  return times;
}

/** 어떤 배포 시각 t 에 대해 `t <= createdAt < t + DEPLOY_WINDOW_MS` 이면 참이다. */
export function inDeployWindow(createdAt: Date, deploys: readonly Date[]): boolean {
  const at = createdAt.getTime();
  return deploys.some((deploy) => at >= deploy.getTime() && at < deploy.getTime() + DEPLOY_WINDOW_MS);
}

/** `purchases.target_id` 가운데 결제 확인된(`settled = 1`) 것이다. 상품·환불과 무관하다. */
export interface SettledPurchaseTargetSource {
  listSettledTargetIds(): Promise<ReadonlySet<string>>;
}

export function createD1SettledPurchaseTargetSource(db: D1Database): SettledPurchaseTargetSource {
  return {
    async listSettledTargetIds() {
      const res = await db.prepare("select target_id from purchases where settled = 1").run<{ target_id: string }>();
      return new Set(res.results.map((row) => row.target_id));
    },
  };
}

function createFileSettledPurchaseTargetSource(dir: string): SettledPurchaseTargetSource {
  return {
    async listSettledTargetIds() {
      const db = await (await import("../../lib/db/file.ts")).loadFileDb(dir);
      return new Set(
        Object.values(db.purchases)
          .filter((purchase) => purchase.settled)
          .map((purchase) => purchase.targetId),
      );
    },
  };
}

/** D1 바인딩이 있으면 D1 을 읽고 없으면 `DATA_DIR` 파일을 읽는다. 처음 읽을 때 한 번 고른다. */
export function getSettledPurchaseTargetSource(): SettledPurchaseTargetSource {
  let chosen: Promise<SettledPurchaseTargetSource> | null = null;
  const choose = () => {
    chosen ??= (async () => {
      const binding = (await import("../../lib/db/index.ts")).d1Binding();
      if (binding) return createD1SettledPurchaseTargetSource(binding);
      return createFileSettledPurchaseTargetSource((await import("../../lib/db/file.ts")).DATA_DIR);
    })();
    return chosen;
  };
  return { listSettledTargetIds: async () => (await choose()).listSettledTargetIds() };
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
  const unmarkedRows = results
    .filter((result) => inPeriod(result.createdAt, period) && !marked.has(result.id))
    .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime() || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));

  const unmarked: UnmarkedResultWindow[] = [];
  const resultIds: string[] = [];
  for (const result of unmarkedRows) {
    const inWindow = inDeployWindow(result.createdAt, deploys);
    unmarked.push({ resultId: result.id, window: inWindow ? "in" : "out" });
    if (inWindow && !settledTargetIds.has(result.id)) resultIds.push(result.id);
  }
  const unmarkedInWindow = unmarked.filter((row) => row.window === "in").length;
  return {
    period,
    deployCount: deploys.length,
    resultIds,
    unmarked,
    unmarkedResults: unmarked.length,
    unmarkedInWindow,
    windowSharePercent: ratePercent(unmarkedInWindow, unmarked.length),
  };
}

/** `#` 머리 줄 하나 뒤에 한 줄에 아이디 하나를 적는다. */
export function formatCandidateList(candidates: BackfillCandidates): string {
  const header = `# 기간 ${formatKst(candidates.period.from)} ~ ${formatKst(candidates.period.to)}`;
  return `${[header, ...candidates.resultIds].join("\n")}\n`;
}

/** `#` 줄과 빈 줄을 건너뛰고 줄마다 `trim` 한 아이디를 낸다. 같은 아이디가 여럿이어도 그대로 낸다. */
export function parseCandidateList(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line !== "" && !line.startsWith("#"));
}

export function formatBackfillCandidates(candidates: BackfillCandidates): string[] {
  const { period } = candidates;
  const from = formatKst(period.from);
  const to = formatKst(period.to);
  const share = candidates.windowSharePercent === null ? "계산 불가" : `${candidates.windowSharePercent}%`;
  return [
    `기간 ${from} ~ ${to} (끝 제외)`,
    `배포 시각 ${candidates.deployCount}건`,
    `후보 ${candidates.resultIds.length}건`,
    ...candidates.resultIds,
    `표지 없는 결과 ${candidates.unmarkedResults}건 중 배포 창 안 ${candidates.unmarkedInWindow}건 (${share})`,
    ...candidates.unmarked.map((row) =>
      JSON.stringify({ record: "unmarked_result", resultId: row.resultId, window: row.window }),
    ),
    JSON.stringify({
      record: "unmarked_result_summary",
      from,
      to,
      deploys: candidates.deployCount,
      candidates: candidates.resultIds.length,
      unmarkedResults: candidates.unmarkedResults,
      unmarkedInWindow: candidates.unmarkedInWindow,
      windowSharePercent: candidates.windowSharePercent,
    }),
  ];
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

/**
 * 목록의 아이디 가운데 결과 표에 있는 것만 한 번에 표지한다. `listed` 는 중복을 뺀 목록 수다.
 * 이미 표지가 있는 아이디는 저장소가 건너뛰어 `added` 에 들지 않는다.
 */
export async function applyBackfill(
  listText: string,
  deps: BackfillApplyDeps,
  now: Date,
): Promise<BackfillApplyResult> {
  const ids = [...new Set(parseCandidateList(listText))];
  const existing = new Set((await deps.results.listResultsCreated()).map((result) => result.id));
  const present = ids.filter((id) => existing.has(id));
  const runId = backfillRunId(now);
  const { added } = present.length === 0 ? { added: 0 } : await deps.markers.addMarkers(present, runId, now);
  return { runId, appliedAt: now, listed: ids.length, skippedMissing: ids.length - present.length, added };
}

export function formatBackfillApply(result: BackfillApplyResult): string[] {
  const appliedAt = formatKst(result.appliedAt);
  return [
    `실행 아이디: ${result.runId}`,
    `적용 시각: ${appliedAt}`,
    `목록 아이디 ${result.listed}건`,
    `결과 표에 없어 건너뜀 ${result.skippedMissing}건`,
    `표지를 더함 ${result.added}건`,
    JSON.stringify({
      record: "smoke_marker_backfill_applied",
      runId: result.runId,
      appliedAt,
      listed: result.listed,
      skippedMissing: result.skippedMissing,
      added: result.added,
    }),
  ];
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
 * 목록을 읽어 중복을 빼고 `listMarkers` 로 표지를 본 뒤 `backfill-` 표지만 `removeBackfillMarkers` 한 번으로 지운다.
 * 읽은 뒤 지우기 전에 표지가 바뀌어 지워지지 않은 아이디는 세 배열 어디에도 넣지 않는다.
 */
export async function removeBackfill(listText: string, markers: SmokeMarkerStore): Promise<BackfillRemoveResult> {
  const ids = [...new Set(parseCandidateList(listText))];
  const runIds = new Map((await markers.listMarkers(ids)).map((row) => [row.resultId, row.runId] as const));
  const backfillIds = ids.filter((id) => runIds.get(id)?.startsWith(BACKFILL_RUN_ID_PREFIX));
  const { removed } = backfillIds.length === 0 ? { removed: [] } : await markers.removeBackfillMarkers(backfillIds);
  return {
    listed: ids.length,
    removed: removed.length,
    removedResultIds: removed,
    skippedSmokeRun: ids.filter((id) => runIds.has(id) && !backfillIds.includes(id)),
    skippedUnmarked: ids.filter((id) => !runIds.has(id)),
  };
}

/** 끝 줄은 `{"record":"smoke_marker_removed",…}` JSON 이다. 지표 이벤트가 아니다. */
export function formatBackfillRemove(result: BackfillRemoveResult): string[] {
  return [
    `목록 아이디 ${result.listed}건`,
    `지운 표지 ${result.removed}건`,
    `건너뜀 연기 테스트 표지 ${result.skippedSmokeRun.length}건`,
    `건너뜀 표지 없음 ${result.skippedUnmarked.length}건`,
    ...result.removedResultIds.map((id) => `지움 ${id}`),
    ...result.skippedSmokeRun.map((id) => `건너뜀 연기 테스트 표지 ${id}`),
    ...result.skippedUnmarked.map((id) => `건너뜀 표지 없음 ${id}`),
    JSON.stringify({ record: "smoke_marker_removed", ...result }),
  ];
}
