/**
 * 배포 차례를 쥐는 실행기 (ADR-0043 2.2). `REQUIRED_BUILD_ENV` 는 실제 값이고 `runRelease` 는
 * 아직 스텁이다. 이관 단계 `runMigrateStep` 은 2.5 대로 채웠다.
 */

import { readFileSync } from "node:fs";

import type { Clock } from "../../server/time.ts";
import { formatRecordLine, migrationSequence, type ReleaseDeployedRecord, type ReleaseMigrationRecord } from "./records.ts";
import { redactSecrets } from "./redact.ts";
import type { SmokeDriver } from "./preview-smoke.ts";
import type { ReleaseConfig, ReleaseTarget } from "./types.ts";
import type { WatchProbe } from "./watch.ts";

/**
 * 운영 빌드가 읽고 빌드하는 셸이나 `.env.production` 에서 와야 하는 값이다. `NEXT_PUBLIC_SITE_URL` 은
 * 빌드 때 코드에 박힌다. 켜진 언어·스위치 셋(`ENABLED_LOCALES`·`GLOBAL_LAUNCH`·`GLOBAL_SALES`)은 비어도
 * 되는 값이라 필수에 넣지 않는다(`apps/web/.env.example`).
 */
export const REQUIRED_BUILD_ENV: readonly string[] = ["NEXT_PUBLIC_SITE_URL"];

/** `humanApprovals` 기본은 0 이다. */
export interface ReleaseInput {
  mergeCommit: string;
  mergeCommitAt: Date;
  declaredMigrations: readonly string[];
  humanApprovals?: number;
}

export interface ReleaseDeps {
  target: ReleaseTarget;
  smoke: SmokeDriver;
  probe: WatchProbe;
  clock: Clock;
  sleep(ms: number): Promise<void>;
  env: Readonly<Record<string, string | undefined>>;
  config: ReleaseConfig;
  configAccountId: string | null;
  build(): Promise<void>;
  log(line: string): void;
}

export interface ReleaseResult {
  exitCode: 0 | 1 | 2 | 3 | 4;
  deployed: ReleaseDeployedRecord;
  migration: ReleaseMigrationRecord | null;
  report: string[];
}

function emptyDeployed(input: Pick<ReleaseInput, "mergeCommit" | "mergeCommitAt">, now: Date): ReleaseDeployedRecord {
  return {
    record: "release_deployed",
    mergeCommit: input.mergeCommit,
    mergeCommitAt: input.mergeCommitAt.toISOString(),
    previewSmokePassedAt: null,
    prodLiveAt: null,
    finishedAt: now.toISOString(),
    humanApprovals: 0,
    outcome: "halted",
    on_time: "no",
    elapsedSeconds: null,
    failedStep: null,
    failedCheck: null,
    reason: null,
    versionId: null,
    previousVersionId: null,
    rolledBackAt: null,
    rewindPoint: null,
    steps: [],
    watch: null,
  };
}

/** 스텁은 빈 기록과 종료 코드 1 을 돌려준다. throw 하지 않는다. */
export function runRelease(input: ReleaseInput, deps: ReleaseDeps): Promise<ReleaseResult> {
  return Promise.resolve({
    exitCode: 1,
    deployed: emptyDeployed(input, deps.clock.now()),
    migration: null,
    report: [],
  });
}

function errorText(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

/**
 * 저장소 `.env.production` 의 `KEY=VALUE` 줄을 읽는다. 빌드가 읽는 비밀 아닌 값이라 필수 값 검사에
 * 합친다. 파일이 없거나 못 읽으면 빈 값이고 검사가 빠진 이름을 댄다.
 */
function readEnvProduction(): Record<string, string> {
  const out: Record<string, string> = {};
  try {
    const text = readFileSync(new URL("../../.env.production", import.meta.url), "utf8");
    for (const raw of text.split(/\r?\n/)) {
      const line = raw.trim();
      if (line === "" || line.startsWith("#")) continue;
      const eq = line.indexOf("=");
      if (eq <= 0) continue;
      out[line.slice(0, eq).trim()] = line.slice(eq + 1).trim();
    }
  } catch {
    // 파일이 없는 환경이다.
  }
  return out;
}

interface MigrateCore {
  exitCode: 0 | 1;
  migration: ReleaseMigrationRecord | null;
  /** 실패했을 때 어느 단계였는지와 사유다. */
  failure: { step: "rewind_point" | "migrate"; reason: string } | null;
  /** 단계가 끝난 시각이다. 건너뛰었거나 못 끝냈으면 null. */
  rewindEndedAt: string | null;
  migrateEndedAt: string | null;
}

/** 2.5 전부다. `runMigrateStep` 과 `runRelease` 가 같은 이 함수를 쓴다. throw 하지 않는다. */
async function migrateCore(
  input: Pick<ReleaseInput, "mergeCommit" | "declaredMigrations">,
  deps: Pick<ReleaseDeps, "target" | "clock" | "env" | "log">,
  codeAlreadyLive: boolean,
): Promise<MigrateCore> {
  const { target, clock } = deps;
  const emit = (record: ReleaseMigrationRecord): void => {
    deps.log(redactSecrets(formatRecordLine(record), deps.env));
  };

  let pending: string[];
  try {
    pending = await target.listPendingMigrations("production");
  } catch (error) {
    return {
      exitCode: 1,
      migration: null,
      failure: { step: "rewind_point", reason: `아직 적용하지 않은 이관을 읽지 못했다: ${errorText(error)}` },
      rewindEndedAt: null,
      migrateEndedAt: null,
    };
  }
  if (pending.length === 0) {
    return { exitCode: 0, migration: null, failure: null, rewindEndedAt: null, migrateEndedAt: null };
  }

  const base = {
    record: "release_migration_applied" as const,
    mergeCommit: input.mergeCommit,
    pending: [...pending],
    declaredCount: input.declaredMigrations.length,
    declared: input.declaredMigrations.length > 0 ? ("yes" as const) : ("no" as const),
  };

  // 북마크를 읽지 못하면 이관을 하나도 적용하지 않는다. 북마크 없이 적용을 부르는 길은 없다.
  let rewindPoint: string;
  try {
    rewindPoint = await target.recordRewindPoint();
    if (typeof rewindPoint !== "string" || rewindPoint === "") throw new Error("북마크 값이 비어 있다");
  } catch (error) {
    const migration: ReleaseMigrationRecord = {
      ...base,
      rewindPoint: null,
      rewindPointAt: null,
      applied: [],
      failed: null,
      appliedAt: null,
      sequence: migrationSequence({ rewindPoint: null, pending, applied: [], codeAlreadyLive }),
    };
    emit(migration);
    return {
      exitCode: 1,
      migration,
      failure: { step: "rewind_point", reason: `되감기 지점을 기록하지 못했다: ${errorText(error)}` },
      rewindEndedAt: null,
      migrateEndedAt: null,
    };
  }
  const rewindPointAt = clock.now().toISOString();

  let applyError: string | null = null;
  try {
    const result = await target.applyMigrations("production");
    if (!result.ok) applyError = result.error ?? "이관 적용이 실패했다";
  } catch (error) {
    applyError = errorText(error);
  }

  // 적용된 이관과 실패한 이관은 wrangler 글이 아니라 앞뒤 목록의 차로 정한다.
  let remaining: string[] | null = null;
  try {
    remaining = await target.listPendingMigrations("production");
  } catch (error) {
    applyError ??= `적용 뒤 남은 이관을 읽지 못했다: ${errorText(error)}`;
  }
  const appliedAt = clock.now().toISOString();
  const left = remaining;
  const applied = left === null ? [] : pending.filter((name) => !left.includes(name));
  const failed = left !== null && left.length > 0 ? (left[0] ?? null) : applyError !== null ? (pending[0] ?? null) : null;
  const ok = applyError === null && left !== null && left.length === 0;

  const migration: ReleaseMigrationRecord = {
    ...base,
    rewindPoint,
    rewindPointAt,
    applied,
    failed: ok ? null : failed,
    appliedAt,
    sequence: migrationSequence({ rewindPoint, pending, applied, codeAlreadyLive }),
  };
  emit(migration);
  if (ok) {
    return { exitCode: 0, migration, failure: null, rewindEndedAt: rewindPointAt, migrateEndedAt: appliedAt };
  }
  return {
    exitCode: 1,
    migration,
    failure: {
      step: "migrate",
      reason: applyError ?? `적용하지 못한 이관이 남았다: ${(left ?? []).join(", ")}`,
    },
    rewindEndedAt: rewindPointAt,
    migrateEndedAt: null,
  };
}

export interface MigrateResult {
  exitCode: 0 | 1;
  migration: ReleaseMigrationRecord | null;
}

/** 이관 단계(2.5)만이다. 아직 적용하지 않은 이관이 0건이면 종료 코드 0 과 null 이다. */
export async function runMigrateStep(
  input: Pick<ReleaseInput, "mergeCommit" | "declaredMigrations">,
  deps: Pick<ReleaseDeps, "target" | "clock" | "env" | "log">,
): Promise<MigrateResult> {
  const core = await migrateCore(input, deps, false);
  return { exitCode: core.exitCode, migration: core.migration };
}
