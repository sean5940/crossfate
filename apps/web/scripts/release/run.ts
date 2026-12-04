/**
 * 배포 차례를 쥐는 실행기 (ADR-0043 2.2). `REQUIRED_BUILD_ENV` 는 실제 값이고 `runRelease`·
 * `runMigrateStep` 은 스텁이다. 본문은 TASK-2 가 채운다.
 */

import type { Clock } from "../../server/time.ts";
import { checkDeployCredentials, formatDoctor } from "./doctor.ts";
import { evaluateSmoke, SMOKE_CHECK_LABELS_KO, type SmokeDriver } from "./preview-smoke.ts";
import {
  formatRecordLine,
  migrationSequence,
  onTime,
  renderReleaseReport,
  type ReleaseDeployedRecord,
  type ReleaseMigrationRecord,
} from "./records.ts";
import { redactSecrets } from "./redact.ts";
import { RELEASE_STEP_LABELS_KO, type ReleaseConfig, type ReleaseStep, type ReleaseTarget } from "./types.ts";
import { watchProduction, type WatchProbe } from "./watch.ts";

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

function emptyDeployed(
  input: Pick<ReleaseInput, "mergeCommit" | "mergeCommitAt" | "humanApprovals">,
  now: Date,
): ReleaseDeployedRecord {
  return {
    record: "release_deployed",
    mergeCommit: input.mergeCommit,
    mergeCommitAt: input.mergeCommitAt.toISOString(),
    previewSmokePassedAt: null,
    prodLiveAt: null,
    finishedAt: now.toISOString(),
    humanApprovals: input.humanApprovals ?? 0,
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

function errorText(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

export interface MigrateResult {
  exitCode: 0 | 1;
  migration: ReleaseMigrationRecord | null;
}

/**
 * 이관 단계(5·6단계)만 돈다. 운영 D1 에 적용하지 않은 이관이 0건이면 아무것도 하지 않고
 * `exitCode 0`·`migration null` 을 돌려준다. 되감기 지점(북마크)을 읽지 못하면 이관을 하나도 적용하지 않는다.
 * 운영 D1 을 되감는 호출은 없다.
 */
export async function runMigrateStep(
  input: Pick<ReleaseInput, "mergeCommit" | "declaredMigrations">,
  deps: Pick<ReleaseDeps, "target" | "clock" | "env" | "log">,
): Promise<MigrateResult> {
  const { target, clock, env } = deps;
  const log = (line: string): void => deps.log(redactSecrets(line, env));

  let pending: string[];
  try {
    pending = [...(await target.listPendingMigrations("production"))];
  } catch {
    return { exitCode: 1, migration: null };
  }
  if (pending.length === 0) return { exitCode: 0, migration: null };

  // 이 병합 커밋의 코드가 이미 운영에 떠 있으면 이관이 코드 뒤에 선 것이다(순서 위반 판정에 쓴다).
  let codeAlreadyLive = false;
  try {
    codeAlreadyLive = (await target.activeDeployment()).commit === input.mergeCommit;
  } catch {
    codeAlreadyLive = false;
  }

  const declaredCount = input.declaredMigrations.length;
  const base = {
    record: "release_migration_applied" as const,
    mergeCommit: input.mergeCommit,
    pending,
    declaredCount,
    declared: declaredCount > 0 ? ("yes" as const) : ("no" as const),
  };

  let rewindPoint: string | null = null;
  try {
    const bookmark = await target.recordRewindPoint();
    rewindPoint = bookmark === "" ? null : bookmark;
  } catch {
    rewindPoint = null;
  }
  if (rewindPoint === null) {
    const halted: ReleaseMigrationRecord = {
      ...base,
      rewindPoint: null,
      rewindPointAt: null,
      applied: [],
      failed: null,
      appliedAt: null,
      sequence: migrationSequence({ rewindPoint: null, pending, applied: [], codeAlreadyLive }),
    };
    log(formatRecordLine(halted));
    return { exitCode: 1, migration: halted };
  }
  const rewindPointAt = clock.now().toISOString();

  let applyOk = false;
  try {
    applyOk = (await target.applyMigrations("production")).ok;
  } catch {
    applyOk = false;
  }
  let remaining: string[];
  try {
    remaining = [...(await target.listPendingMigrations("production"))];
  } catch {
    remaining = pending;
  }
  const applied = pending.filter((name) => !remaining.includes(name));
  const failedRun = !applyOk || remaining.length > 0;
  const failed = failedRun ? (remaining[0] ?? null) : null;

  const migration: ReleaseMigrationRecord = {
    ...base,
    rewindPoint,
    rewindPointAt,
    applied,
    failed,
    appliedAt: clock.now().toISOString(),
    sequence: migrationSequence({ rewindPoint, pending, applied, codeAlreadyLive }),
  };
  log(formatRecordLine(migration));
  return { exitCode: failedRun ? 1 : 0, migration };
}

/**
 * 배포 차례(2.2). 단계마다 끝난 시각을 적고 어느 단계든 실패하면 뒤 단계를 하지 않는다.
 * 같은 병합 커밋이 이미 운영 활성이면 빌드·미리보기·운영 반영을 건너뛰고 이관과 감시만 돈다.
 * 운영 D1 을 되감지 않고 throw 하지 않는다.
 */
export async function runRelease(input: ReleaseInput, deps: ReleaseDeps): Promise<ReleaseResult> {
  const { target, clock, env } = deps;
  const redact = (text: string): string => redactSecrets(text, env);
  const log = (line: string): void => deps.log(redact(line));
  const now = (): string => clock.now().toISOString();

  const deployed = emptyDeployed(input, clock.now());
  let migration: ReleaseMigrationRecord | null = null;
  let current: ReleaseStep = "doctor";
  let exitCode: ReleaseResult["exitCode"] = 1;

  const mark = (step: ReleaseStep, at: string = now()): void => {
    deployed.steps.push({ step, endedAt: at });
    log(`release_step=${step} endedAt=${at}`);
  };
  const halt = (step: ReleaseStep, reason: string, code: ReleaseResult["exitCode"] = 1): void => {
    deployed.outcome = "halted";
    deployed.failedStep = RELEASE_STEP_LABELS_KO[step];
    deployed.reason = redact(reason);
    exitCode = code;
  };

  try {
    // 1. 사전 점검
    const doctor = await checkDeployCredentials(env, {
      whoami: () => target.whoami(),
      configAccountId: deps.configAccountId,
    });
    for (const line of formatDoctor(doctor)) log(line);
    if (!doctor.ok) {
      halt("doctor", `빠진 항목: ${doctor.missing.join(", ")}`, 2);
    } else {
      mark("doctor");
      const active = await target.activeDeployment();
      const rerun = active.commit === input.mergeCommit;
      deployed.previousVersionId = rerun ? null : active.versionId;
      if (rerun) deployed.versionId = active.versionId;

      let proceed = true;

      if (!rerun) {
        // 2. 빌드
        current = "build";
        const missingEnv = REQUIRED_BUILD_ENV.filter((name) => !env[name]);
        if (missingEnv.length > 0) {
          halt("build", `빌드에 필요한 값이 비어 있다: ${missingEnv.join(", ")}`);
          proceed = false;
        } else {
          await deps.build();
          mark("build");
        }

        // 3. 미리보기 배포
        let previewUrl = "";
        if (proceed) {
          current = "preview_deploy";
          const previewMigrations = await target.applyMigrations("preview");
          if (!previewMigrations.ok) {
            halt("preview_deploy", previewMigrations.error ?? "미리보기 D1 이관을 적용하지 못했다");
            proceed = false;
          } else {
            previewUrl = (await target.deployPreview(input.mergeCommit)).url;
            mark("preview_deploy");
          }
        }

        // 4. 미리보기 스모크
        if (proceed) {
          current = "preview_smoke";
          const observations = await deps.smoke.observe(previewUrl === "" ? deps.config.previewOrigin : previewUrl);
          const failedCheck = evaluateSmoke(observations).find((check) => !check.ok);
          if (failedCheck) {
            halt("preview_smoke", failedCheck.detail);
            deployed.failedCheck = SMOKE_CHECK_LABELS_KO[failedCheck.id];
            proceed = false;
          } else {
            const at = now();
            deployed.previewSmokePassedAt = at;
            mark("preview_smoke", at);
          }
        }
      }

      // 5·6. 되감기 지점 기록과 이관 적용(적용할 이관이 0건이면 건너뛴다)
      if (proceed) {
        current = "rewind_point";
        const step = await runMigrateStep(input, deps);
        migration = step.migration;
        deployed.rewindPoint = migration?.rewindPoint ?? null;
        if (step.exitCode !== 0) {
          const bookmarkMissing = migration !== null && migration.rewindPoint === null;
          halt(
            bookmarkMissing ? "rewind_point" : "migrate",
            bookmarkMissing
              ? "되감기 지점을 기록하지 못해 이관을 적용하지 않았다"
              : `이관을 끝까지 적용하지 못했다${migration?.failed ? `: ${migration.failed}` : ""}`,
          );
          proceed = false;
        } else if (migration !== null) {
          if (migration.rewindPointAt !== null) mark("rewind_point", migration.rewindPointAt);
          mark("migrate", migration.appliedAt ?? now());
        }
      }

      // 7. 운영 반영
      if (proceed && !rerun) {
        current = "promote";
        const promoted = await target.promote(input.mergeCommit);
        const at = now();
        deployed.versionId = promoted.versionId;
        deployed.prodLiveAt = at;
        mark("promote", at);
      }

      // 8. 운영 감시
      if (proceed) {
        current = "watch";
        const watched = await watchProduction({
          probe: deps.probe,
          clock,
          sleep: deps.sleep,
          origin: deps.config.productionOrigin,
        });
        deployed.watch = { requests: watched.requests, serverErrors: watched.serverErrors };
        mark("watch", watched.endedAt);

        if (!watched.breached) {
          deployed.outcome = "live";
          exitCode = 0;
        } else {
          // 9. 스스로 되돌림: 코드만 배포 전 판으로 돌린다. 운영 D1 은 그대로다.
          current = "rollback";
          const breachReason = `감시에서 5xx 비율이 상한을 넘었다(요청 ${watched.requests}, 5xx ${watched.serverErrors})`;
          deployed.reason = redact(breachReason);
          if (deployed.previousVersionId === null) {
            deployed.outcome = "rollback_failed";
            deployed.reason = redact(`${breachReason}. 배포 전 버전을 알 수 없어 되돌리지 못했다`);
            exitCode = 4;
          } else {
            try {
              await target.activate(deployed.previousVersionId);
              const at = now();
              deployed.rolledBackAt = at;
              mark("rollback", at);
              deployed.outcome = "self_rollback";
              exitCode = 3;
            } catch (error) {
              deployed.outcome = "rollback_failed";
              deployed.reason = redact(`${breachReason}. 되돌리기에 실패했다: ${errorText(error)}`);
              exitCode = 4;
            }
          }
        }
      }
    }
  } catch (error) {
    halt(current, errorText(error));
  }

  deployed.finishedAt = now();
  deployed.on_time = onTime(deployed);
  deployed.elapsedSeconds =
    deployed.prodLiveAt === null ? null : (Date.parse(deployed.prodLiveAt) - Date.parse(deployed.mergeCommitAt)) / 1000;

  const report = renderReleaseReport(deployed, migration).map(redact);
  log(formatRecordLine(deployed));
  return { exitCode, deployed, migration, report };
}
