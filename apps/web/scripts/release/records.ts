/**
 * 배포 기록 둘과 리포트 줄 (ADR-0043 2.7).
 */

import { RELEASE_OUTCOME_LABELS_KO, type ReleaseOutcome, type ReleaseStep } from "./types.ts";

export const ON_TIME_LIMIT_SECONDS = 600;

/** 시각 칸은 UTC `Z` 꼴 ISO 문자열이다. `failedStep`·`failedCheck` 는 한국어 표지다. */
export interface ReleaseDeployedRecord {
  record: "release_deployed";
  mergeCommit: string;
  mergeCommitAt: string;
  previewSmokePassedAt: string | null;
  prodLiveAt: string | null;
  finishedAt: string;
  humanApprovals: number;
  outcome: ReleaseOutcome;
  on_time: "yes" | "no";
  elapsedSeconds: number | null;
  failedStep: string | null;
  failedCheck: string | null;
  reason: string | null;
  versionId: string | null;
  previousVersionId: string | null;
  rolledBackAt: string | null;
  rewindPoint: string | null;
  steps: Array<{ step: ReleaseStep; endedAt: string }>;
  watch: { requests: number; serverErrors: number } | null;
}

export type MigrationSequence = "clean" | "halted" | "violation" | "unbookmarked";

export interface ReleaseMigrationRecord {
  record: "release_migration_applied";
  mergeCommit: string;
  rewindPoint: string | null;
  rewindPointAt: string | null;
  pending: string[];
  applied: string[];
  failed: string | null;
  appliedAt: string | null;
  declaredCount: number;
  declared: "yes" | "no";
  sequence: MigrationSequence;
}

/** live 이고 승인 0 이고 병합 커밋 시각부터 운영 반영 끝 시각까지가 한도 이하일 때만 yes 다. */
export function onTime(
  record: Pick<ReleaseDeployedRecord, "outcome" | "humanApprovals" | "mergeCommitAt" | "prodLiveAt">,
): "yes" | "no" {
  if (record.outcome !== "live" || record.humanApprovals !== 0 || record.prodLiveAt === null) return "no";
  const seconds = (Date.parse(record.prodLiveAt) - Date.parse(record.mergeCommitAt)) / 1000;
  return Number.isFinite(seconds) && seconds <= ON_TIME_LIMIT_SECONDS ? "yes" : "no";
}

/** 2.7 의 순서 판정이다. unbookmarked → violation → halted → clean 순으로 먼저 맞는 값이다. */
export function migrationSequence(input: {
  rewindPoint: string | null;
  pending: readonly string[];
  applied: readonly string[];
  codeAlreadyLive: boolean;
}): MigrationSequence {
  if (input.rewindPoint === null && input.applied.length > 0) return "unbookmarked";
  if (input.codeAlreadyLive) return "violation";
  if (input.applied.length < input.pending.length) return "halted";
  return "clean";
}

/** JSON 한 줄이다. */
export function formatRecordLine(record: ReleaseDeployedRecord | ReleaseMigrationRecord): string {
  return JSON.stringify(record);
}

const NONE = "없음";

function orNone(value: string | null | undefined): string {
  return value === null || value === undefined || value === "" ? NONE : value;
}

/** `- <표지>: <값>` 꼴의 줄이다. */
export function renderReleaseReport(
  deployed: ReleaseDeployedRecord,
  migration: ReleaseMigrationRecord | null,
): string[] {
  const line = (label: string, value: string): string => `- ${label}: ${value}`;
  const lines = [
    line("병합 커밋 시각", orNone(deployed.mergeCommitAt)),
    line("미리보기 스모크 통과 시각", orNone(deployed.previewSmokePassedAt)),
    line("되감기 지점 기록 시각", orNone(migration?.rewindPointAt)),
    line("북마크 값", orNone(migration?.rewindPoint)),
    line("적용한 이관", orNone(migration?.applied.join(", "))),
    line("이관 적용 시각", orNone(migration?.appliedAt)),
    line("운영 반영 끝 시각", orNone(deployed.prodLiveAt)),
    line("사람 승인 기록 수", String(deployed.humanApprovals)),
    line("끝난 꼴", RELEASE_OUTCOME_LABELS_KO[deployed.outcome]),
  ];

  if (deployed.failedStep !== null) lines.push(line("실패 단계", deployed.failedStep));
  if (deployed.failedCheck !== null) lines.push(line("실패한 확인", deployed.failedCheck));
  if (migration?.failed) lines.push(line("실패한 이관", migration.failed));
  if (deployed.reason !== null) lines.push(line("사유", deployed.reason));

  if (deployed.rolledBackAt !== null) {
    const bookmark = migration?.rewindPoint ?? deployed.rewindPoint;
    lines.push(line("돌린 시각", deployed.rolledBackAt));
    lines.push(line("스스로 되돌림", "예"));
    lines.push(
      line(
        "되감기 명령(사람이 정한다)",
        bookmark === null || bookmark === undefined
          ? NONE
          : `wrangler d1 time-travel restore <운영 D1 이름> --bookmark=${bookmark}`,
      ),
    );
  }
  return lines;
}
