/**
 * 배포 기록 둘과 리포트 줄 (ADR-0043 2.7). `ON_TIME_LIMIT_SECONDS` 는 실제 값이고 함수는 스텁이다.
 * 본문은 TASK-1 이 채운다.
 */

import type { ReleaseOutcome, ReleaseStep } from "./types.ts";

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

export function onTime(
  _record: Pick<ReleaseDeployedRecord, "outcome" | "humanApprovals" | "mergeCommitAt" | "prodLiveAt">,
): "yes" | "no" {
  return "no";
}

/** 2.7 의 순서 판정이다. 스텁은 `halted` 를 돌려준다. */
export function migrationSequence(_input: {
  rewindPoint: string | null;
  pending: readonly string[];
  applied: readonly string[];
  codeAlreadyLive: boolean;
}): MigrationSequence {
  return "halted";
}

/** JSON 한 줄이다. 스텁은 `{}` 이다. */
export function formatRecordLine(_record: ReleaseDeployedRecord | ReleaseMigrationRecord): string {
  return "{}";
}

/** `- <표지>: <값>` 꼴의 줄이다. 스텁은 빈 목록이다. */
export function renderReleaseReport(
  _deployed: ReleaseDeployedRecord,
  _migration: ReleaseMigrationRecord | null,
): string[] {
  return [];
}
