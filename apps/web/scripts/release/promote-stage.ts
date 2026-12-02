/**
 * 실행기 운영 단계 (`release:promote`, 계약 `release-stages/v1`). 사람 승인 뒤에만 하네스가 부른다.
 *
 * 차례: 사전 점검 → 승인 값 대조(`judgeExpectations`) → (이관이 있으면) 되감기 지점 기록과 적용 →
 * `--version` 버전을 운영에 내기 → 감시 → 나쁘면 `--expect-active` 판으로 스스로 되돌림.
 * 빌드·업로드·미리보기를 하지 않는다. 대조가 다르면 아무것도 바꾸지 않고 종료 코드 1, `changed: none` 이다.
 * 재실행(운영 활성 판이 이미 `--version`)이면 판을 다시 내지 않고 감시만 돈다.
 * 종료 코드는 0 운영 반영 끝, 1 중간 멈춤, 2 사전 점검 실패, 3 스스로 되돌림, 4 되돌림 실패다. throw 하지 않는다.
 * 운영자가 Node 로 직접 읽는 파일이다. 상대 import 에 `.ts` 확장자를 붙이고 지워도 남는 문법만 쓴다.
 */

import { checkDeployCredentials, formatDoctor } from "./doctor.ts";
import { finishRelease } from "./finish.ts";
import type { GitLog } from "./git-log.ts";
import { onTime, renderReleaseReport, type ReleaseMigrationRecord } from "./records.ts";
import { redactSecrets } from "./redact.ts";
import { destructiveOf, doctorDeps, emptyDeployed, migrateCore, prefetchMerges, rootCheck } from "./run.ts";
import {
  errorText,
  judgeExpectations,
  redactRecord,
  STAGES_CONTRACT,
  type ChangedLevel,
  type MigrationJournalEntry,
  type PromoteStageInput,
  type PromoteStageRecord,
  type PromoteStageResult,
  type StageDeps,
} from "./stages.ts";
import { RELEASE_STEP_LABELS_KO, type ReleaseStep } from "./types.ts";
import { watchProduction } from "./watch.ts";

export async function runPromoteStage(input: PromoteStageInput, deps: StageDeps): Promise<PromoteStageResult> {
  const { target, clock } = deps;
  const secure = (text: string): string => redactSecrets(text, deps.env);
  const deployed = emptyDeployed({ mergeCommit: input.commit, mergeCommitAt: input.mergeCommitAt }, clock.now());
  deployed.humanApprovals = input.approvals;
  deployed.previousVersionId = input.expectActive;
  let migration: ReleaseMigrationRecord | null = null;
  let changed: ChangedLevel = "none";
  let exitCode: PromoteStageResult["exitCode"] = 1;
  let current: ReleaseStep = "doctor";
  // 끝맺음에 넘길 값이다. 사전 점검에서 멈추면 배포 전 판을 읽지 않아 git 을 그대로 쓴다.
  let finishGit: GitLog = deps.git;
  let previousCommit: string | null = null;
  let destructive: string[] = [];
  let checked: { status: number | null; textFound: boolean } | null = null;
  let tagMissing = false;

  const stamp = (step: ReleaseStep): string => {
    const endedAt = clock.now().toISOString();
    deployed.steps.push({ step, endedAt });
    return endedAt;
  };
  const halt = (step: ReleaseStep, reason: string, code: PromoteStageResult["exitCode"] = 1): void => {
    deployed.outcome = "halted";
    deployed.failedStep = RELEASE_STEP_LABELS_KO[step];
    deployed.reason = secure(reason);
    exitCode = code;
  };
  // 이관 기록을 못 남기면 다음 실행이 앞 실행을 못 알아보고 목록 전체를 대조할 뿐이다. 운영 쪽은 더 안전하다.
  const journal = (entry: MigrationJournalEntry): Promise<void> =>
    deps.journal.write(entry).catch((error: unknown) => deps.log(secure(`이관 기록을 남기지 못했다: ${errorText(error)}`)));

  try {
    // 1 사전 점검
    const doctor = await checkDeployCredentials(deps.env, doctorDeps(deps));
    if (!doctor.ok) {
      for (const line of formatDoctor(doctor)) deps.log(secure(line));
      halt("doctor", `빠진 항목: ${doctor.missing.join(", ")}`, 2);
      return await finish();
    }
    for (const name of doctor.warnings) deps.log(secure(`deploy_doctor warn=${name}`));
    stamp("doctor");

    // 2·3 운영 활성 판과 운영 D1 의 남은 이관을 승인 값과 대조한다. 읽기만 한다.
    current = "expect_check";
    const before = await target.activeDeployment();
    previousCommit = before.commit;
    // 실린 병합은 운영 반영 앞의 git 으로 정한다(ADR-0058 2.2).
    finishGit = await prefetchMerges(deps.git, before.commit, input.commit);
    // 이미 후보가 운영이면 운영 판은 그대로가 아니다. 뒤에서 멈춰도 none 으로 적지 않는다.
    if (before.versionId === input.version) changed = "code";
    const pending = await target.listPendingMigrations("production");
    const prior = await deps.journal.read(input.commit, input.version).catch(() => null);
    const verdict = judgeExpectations({
      activeVersion: before.versionId,
      pending,
      prior,
      version: input.version,
      expectActive: input.expectActive,
      expectMigrations: input.expectMigrations,
    });
    if (!verdict.ok) {
      halt("expect_check", verdict.reason);
      return await finish();
    }
    const { rerun, recognized } = verdict;
    stamp("expect_check");

    // 4 되감기 지점 기록과 이관 적용. 방금 대조한 목록과 다르면 migrateCore 가 적용하지 않는다.
    if (pending.length > 0) {
      current = "rewind_point";
      const entry: MigrationJournalEntry = {
        commit: input.commit,
        version: input.version,
        expected: [...input.expectMigrations],
        applied: recognized && prior !== null ? [...prior.applied] : [],
        bookmark: null,
        at: clock.now().toISOString(),
      };
      await journal(entry);
      const core = await migrateCore(
        { mergeCommit: input.commit, declaredMigrations: input.expectMigrations },
        { target, clock, env: deps.env, log: deps.log },
        rerun,
        pending,
      );
      migration = core.migration;
      destructive = await destructiveOf(migration?.pending ?? [], (name) => deps.readMigrationSql(name));
      // 되감기 지점이 있으면 적용을 불렀다. 그 뒤로는 운영 D1 이 바뀌었을 수 있다.
      if (migration !== null && migration.rewindPoint !== null) changed = "db";
      deployed.rewindPoint = migration?.rewindPoint ?? null;
      if (core.rewindEndedAt !== null) deployed.steps.push({ step: "rewind_point", endedAt: core.rewindEndedAt });
      if (core.migrateEndedAt !== null) deployed.steps.push({ step: "migrate", endedAt: core.migrateEndedAt });
      await journal({
        ...entry,
        applied: [...entry.applied, ...(migration?.applied ?? [])],
        bookmark: migration?.rewindPoint ?? null,
        at: clock.now().toISOString(),
      });
      if (core.failure !== null) {
        halt(core.failure.step, core.failure.reason);
        return await finish();
      }
    }

    // 5 --version 하나를 운영에 낸다. 재실행이면 이미 냈으니 다시 내지 않는다.
    if (!rerun) {
      current = "promote";
      try {
        await target.activate(input.version);
      } catch (error) {
        changed = "unknown";
        throw error;
      }
      changed = "code";
      const after = await target.activeDeployment();
      if (after.versionId !== input.version) {
        halt("promote", `운영 활성 판이 ${after.versionId} 이다. 낸 버전 ${input.version} 과 다르다`);
        return await finish();
      }
      // 꼬리표가 없으면 리포트에만 적고 이어 간다(ADR-0058 2.7).
      tagMissing = after.commit === null;
      deployed.prodLiveAt = stamp("promote");
    }
    deployed.versionId = input.version;

    // 6 감시와 7 스스로 되돌림(--expect-active 판으로, 코드만)
    current = "watch";
    const watched = await watchProduction({ probe: deps.probe, clock, sleep: (ms) => deps.sleep(ms), origin: deps.config.productionOrigin });
    deployed.watch = { requests: watched.requests, serverErrors: watched.serverErrors };
    stamp("watch");
    if (!watched.breached) {
      deployed.outcome = "live";
      exitCode = 0;
      checked = await rootCheck(deps.probe, deps.config.productionOrigin);
      return await finish();
    }
    current = "rollback";
    deployed.reason = secure(`감시 5xx 비율 ${watched.ratio.toFixed(2)} 가 상한을 넘었다`);
    try {
      await target.activate(input.expectActive);
      deployed.rolledBackAt = stamp("rollback");
      deployed.outcome = "self_rollback";
      exitCode = 3;
    } catch (error) {
      deployed.outcome = "rollback_failed";
      deployed.reason = secure(`코드 되돌림이 실패했다: ${errorText(error)}`);
      exitCode = 4;
    }
  } catch (error) {
    // 포트가 던져도 차례는 throw 하지 않고 멈춘 꼴로 끝낸다. changed 는 그때까지 바꾼 만큼이다.
    halt(current, errorText(error));
  }
  return await finish();

  async function finish(): Promise<PromoteStageResult> {
    deployed.finishedAt = clock.now().toISOString();
    deployed.on_time = onTime(deployed);
    deployed.elapsedSeconds =
      deployed.prodLiveAt === null ? null : (Date.parse(deployed.prodLiveAt) - Date.parse(deployed.mergeCommitAt)) / 1000;
    const versionId = exitCode === 0 || exitCode === 3 || exitCode === 4 ? input.version : null;
    const report = [
      ...renderReleaseReport(deployed, migration),
      `- 운영에 낸 버전: ${versionId ?? "없음"}`,
      `- 되돌릴 판: ${input.expectActive}`,
      `- 운영 변경: ${changed}`,
    ];
    const record: PromoteStageRecord = {
      contract: STAGES_CONTRACT,
      stage: "promote",
      commit: input.commit,
      changed,
      versionId,
      previousVersionId: input.expectActive,
      migration: migration === null ? null : { ...migration, bookmark: migration.rewindPoint },
      deployed,
      productionOrigin: deps.config.productionOrigin,
      report,
    };
    const safe = redactRecord(record, secure);
    // 끝맺음은 `runRelease` 와 같은 함수다. 기록 파일 꼴(record)은 그대로 두고 에픽 기록만 더한다.
    const finished = await finishRelease(
      {
        input: {
          mergeCommit: input.commit,
          mergeCommitAt: input.mergeCommitAt,
          declaredMigrations: input.expectMigrations,
          humanApprovals: input.approvals,
          epic: input.epic,
          env: input.env,
        },
        result: { exitCode, deployed, migration, report: safe.report, migrationEvent: null },
        previousCommit,
        destructive,
        rootCheck: checked,
        tagMissing,
      },
      { git: finishGit, sender: deps.sender, clock, env: deps.env, log: deps.log },
    );
    deps.log(secure(JSON.stringify(deployed)));
    for (const line of safe.report) deps.log(line);
    return { exitCode, record: safe, epics: finished.epics, migrationEvent: finished.migration, measurement: finished.measurement };
  }
}
