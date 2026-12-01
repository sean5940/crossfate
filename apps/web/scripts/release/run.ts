/**
 * 배포 차례를 쥐는 실행기 (ADR-0043 2.2). `runRelease` 가 차례 전부를 돌고 `runMigrateStep` 은
 * 그 안의 이관 단계(2.5)만 따로 돈다. 바깥 세계는 모두 포트 뒤에 있다.
 */

import { readFileSync } from "node:fs";

import type { Clock } from "../../server/time.ts";
import { checkDeployCredentials, formatDoctor } from "./doctor.ts";
import type { EpicReleaseEntry } from "./finish.ts";
import type { GitLog } from "./git-log.ts";
import type { MeasurementSender, ReleaseMigrationEvent } from "./measurement.ts";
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
import {
  RELEASE_STEP_LABELS_KO,
  type MeasurementEnv,
  type ReleaseConfig,
  type ReleaseStep,
  type ReleaseTarget,
} from "./types.ts";
import { watchProduction, type WatchProbe } from "./watch.ts";

/**
 * 운영 빌드가 읽고 빌드하는 셸이나 `.env.production` 에서 와야 하는 값이다. `NEXT_PUBLIC_SITE_URL` 은
 * 빌드 때 코드에 박힌다. 켜진 언어·스위치 셋(`ENABLED_LOCALES`·`GLOBAL_LAUNCH`·`GLOBAL_SALES`)은 비어도
 * 되는 값이라 필수에 넣지 않는다(`apps/web/.env.example`). `GA4_MEASUREMENT_ID` 가 없으면 운영 판에서
 * 지표가 꺼지므로 필수다(ADR-0055 2.3). 꼴 검사는 `build.mjs` 가 부르는 `measurement-id-check.ts` 가 한다.
 */
export const REQUIRED_BUILD_ENV: readonly string[] = ["NEXT_PUBLIC_SITE_URL", "GA4_MEASUREMENT_ID"];

/** `humanApprovals` 기본은 0 이다. `env` 기본은 `production` 이다. `epic` 이 없으면 git 에서 찾은 것만 쓴다. */
export interface ReleaseInput {
  mergeCommit: string;
  mergeCommitAt: Date;
  declaredMigrations: readonly string[];
  humanApprovals?: number;
  epic?: string;
  env?: MeasurementEnv;
}

/**
 * ADR-0043 의 칸에 ADR-0058 6절의 다섯 칸(`git`·`sender`·`readMigrationSql`·`readEnvFile`·`previewDatabaseId`)을 더했다.
 * 새 칸은 아직 차례가 쓰지 않는다. TASK-1 이 끝맺음·사전 점검에 잇는다.
 */
export interface ReleaseDeps {
  git: GitLog;
  sender: MeasurementSender;
  readMigrationSql(name: string): Promise<string>;
  readEnvFile(): Promise<Record<string, string>>;
  previewDatabaseId: string | null;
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
  /** 에픽마다의 기록이다. 끝맺음(`finishRelease`)을 잇기 전이라 지금은 빈 목록이다. */
  epics: EpicReleaseEntry[];
  migrationEvent: ReleaseMigrationEvent | null;
  measurement: { sent: boolean; reason: string | null };
}

/** 끝맺음을 잇기 전의 새 칸 값이다(TASK-1 이 `finishRelease` 결과로 바꾼다). */
const NOT_FINISHED: Pick<ReleaseResult, "epics" | "migrationEvent" | "measurement"> = {
  epics: [],
  migrationEvent: null,
  measurement: { sent: false, reason: "미구현" },
};

export function emptyDeployed(input: Pick<ReleaseInput, "mergeCommit" | "mergeCommitAt">, now: Date): ReleaseDeployedRecord {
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

type Env = Readonly<Record<string, string | undefined>>;

/** 사전 점검이 받는 의존이다. `runRelease`·두 단계가 같은 꼴로 넘긴다. */
export function doctorDeps(
  deps: Pick<ReleaseDeps, "target" | "configAccountId" | "config" | "previewDatabaseId">,
): Parameters<typeof checkDeployCredentials>[1] {
  return {
    whoami: () => deps.target.whoami(),
    configAccountId: deps.configAccountId,
    checkPermissions: () => deps.target.checkPermissions(),
    config: deps.config,
    previewDatabaseId: deps.previewDatabaseId,
  };
}

function errorText(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

/**
 * 저장소 `.env.production` 의 `KEY=VALUE` 줄을 읽는다. 빌드가 읽는 비밀 아닌 값이라 필수 값 검사에
 * 합친다. 파일이 없거나 못 읽으면 빈 값이고 검사가 빠진 이름을 댄다.
 */
export function readEnvProduction(): Record<string, string> {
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

export interface MigrateCore {
  exitCode: 0 | 1;
  migration: ReleaseMigrationRecord | null;
  /** 실패했을 때 어느 단계였는지와 사유다. */
  failure: { step: "rewind_point" | "migrate"; reason: string } | null;
  /** 단계가 끝난 시각이다. 건너뛰었거나 못 끝냈으면 null. */
  rewindEndedAt: string | null;
  migrateEndedAt: string | null;
}

/**
 * 2.5 전부다. `runMigrateStep`·`runRelease`·운영 단계(`runPromoteStage`)가 같은 이 함수를 쓴다. throw 하지 않는다.
 * `expected` 를 주면 읽은 남은 이관 목록이 그것과 글자까지 같을 때만 되감기 지점을 기록하고 적용한다.
 * 다르면 아무것도 적용하지 않는다. 승인 목록 밖의 이관이 운영 D1 에 들어가지 않게 한다.
 */
export async function migrateCore(
  input: Pick<ReleaseInput, "mergeCommit" | "declaredMigrations">,
  deps: Pick<ReleaseDeps, "target" | "clock" | "env" | "log">,
  codeAlreadyLive: boolean,
  expected: readonly string[] | null = null,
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
  if (expected !== null && (pending.length !== expected.length || pending.some((name, i) => name !== expected[i]))) {
    return {
      exitCode: 1,
      migration: null,
      failure: {
        step: "rewind_point",
        reason: `남은 이관(${pending.join(", ") || "없음"})이 승인 목록(${expected.join(", ") || "없음"})과 달라 적용하지 않았다`,
      },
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

/**
 * 2.2 차례다. throw 하지 않는다. 어느 꼴로 끝나도 `release_deployed` 줄을 맨 끝에 한 번 낸다.
 * 운영 D1 을 되감는 호출은 없다. 되돌림은 코드(`activate`)뿐이다.
 */
export async function runRelease(input: ReleaseInput, deps: ReleaseDeps): Promise<ReleaseResult> {
  const { target, clock } = deps;
  const secure = (text: string): string => redactSecrets(text, deps.env);
  const deployed = emptyDeployed(input, clock.now());
  deployed.humanApprovals = input.humanApprovals ?? 0;
  let migration: ReleaseMigrationRecord | null = null;
  let exitCode: ReleaseResult["exitCode"] = 1;

  const stamp = (step: ReleaseStep): string => {
    const endedAt = clock.now().toISOString();
    deployed.steps.push({ step, endedAt });
    return endedAt;
  };
  const halt = (step: ReleaseStep, reason: string, code: ReleaseResult["exitCode"] = 1, check: string | null = null): void => {
    deployed.outcome = "halted";
    deployed.failedStep = RELEASE_STEP_LABELS_KO[step];
    deployed.failedCheck = check;
    deployed.reason = secure(reason);
    exitCode = code;
  };

  let current: ReleaseStep = "doctor";
  try {
    // 1 사전 점검
    const doctor = await checkDeployCredentials(deps.env, doctorDeps(deps));
    if (!doctor.ok) {
      for (const line of formatDoctor(doctor)) deps.log(secure(line));
      halt("doctor", `빠진 항목: ${doctor.missing.join(", ")}`, 2);
    } else {
      stamp("doctor");
      const before = await target.activeDeployment();
      // 꼬리표가 없는 옛 판(commit null)은 같은 병합 커밋 재실행으로 보지 않는다.
      const alreadyLive = before.commit !== null && before.commit === input.mergeCommit;
      deployed.previousVersionId = before.versionId;

      let proceed = true;
      if (!alreadyLive) {
        // 2 빌드: 한 번만 빌드하고 미리보기와 운영이 같은 산출물을 쓴다.
        current = "build";
        const set = Object.fromEntries(Object.entries(deps.env).filter(([, value]) => value !== undefined && value !== ""));
        const buildEnv: Env = { ...readEnvProduction(), ...set };
        const missing = REQUIRED_BUILD_ENV.filter((name) => (buildEnv[name] ?? "") === "");
        if (missing.length > 0) {
          halt("build", `빌드 값이 비었다: ${missing.join(", ")}`);
          proceed = false;
        } else {
          await deps.build();
          stamp("build");
        }

        // 3 미리보기 배포
        let previewUrl = deps.config.previewOrigin;
        if (proceed) {
          current = "preview_deploy";
          try {
            const waiting = await target.listPendingMigrations("preview");
            if (waiting.length > 0) {
              const applied = await target.applyMigrations("preview");
              if (!applied.ok) throw new Error(applied.error ?? "미리보기 이관 적용이 실패했다");
            }
            const preview = await target.deployPreview(input.mergeCommit);
            previewUrl = preview.url || previewUrl;
            stamp("preview_deploy");
          } catch (error) {
            halt("preview_deploy", errorText(error));
            proceed = false;
          }
        }

        // 4 미리보기 스모크
        if (proceed) {
          current = "preview_smoke";
          const checks = evaluateSmoke(await deps.smoke.observe(previewUrl));
          const failedCheck = checks.find((check) => !check.ok);
          if (failedCheck) {
            halt("preview_smoke", failedCheck.detail, 1, SMOKE_CHECK_LABELS_KO[failedCheck.id]);
            proceed = false;
          } else {
            deployed.previewSmokePassedAt = stamp("preview_smoke");
          }
        }
      }

      // 5·6 되감기 지점과 이관
      if (proceed) {
        current = "rewind_point";
        const core = await migrateCore(input, { target, clock, env: deps.env, log: deps.log }, alreadyLive);
        migration = core.migration;
        deployed.rewindPoint = migration?.rewindPoint ?? null;
        if (core.rewindEndedAt !== null) deployed.steps.push({ step: "rewind_point", endedAt: core.rewindEndedAt });
        if (core.migrateEndedAt !== null) deployed.steps.push({ step: "migrate", endedAt: core.migrateEndedAt });
        if (core.failure !== null) {
          halt(core.failure.step, core.failure.reason);
          proceed = false;
        }
      }

      // 7 운영 반영
      if (proceed && !alreadyLive) {
        current = "promote";
        const promoted = await target.promote(input.mergeCommit);
        deployed.versionId = promoted.versionId;
        deployed.prodLiveAt = stamp("promote");
      } else if (proceed) {
        deployed.versionId = before.versionId;
      }

      // 8 운영 감시와 9 스스로 되돌림
      if (proceed) {
        current = "watch";
        const watched = await watchProduction({
          probe: deps.probe,
          clock,
          sleep: (ms) => deps.sleep(ms),
          origin: deps.config.productionOrigin,
        });
        deployed.watch = { requests: watched.requests, serverErrors: watched.serverErrors };
        stamp("watch");
        if (!watched.breached) {
          deployed.outcome = "live";
          exitCode = 0;
        } else {
          current = "rollback";
          deployed.reason = secure(`감시 5xx 비율 ${watched.ratio.toFixed(2)} 가 상한을 넘었다`);
          if (alreadyLive) {
            // 같은 병합 커밋 재실행이라 배포 전 판을 모른다. 되돌릴 곳이 없다.
            deployed.outcome = "rollback_failed";
            deployed.reason = secure("같은 병합 커밋 재실행이라 되돌릴 배포 전 판을 알 수 없다");
            exitCode = 4;
          } else {
            try {
              await target.activate(before.versionId);
              deployed.rolledBackAt = stamp("rollback");
              deployed.outcome = "self_rollback";
              exitCode = 3;
            } catch (error) {
              deployed.outcome = "rollback_failed";
              deployed.reason = secure(`코드 되돌림이 실패했다: ${errorText(error)}`);
              exitCode = 4;
            }
          }
        }
      }
    }
  } catch (error) {
    // 대역이나 포트가 던져도 차례는 throw 하지 않고 멈춘 꼴로 끝낸다.
    halt(current, errorText(error));
  }

  deployed.finishedAt = clock.now().toISOString();
  deployed.on_time = onTime(deployed);
  deployed.elapsedSeconds =
    deployed.prodLiveAt === null ? null : (Date.parse(deployed.prodLiveAt) - Date.parse(deployed.mergeCommitAt)) / 1000;

  const report = renderReleaseReport(deployed, migration).map(secure);
  // 기록 줄은 맨 끝에 한 번이다.
  deps.log(secure(formatRecordLine(deployed)));
  return { exitCode, deployed, migration, report, ...NOT_FINISHED, measurement: { ...NOT_FINISHED.measurement } };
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
