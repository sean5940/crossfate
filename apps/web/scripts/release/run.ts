/**
 * 배포 차례를 쥐는 실행기 (ADR-0043 2.2). `REQUIRED_BUILD_ENV` 는 실제 값이고 `runRelease`·
 * `runMigrateStep` 은 스텁이다. 본문은 TASK-2 가 채운다.
 */

import type { Clock } from "../../server/time.ts";
import type { ReleaseDeployedRecord, ReleaseMigrationRecord } from "./records.ts";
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

export interface MigrateResult {
  exitCode: 0 | 1;
  migration: ReleaseMigrationRecord | null;
}

/** 이관 단계만이다. 스텁은 종료 코드 1 과 빈 기록(null)을 돌려준다. */
export function runMigrateStep(
  _input: Pick<ReleaseInput, "mergeCommit" | "declaredMigrations">,
  _deps: Pick<ReleaseDeps, "target" | "clock" | "env" | "log">,
): Promise<MigrateResult> {
  return Promise.resolve({ exitCode: 1, migration: null });
}
