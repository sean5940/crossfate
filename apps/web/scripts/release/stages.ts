/**
 * 실행기 두 단계의 계약 꼴 (하네스 계약 `release-stages/v1`).
 *
 * 운영 승인 관문을 켠 프로젝트에서 하네스는 개발 단계(`release:dev`, `dev-stage.ts`)와
 * 사람 승인 뒤의 운영 단계(`release:promote`, `promote-stage.ts`)를 따로 부른다. 관문이 꺼진 길과
 * 두 단계가 없는 옛 커밋은 지금처럼 `release:run`(`runRelease`) 하나로 돈다.
 * 계약 정본은 하네스 `~/.ai-config/references/sdlc/release.md` 9절 「실행기 두 단계」 다. 칸 이름은 하네스가 읽는 그대로다.
 *
 * 운영자가 Node 로 직접 읽는 파일이다. 상대 import 에 `.ts` 확장자를 붙이고 지워도 남는 문법만 쓴다.
 */

import type { EpicReleaseEntry } from "./finish.ts";
import type { ReleaseMigrationEvent } from "./measurement.ts";
import type { ReleaseDeployedRecord, ReleaseMigrationRecord } from "./records.ts";
import type { ReleaseDeps } from "./run.ts";
import type { MeasurementEnv } from "./types.ts";

export const STAGES_CONTRACT = "release-stages/v1";

/** 개발 단계 기록이다. 종료 코드 0 이면 `preview`·`candidate`·`active` 가 차 있고 `pendingMigrations` 가 목록이다. */
export interface DevStageRecord {
  contract: typeof STAGES_CONTRACT;
  stage: "dev";
  commit: string;
  preview: { url: string; versionId: string } | null;
  candidate: { versionId: string } | null;
  /** `commit` 은 운영 활성 판의 꼬리표 커밋이다. 꼬리표가 없으면 null 이다. */
  active: { versionId: string; commit: string | null } | null;
  /** 운영 D1 에 아직 적용하지 않은 이관 파일 이름이다. 빈 목록이 「이관 없음」 이고 읽지 못했으면 null 이다. */
  pendingMigrations: string[] | null;
  productionOrigin: string;
  report: string[];
}

export interface DevStageInput {
  commit: string;
  /** 이 실행을 부른 에픽이다. 없으면 git 에서 찾은 것만 쓴다(ADR-0058 2.1). */
  epic?: string;
  /** 측정 판이다. 기본 `production` 이다. */
  env?: MeasurementEnv;
}

export interface DevStageResult {
  exitCode: 0 | 1 | 2;
  record: DevStageRecord;
}

/** 실행기가 운영을 얼마나 바꿨는지다. 실제로 바꾼 만큼만 적고 모르면 `unknown` 이다. */
export type ChangedLevel = "none" | "db" | "code" | "unknown";

/** `release_migration_applied` 기록에 하네스가 읽는 `bookmark`(적용 앞 운영 D1 되감기 지점) 칸을 더한 꼴이다. */
export type StageMigrationRecord = ReleaseMigrationRecord & { bookmark: string | null };

export interface PromoteStageRecord {
  contract: typeof STAGES_CONTRACT;
  stage: "promote";
  commit: string;
  changed: ChangedLevel;
  /** 운영에 낸 버전이다. 내지 않았으면 null 이다. */
  versionId: string | null;
  /** 되돌릴 판이다. 늘 `--expect-active` 값이다. */
  previousVersionId: string;
  migration: StageMigrationRecord | null;
  deployed: ReleaseDeployedRecord;
  productionOrigin: string;
  report: string[];
}

export interface PromoteStageInput {
  commit: string;
  /** 개발 단계가 올린 후보 버전 id 다. 운영에 내는 버전은 이것 하나다. */
  version: string;
  /** 승인할 때 본 운영 활성 판이다. 되돌릴 판이기도 하다. */
  expectActive: string;
  /** 승인할 때 본 운영 D1 의 남은 이관 목록이다. 빈 목록이 「이관 없음」 이다. */
  expectMigrations: readonly string[];
  /** 이 커밋의 운영 승인 행이 있으면 1 이다. 승인 횟수가 아니다. */
  approvals: number;
  /** 올릴 커밋의 커미터 시각이다. */
  mergeCommitAt: Date;
  /** 이 실행을 부른 에픽이다. 없으면 git 에서 찾은 것만 쓴다(ADR-0058 2.1). */
  epic?: string;
  /** 측정 판이다. 기본 `production` 이다. */
  env?: MeasurementEnv;
}

export interface PromoteStageResult {
  exitCode: 0 | 1 | 2 | 3 | 4;
  record: PromoteStageRecord;
  /** 끝맺음(`finishRelease`)이 낸 에픽마다의 기록이다. `runRelease` 의 같은 이름 칸과 같은 꼴이다. */
  epics: EpicReleaseEntry[];
  migrationEvent: ReleaseMigrationEvent | null;
  measurement: { sent: boolean; reason: string | null };
}

/**
 * 운영 단계가 이관을 적용하기 전에 남기는 자기 기록이다. 같은 커밋·후보로 다시 돌 때 앞 실행을 알아보는 데만 쓴다.
 * 이 기록이 있고 `expected` 가 이번 승인 목록과 같을 때만 남은 이관을 승인 목록의 꼬리로 받는다.
 */
export interface MigrationJournalEntry {
  commit: string;
  version: string;
  expected: string[];
  applied: string[];
  bookmark: string | null;
  at: string;
}

export interface MigrationJournal {
  read(commit: string, version: string): Promise<MigrationJournalEntry | null>;
  write(entry: MigrationJournalEntry): Promise<void>;
}

export interface StageDeps extends ReleaseDeps {
  journal: MigrationJournal;
}

/** `--expect-migrations` 글을 이름 목록으로 읽는다. 빈 글은 「이관 없음」 이라 빈 목록이다. */
export function parseMigrationList(raw: string): string[] {
  return raw
    .split(",")
    .map((name) => name.trim())
    .filter((name) => name !== "");
}

export function sameList(a: readonly string[], b: readonly string[]): boolean {
  return a.length === b.length && a.every((name, i) => name === b[i]);
}

/** `part` 가 `whole` 의 끝쪽 이어진 부분인가. 빈 목록은 언제나 꼬리다. */
export function isTail(part: readonly string[], whole: readonly string[]): boolean {
  return part.length <= whole.length && sameList(part, whole.slice(whole.length - part.length));
}

export type ExpectationVerdict =
  | { ok: true; rerun: boolean; recognized: boolean }
  | { ok: false; rerun: boolean; reason: string };

/**
 * 운영 단계가 무엇이든 바꾸기 전에 승인 값을 실제 운영과 대조한다. 순수 함수다.
 * - 운영 활성 판이 이미 `version` 이면 재실행이다. 그때는 `expectActive` 확인을 건너뛴다.
 * - 남은 이관은 승인 목록과 같아야 한다. 꼬리만 남은 것은 앞 실행을 자기 이관 기록(`prior`)으로
 *   알아보고 그 기록의 승인 목록이 이번과 같을 때만 받는다.
 */
export function judgeExpectations(input: {
  activeVersion: string;
  pending: readonly string[];
  prior: MigrationJournalEntry | null;
  version: string;
  expectActive: string;
  expectMigrations: readonly string[];
}): ExpectationVerdict {
  const rerun = input.activeVersion === input.version;
  if (!rerun && input.activeVersion !== input.expectActive) {
    return { ok: false, rerun, reason: `운영 활성 판 ${input.activeVersion} 이 승인 때 본 판 ${input.expectActive} 과 달라 바꾸지 않았다` };
  }
  const recognized = input.prior !== null && sameList(input.prior.expected, input.expectMigrations);
  if (sameList(input.pending, input.expectMigrations) || (recognized && isTail(input.pending, input.expectMigrations))) {
    return { ok: true, rerun, recognized };
  }
  const text = (names: readonly string[]): string => (names.length === 0 ? "없음" : names.join(", "));
  return {
    ok: false,
    rerun,
    reason: `운영 D1 의 남은 이관(${text(input.pending)})이 승인 목록(${text(input.expectMigrations)})과 달라 바꾸지 않았다`,
  };
}

/** 기록 전체에서 비밀 값을 가린다. 기록은 JSON 으로만 나가므로 직렬화한 글에서 가린다. */
export function redactRecord<T>(record: T, redact: (text: string) => string): T {
  return JSON.parse(redact(JSON.stringify(record))) as T;
}

export function errorText(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}
