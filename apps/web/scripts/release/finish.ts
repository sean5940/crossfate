/**
 * 운영 반영의 끝맺음 (ADR-0058 2절). 관문을 켠 길(`release:promote`)과 끈 길(`release:run`)이 같은 이 함수를 쓴다.
 * 이번 반영에 실린 에픽 병합마다 기록 하나와 리포트 줄 묶음을 내고 측정 이벤트를 보낸다.
 *
 * 운영자가 Node 로 직접 읽는 파일이다. 상대 import 에 `.ts` 확장자를 붙이고 지워도 남는 문법만 쓴다.
 */

import type { Clock } from "../../server/time.ts";
import type { EpicMerge, GitLog } from "./git-log.ts";
import { toOutcome, type MeasurementSender, type ReleaseDeployedEvent, type ReleaseMigrationEvent } from "./measurement.ts";
import { onTime, renderReleaseReport } from "./records.ts";
import { redactSecrets } from "./redact.ts";
import type { ReleaseInput, ReleaseResult } from "./run.ts";

export interface EpicReleaseEntry {
  epic: string;
  merge: EpicMerge;
  carried: boolean;
  deployed: ReleaseDeployedEvent;
  report: string[];
}

export interface FinishInput {
  input: ReleaseInput;
  result: Omit<ReleaseResult, "epics" | "measurement">;
  previousCommit: string | null;
  destructive: string[];
  rootCheck: { status: number | null; textFound: boolean } | null;
  tagMissing: boolean;
}

/** 그 판에 에픽 병합이 하나도 없을 때 리포트 줄만 담는 칸의 이름이다(ADR-0058 2.2). 이 칸은 측정으로 보내지 않는다. */
export const NO_EPIC = "(none)";

const NONE = "none";

function orNone(value: string | null | undefined): string {
  return value === null || value === undefined || value === "" ? NONE : value;
}

/**
 * 실린 에픽 병합 목록이다. git 이 실패하면 빈 목록으로 본다. `--epic` 의 에픽이 없으면 `to` 를 그 에픽의
 * 병합으로 덧붙인다. 그래도 비면 `(none)` 칸 하나다.
 */
async function carriedMerges(finish: FinishInput, git: GitLog): Promise<EpicMerge[]> {
  const { input } = finish;
  let merges: EpicMerge[];
  try {
    merges = [...(await git.listEpicMerges(finish.previousCommit, input.mergeCommit))];
  } catch {
    merges = [];
  }
  const own: EpicMerge = {
    epic: input.epic ?? NO_EPIC,
    mergeCommit: input.mergeCommit,
    mergeCommitAt: input.mergeCommitAt.toISOString(),
    notBefore: null,
  };
  if (input.epic !== undefined && input.epic !== "" && !merges.some((merge) => merge.epic === input.epic)) merges.push(own);
  if (merges.length === 0) merges.push({ ...own, epic: NO_EPIC });
  return merges;
}

type FinishDeps = {
  git: GitLog;
  sender: MeasurementSender;
  clock: Clock;
  env: Readonly<Record<string, string | undefined>>;
  log(line: string): void;
};

type FinishOutput = {
  epics: EpicReleaseEntry[];
  migration: ReleaseMigrationEvent | null;
  measurement: { sent: boolean; reason: string | null };
};

/**
 * 차례 끝에 한 번 부른다. 에픽마다 `release_deployed` 이벤트와 리포트 줄을 만들고 이관 단계가 돌았으면
 * `release_migration_applied` 이벤트도 만든다. 보내기는 한 번이고 실패해도 결과를 바꾸지 않는다.
 * throw 하지 않는다. 안에서 무엇이 던져도 빈 기록과 보내지 못한 사유로 끝낸다. 부른 쪽의 결과와 종료 코드는 그대로다.
 */
export async function finishRelease(finish: FinishInput, deps: FinishDeps): Promise<FinishOutput> {
  try {
    return await finishCore(finish, deps);
  } catch (error) {
    const reason = redactSecrets(`끝맺음이 실패했다: ${error instanceof Error ? error.message : String(error)}`, deps.env);
    return { epics: [], migration: null, measurement: { sent: false, reason } };
  }
}

async function finishCore(finish: FinishInput, deps: FinishDeps): Promise<FinishOutput> {
  const { input, result } = finish;
  const deployed = result.deployed;
  const env = input.env ?? "production";
  const approvals = input.humanApprovals ?? deployed.humanApprovals;
  const liveAt = orNone(deployed.prodLiveAt);
  // 기록마다 다른 정수다. 끝난 시각의 초에 기록 순번을 더한다(ADR-0058 2.5).
  const finishedSeconds = Math.floor((Date.parse(deployed.finishedAt) || deps.clock.now().getTime()) / 1000);
  let sequence = 0;
  const nextSession = (): number => finishedSeconds + sequence++;

  const merges = await carriedMerges(finish, deps.git);
  const entries: Array<Omit<EpicReleaseEntry, "report">> = merges.map((merge) => {
    const carried = merge.mergeCommit !== input.mergeCommit;
    const elapsed =
      deployed.prodLiveAt === null ? null : (Date.parse(deployed.prodLiveAt) - Date.parse(merge.mergeCommitAt)) / 1000;
    const event: ReleaseDeployedEvent = {
      name: "release_deployed",
      params: {
        epic: merge.epic === NO_EPIC ? NONE : merge.epic,
        merge_commit: merge.mergeCommit,
        merge_commit_at: merge.mergeCommitAt,
        live_at: liveAt,
        elapsed_seconds: elapsed !== null && Number.isFinite(elapsed) ? elapsed : NONE,
        on_time: onTime({
          outcome: deployed.outcome,
          humanApprovals: approvals,
          mergeCommitAt: merge.mergeCommitAt,
          prodLiveAt: deployed.prodLiveAt,
        }),
        approvals,
        outcome: toOutcome(deployed.outcome),
        carried: carried ? "yes" : "no",
        date_conditioned: merge.notBefore !== null ? "yes" : "no",
        not_before: orNone(merge.notBefore),
        failed_step: orNone(deployed.failedStep),
        env,
        session_id: nextSession(),
        engagement_time_msec: 1,
      },
    };
    return { epic: merge.epic, merge, carried, deployed: event };
  });

  const record = result.migration;
  let migration: ReleaseMigrationEvent | null = null;
  if (record !== null) {
    const epics = entries.filter((entry) => entry.epic !== NO_EPIC);
    const epic = input.epic || epics[epics.length - 1]?.epic || NONE;
    migration = {
      name: "release_migration_applied",
      params: {
        epic,
        bookmark: orNone(record.rewindPoint),
        bookmark_at: orNone(record.rewindPointAt),
        applied_at: orNone(record.appliedAt),
        live_at: liveAt,
        declared: record.declaredCount,
        applied: record.applied.length,
        pending: record.pending.length,
        rewound: "no",
        // clean 은 그 차례의 운영 반영까지 끝났을 때만이다. 이관은 끝났지만 운영에 서지 못했으면 halted 다.
        sequence: record.sequence === "clean" && deployed.prodLiveAt === null ? "halted" : record.sequence,
        failed_migration: orNone(record.failed),
        destructive: finish.destructive.length > 0 ? "yes" : "no",
        env,
        session_id: nextSession(),
        engagement_time_msec: 1,
      },
    };
  }

  const events = [
    ...entries.filter((entry) => entry.epic !== NO_EPIC).map((entry) => entry.deployed),
    ...(migration === null ? [] : [migration]),
  ];
  let measurement: { sent: boolean; reason: string | null };
  if (events.length === 0) {
    measurement = { sent: false, reason: "보낼 기록이 없다" };
  } else {
    try {
      measurement = await deps.sender.send(events);
    } catch (error) {
      measurement = { sent: false, reason: error instanceof Error ? error.message : String(error) };
    }
  }
  if (measurement.reason !== null) measurement = { ...measurement, reason: redactSecrets(measurement.reason, deps.env) };
  deps.log(
    redactSecrets(
      `release_measurement sent=${measurement.sent ? "yes" : "no"} events=${events.length}${measurement.reason === null ? "" : ` reason=${measurement.reason}`}`,
      deps.env,
    ),
  );

  const extras = { destructive: finish.destructive, rootCheck: finish.rootCheck, tagMissing: finish.tagMissing, measurement };
  const epics = entries.map((entry) => ({
    ...entry,
    report: renderEpicReport(entry, result, extras).map((line) => redactSecrets(line, deps.env)),
  }));
  return { epics, migration, measurement };
}

/**
 * 에픽 하나의 리포트 줄이다. ADR-0043 2.7 줄 뒤에 함께 실림·날짜 조건 병합·지우거나 고치는 이관·
 * 운영 확인·버전 꼬리표·측정 기록 보냄 줄을 붙인다. 병합 커밋 시각과 정시 판정은 그 에픽의 병합 기준이다.
 */
export function renderEpicReport(
  entry: Omit<EpicReleaseEntry, "report">,
  result: Omit<ReleaseResult, "epics" | "measurement">,
  extras: {
    destructive: string[];
    rootCheck: { status: number | null; textFound: boolean } | null;
    tagMissing: boolean;
    measurement: { sent: boolean; reason: string | null };
  },
): string[] {
  const deployed = result.deployed;
  const line = (label: string, value: string): string => `- ${label}: ${value}`;
  const base = renderReleaseReport(
    {
      ...deployed,
      mergeCommit: entry.merge.mergeCommit,
      mergeCommitAt: entry.merge.mergeCommitAt,
      on_time: entry.deployed.params.on_time,
    },
    result.migration,
  );

  const live = deployed.prodLiveAt !== null;
  const check = extras.rootCheck;
  return [
    ...base,
    line("함께 실림", entry.carried ? `예(${deployed.mergeCommit})` : "아니오"),
    line("날짜 조건 병합", entry.merge.notBefore !== null ? `예(${entry.merge.notBefore})` : "아니오"),
    line("지우거나 고치는 이관", extras.destructive.length > 0 ? `있음(${extras.destructive.join(", ")})` : "없음"),
    line(
      "운영 / 확인",
      check === null ? "확인 안 함" : `${check.status ?? "응답 없음"}, 교차운세 ${check.textFound ? "있음" : "없음"}`,
    ),
    line("버전 꼬리표", !live ? "확인 안 함" : extras.tagMissing ? "없음" : "있음"),
    line("측정 기록 보냄", extras.measurement.sent ? "예" : `아니오(${extras.measurement.reason ?? "사유 없음"})`),
  ];
}
