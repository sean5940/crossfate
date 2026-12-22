// @vitest-environment node

/**
 * 배포 차례(`runRelease`) 인수 테스트(TC-auto-deploy-s6-001~007, oracle: integration).
 * 대역 위에서 차례를 한 번 돌리고 반환 기록·리포트 줄·종료 코드·대역 상태를 본다. 실제 시간을 기다리지 않는다.
 * 머리 단언은 각 TC 가 쓰는 TASK-0a 값(라벨·감시 상수·시간 한도)만 견준다. 다른 task 의 값은 견주지 않는다.
 */

import { describe, expect, it } from "vitest";

import { formatRecordLine, onTime, ON_TIME_LIMIT_SECONDS } from "@/scripts/release/records";
import { SMOKE_CHECK_LABELS_KO } from "@/scripts/release/preview-smoke";
import { RELEASE_STEP_LABELS_KO } from "@/scripts/release/types";
import { WATCH_MIN_REQUESTS } from "@/scripts/release/watch";

import {
  ACCOUNT,
  M_ADD,
  M_DROP,
  TOKEN,
  callCount,
  callIndex,
  isNonEmptyString,
  ms,
  present,
  recordsNamed,
  reportCount,
  reportValue,
  runWorld,
  type Ran,
} from "./support/run-world";

/** 단계 순서를 한국어 표지가 아니라 단계 이름으로 본다. */
function stepNames(ran: Ran): string[] {
  return ran.res.deployed.steps.map((entry) => entry.step);
}

describe("TC-auto-deploy-s6-001 이관 없는 병합이 사람 대기 없이 운영 반영까지 간다", () => {
  it("TC-auto-deploy-s6-001 이관 없는 병합이 사람 대기 없이 운영 반영까지 가고 시각 셋과 승인 0 이 리포트에 남는다", async () => {
    expect(ON_TIME_LIMIT_SECONDS, "머리: 제때 한도(초)").toBe(600);
    const ran = await runWorld();
    const { res, world, before, mergedAt } = ran;
    const d = res.deployed;

    expect(res.exitCode, "종료 코드").toBe(0);
    expect(d.record).toBe("release_deployed");
    expect(d.outcome).toBe("live");
    expect(d.mergeCommit).toBe("merge");
    expect(d.humanApprovals).toBe(0);
    expect(d.failedStep).toBeNull();
    expect(d.failedCheck).toBeNull();
    expect(ms(d.mergeCommitAt), "병합 커밋 시각").toBe(mergedAt.getTime());
    expect(ms(d.mergeCommitAt)).toBeLessThan(ms(d.previewSmokePassedAt));
    expect(ms(d.previewSmokePassedAt)).toBeLessThan(ms(d.prodLiveAt));

    expect(stepNames(ran), "단계 차례").toEqual(["doctor", "build", "preview_deploy", "preview_smoke", "promote", "watch"]);
    const ended = d.steps.map((entry) => ms(entry.endedAt));
    ended.forEach((value, i) => {
      if (i > 0) expect(value, `${i}번째 단계 끝 시각이 줄지 않는다`).toBeGreaterThanOrEqual(ended[i - 1] as number);
    });
    expect(d.on_time).toBe(onTime(d));
    expect(res.migration, "이관 기록").toBeNull();

    const labels = ["병합 커밋 시각", "미리보기 스모크 통과 시각", "운영 반영 끝 시각"];
    const at = labels.map((label) => res.report.findIndex((line) => line.startsWith(`- ${label}: `)));
    expect(at.every((i) => i >= 0), `리포트에 세 시각 줄이 있다 ${at.join(",")}`).toBe(true);
    expect(at[0] as number).toBeLessThan(at[1] as number);
    expect(at[1] as number).toBeLessThan(at[2] as number);
    expect(ms(reportValue(res.report, labels[0] as string))).toBe(ms(d.mergeCommitAt));
    expect(ms(reportValue(res.report, labels[1] as string))).toBe(ms(d.previewSmokePassedAt));
    expect(ms(reportValue(res.report, labels[2] as string))).toBe(ms(d.prodLiveAt));
    expect(res.report).toContain("- 사람 승인 기록 수: 0");

    const after = await world.target.activeDeployment();
    expect(after.commit, "운영 활성 배포 커밋").toBe("merge");
    expect(after.versionId).toBe(d.versionId);
    expect(after.versionId).not.toBe(before.versionId);

    expect(callCount(ran, "promote"), "promote").toBe(1);
    expect(callCount(ran, "deployPreview"), "deployPreview").toBe(1);
    expect(world.target.previewDeploys()).toBe(1);
    expect(callCount(ran, "recordRewindPoint")).toBe(0);
    expect(callCount(ran, "applyMigrations", "production")).toBe(0);
    expect(callCount(ran, "activate")).toBe(0);
    expect(ran.builds, "build 부름").toBe(1);

    const deployedLines = recordsNamed(ran.lines, "release_deployed");
    expect(deployedLines, "release_deployed 기록 줄").toHaveLength(1);
    expect(deployedLines[0]?.index, "마지막 log 줄").toBe(ran.lines.length - 1);
    expect(deployedLines[0]?.line).toBe(formatRecordLine(d));
    expect(recordsNamed(ran.lines, "release_migration_applied"), "이관 기록 줄").toHaveLength(0);
  });

  it("TC-auto-deploy-s6-001 대조: 사람 승인 기록 수 2 는 on_time no 이고 리포트에 그대로 남는다", async () => {
    expect(ON_TIME_LIMIT_SECONDS, "머리: 제때 한도(초)").toBe(600);
    const ran = await runWorld({}, { humanApprovals: 2 });

    expect(ran.res.deployed.humanApprovals).toBe(2);
    expect(ran.res.deployed.on_time).toBe("no");
    expect(ran.res.report).toContain("- 사람 승인 기록 수: 2");
  });
});

describe("TC-auto-deploy-s6-002 적용 전 이관 둘이 북마크 뒤 운영 반영 앞에 모두 적용된다", () => {
  it("TC-auto-deploy-s6-002 적용 전 이관 둘이 release.json 에 적힌 것과 상관없이 북마크 뒤 운영 반영 앞에 모두 적용된다", async () => {
    expect(RELEASE_STEP_LABELS_KO.migrate, "머리: 이관 단계 표지").toBe("이관 적용");
    const ran = await runWorld({ pending: [M_DROP, M_ADD] }, { declaredMigrations: [M_ADD] });
    const { res, world, lines } = ran;
    const d = res.deployed;

    expect(res.exitCode).toBe(0);
    expect(d.outcome).toBe("live");
    const mig = present(res.migration, "이관 기록");
    const pendingAfter = await world.target.listPendingMigrations("production");

    expect(mig.record).toBe("release_migration_applied");
    expect(isNonEmptyString(mig.rewindPoint), "북마크 값").toBe(true);
    expect(mig.pending).toEqual([M_DROP, M_ADD]);
    expect(mig.applied).toEqual([M_DROP, M_ADD]);
    expect(mig.failed).toBeNull();
    expect(mig.declaredCount).toBe(1);
    expect(mig.declared).toBe("yes");
    expect(mig.sequence).toBe("clean");
    expect(ms(mig.rewindPointAt)).toBeLessThan(ms(mig.appliedAt));
    expect(ms(mig.appliedAt)).toBeLessThan(ms(d.prodLiveAt));

    expect(callCount(ran, "recordRewindPoint")).toBe(1);
    expect(callCount(ran, "applyMigrations", "production")).toBe(1);
    expect(callCount(ran, "promote")).toBe(1);
    expect(callIndex(ran, "recordRewindPoint")).toBeLessThan(callIndex(ran, "applyMigrations", "production"));
    expect(callIndex(ran, "applyMigrations", "production")).toBeLessThan(callIndex(ran, "promote"));
    expect(ran.res.deployed.steps.map((entry) => entry.step)).toEqual([
      "doctor",
      "build",
      "preview_deploy",
      "preview_smoke",
      "rewind_point",
      "migrate",
      "promote",
      "watch",
    ]);

    expect(reportValue(res.report, "북마크 값")).toBe(mig.rewindPoint);
    const appliedText = reportValue(res.report, "적용한 이관") ?? "";
    expect(appliedText).toContain(M_DROP);
    expect(appliedText).toContain(M_ADD);
    expect(ms(reportValue(res.report, "이관 적용 시각"))).toBe(ms(mig.appliedAt));

    expect(pendingAfter, "운영에 아직 적용하지 않은 이관").toEqual([]);
    expect(world.target.rewinds()).toBe(0);
    expect((await world.target.activeDeployment()).commit).toBe("merge");

    const migrationLines = recordsNamed(lines, "release_migration_applied");
    const deployedLines = recordsNamed(lines, "release_deployed");
    expect(migrationLines, "release_migration_applied 줄").toHaveLength(1);
    expect(deployedLines).toHaveLength(1);
    expect(migrationLines[0]?.index).toBeLessThan(deployedLines[0]?.index ?? -1);
    expect(migrationLines[0]?.line).toBe(formatRecordLine(mig));
  });

  it("TC-auto-deploy-s6-002 대조: release.json 에 적힌 이관이 없어도 둘 다 적용되고 declared 는 no 다", async () => {
    expect(RELEASE_STEP_LABELS_KO.migrate, "머리: 이관 단계 표지").toBe("이관 적용");
    const ran = await runWorld({ pending: [M_DROP, M_ADD] }, { declaredMigrations: [] });
    const mig = present(ran.res.migration, "이관 기록");

    expect(mig.applied).toEqual([M_DROP, M_ADD]);
    expect(mig.declaredCount).toBe(0);
    expect(mig.declared).toBe("no");
    expect(mig.sequence).toBe("clean");
  });
});

describe("TC-auto-deploy-s6-003 되감기 지점을 기록하지 못하면 이관을 적용하지 않는다", () => {
  it("TC-auto-deploy-s6-003 되감기 지점을 기록하지 못하면 이관을 하나도 적용하지 않고 운영 코드가 그대로다", async () => {
    expect(RELEASE_STEP_LABELS_KO.rewind_point, "머리: 되감기 지점 단계 표지").toBe("되감기 지점 기록");
    const ran = await runWorld({ pending: [M_ADD], failRewindPoint: true }, { declaredMigrations: [M_ADD] });
    const { res, world, before } = ran;
    const d = res.deployed;

    expect(res.exitCode).toBe(1);
    expect(d.outcome).toBe("halted");
    expect(d.failedStep).toBe("되감기 지점 기록");
    expect(d.prodLiveAt).toBeNull();
    expect(d.on_time).toBe("no");
    expect(reportCount(res.report, "실패 단계")).toBe(1);
    expect(res.report).toContain("- 실패 단계: 되감기 지점 기록");

    expect(await world.target.listPendingMigrations("production")).toEqual([M_ADD]);
    expect(await world.target.activeDeployment()).toEqual(before);
    expect(callCount(ran, "applyMigrations", "production")).toBe(0);
    expect(callCount(ran, "promote")).toBe(0);
    expect(callCount(ran, "activate")).toBe(0);
    expect(world.target.rewinds()).toBe(0);

    const mig = present(res.migration, "이관 기록");
    expect(mig.rewindPoint).toBeNull();
    expect(mig.applied).toEqual([]);
    expect(mig.declared).toBe("yes");
    expect(mig.sequence).toBe("halted");
    expect(recordsNamed(ran.lines, "release_migration_applied")).toHaveLength(1);
  });
});

describe("TC-auto-deploy-s6-004 둘째 이관이 실패하면 운영 코드가 그대로다", () => {
  it("TC-auto-deploy-s6-004 둘째 이관이 실패하면 운영 코드가 그대로이고 되감기 없이 북마크와 실패한 이관이 남는다", async () => {
    expect(RELEASE_STEP_LABELS_KO.migrate, "머리: 이관 단계 표지").toBe("이관 적용");
    const ran = await runWorld({ pending: [M_DROP, M_ADD], failMigration: M_ADD }, { declaredMigrations: [M_DROP, M_ADD] });
    const { res, world, before } = ran;
    const d = res.deployed;

    expect(res.exitCode).toBe(1);
    expect(d.outcome).toBe("halted");
    expect(d.failedStep).toBe("이관 적용");
    expect(await world.target.activeDeployment()).toEqual(before);
    expect(callCount(ran, "promote")).toBe(0);
    expect(world.target.rewinds()).toBe(0);
    expect(callCount(ran, "applyMigrations", "production"), "남은 이관을 다시 적용하지 않는다").toBe(1);

    const mig = present(res.migration, "이관 기록");
    expect(isNonEmptyString(mig.rewindPoint)).toBe(true);
    expect(mig.applied).toEqual([M_DROP]);
    expect(mig.failed).toBe(M_ADD);
    expect(mig.declaredCount).toBe(2);
    expect(mig.sequence).toBe("halted");
    expect(await world.target.listPendingMigrations("production")).toEqual([M_ADD]);

    expect(reportValue(res.report, "북마크 값")).toBe(mig.rewindPoint);
    const appliedText = reportValue(res.report, "적용한 이관") ?? "";
    expect(appliedText).toContain(M_DROP);
    expect(appliedText).not.toContain(M_ADD);
    expect(res.report).toContain("- 실패 단계: 이관 적용");
    expect(reportValue(res.report, "실패한 이관")).toContain(M_ADD);
  });
});

describe("TC-auto-deploy-s6-005 화면이 5xx 인 판은 미리보기 스모크에서 멈추고 구매 버튼이 없는 것만으로는 멈추지 않는다", () => {
  // 무료 열기 기간에는 결제 화면에 구매 버튼이 없는 것이 맞아 스모크가 기록만 하고 막지 않는다(ADR-0069 2.8).
  it("TC-auto-deploy-s6-005 구매 버튼이 없다: 미리보기 스모크를 지나 운영까지 반영한다", async () => {
    expect(SMOKE_CHECK_LABELS_KO.checkout_purchase_button, "머리: 넷째 확인 표지").toBe("결제 화면 구매 버튼");
    const ran = await runWorld({ pending: [M_ADD], smoke: { purchaseButtonVisible: false } }, { declaredMigrations: [M_ADD] });
    const { res, world } = ran;

    expect(res.exitCode).toBe(0);
    expect(res.deployed.outcome).toBe("live");
    expect(res.deployed.failedStep).toBeNull();
    expect(res.deployed.failedCheck).toBeNull();
    expect(res.deployed.previewSmokePassedAt).not.toBeNull();
    expect(callCount(ran, "promote")).toBe(1);
    expect(await world.target.listPendingMigrations("production")).toEqual([]);
    expect((await world.target.activeDeployment()).commit).toBe("merge");
  });

  const cases = [
    { name: "홈이 500 이다", smoke: { home: 500 }, failedCheck: "홈" },
    { name: "결과 화면이 503 이다", smoke: { result: 503 }, failedCheck: "결과 화면" },
    { name: "결제 화면이 500 이다", smoke: { checkout: 500 }, failedCheck: "결제 화면" },
  ];

  for (const item of cases) {
    it(`TC-auto-deploy-s6-005 ${item.name}: 미리보기 스모크에서 멈추고 운영 D1 과 운영 코드를 건드리지 않는다`, async () => {
      expect(SMOKE_CHECK_LABELS_KO.checkout_purchase_button, "머리: 넷째 확인 표지").toBe("결제 화면 구매 버튼");
      const ran = await runWorld({ pending: [M_ADD], smoke: item.smoke }, { declaredMigrations: [M_ADD] });
      const { res, world, before } = ran;
      const d = res.deployed;

      expect(res.exitCode).toBe(1);
      expect(d.outcome).toBe("halted");
      expect(d.failedStep).toBe("미리보기 스모크");
      expect(d.failedCheck).toBe(item.failedCheck);
      expect(d.previewSmokePassedAt).toBeNull();
      expect(res.report).toContain("- 실패 단계: 미리보기 스모크");
      expect(res.report).toContain(`- 실패한 확인: ${item.failedCheck}`);

      expect(await world.target.listPendingMigrations("production")).toEqual([M_ADD]);
      expect(await world.target.activeDeployment()).toEqual(before);
      expect(callCount(ran, "recordRewindPoint")).toBe(0);
      expect(callCount(ran, "applyMigrations", "production")).toBe(0);
      expect(callCount(ran, "promote")).toBe(0);
      expect(world.target.previewDeploys()).toBe(1);
      expect(res.migration, "이관 단계가 시작되지 않았다").toBeNull();
      expect(recordsNamed(ran.lines, "release_migration_applied")).toHaveLength(0);
    });
  }
});

describe("TC-auto-deploy-s6-006 감시가 상한을 넘으면 코드만 배포 전 판으로 돌아간다", () => {
  it("TC-auto-deploy-s6-006 감시가 상한을 넘으면 코드만 배포 전 판으로 돌아가고 적용된 이관은 그대로다", async () => {
    expect(WATCH_MIN_REQUESTS, "머리: 감시 최소 요청 수").toBe(6);
    const ran = await runWorld({ pending: [M_ADD], prodStatus: () => 500 }, { declaredMigrations: [M_ADD] });
    const { res, world, before } = ran;
    const d = res.deployed;

    expect(res.exitCode).toBe(3);
    expect(d.outcome).toBe("self_rollback");
    expect(d.on_time).toBe("no");
    expect(await world.target.activeDeployment(), "활성 배포가 배포 전 판").toEqual(before);
    expect(callCount(ran, "promote")).toBe(1);
    expect(callCount(ran, "activate")).toBe(1);
    expect(callIndex(ran, "promote")).toBeLessThan(callIndex(ran, "activate"));
    expect(await world.target.listPendingMigrations("production"), "적용한 이관은 남는다").toEqual([]);
    expect(world.target.rewinds()).toBe(0);

    const mig = present(res.migration, "이관 기록");
    expect(mig.applied).toEqual([M_ADD]);
    expect(mig.sequence).toBe("clean");
    expect(ms(d.prodLiveAt)).toBeLessThan(ms(d.rolledBackAt));
    expect(isNonEmptyString(d.rewindPoint)).toBe(true);
    expect(d.rewindPoint).toBe(mig.rewindPoint);
    expect(present(d.watch, "감시 결과").requests).toBeGreaterThanOrEqual(WATCH_MIN_REQUESTS);
    expect(d.watch?.serverErrors).toBeGreaterThanOrEqual(1);
    expect(d.steps[d.steps.length - 1]?.step).toBe("rollback");

    expect(ms(reportValue(res.report, "돌린 시각"))).toBe(ms(d.rolledBackAt));
    expect(reportValue(res.report, "북마크 값")).toBe(d.rewindPoint);
    expect(res.report).toContain("- 스스로 되돌림: 예");
    const deployedLines = recordsNamed(ran.lines, "release_deployed");
    expect(deployedLines).toHaveLength(1);
    expect(deployedLines[0]?.value.outcome).toBe("self_rollback");
  });

  it("TC-auto-deploy-s6-006 대조: 경로 하나만 계속 5xx 여도 되돌리고 활성 배포가 배포 전 판이다", async () => {
    expect(WATCH_MIN_REQUESTS, "머리: 감시 최소 요청 수").toBe(6);
    const ran = await runWorld({ pending: [M_ADD], prodStatus: (path) => (path === "/" ? 500 : 200) }, { declaredMigrations: [M_ADD] });

    expect(ran.res.exitCode).toBe(3);
    expect(await ran.world.target.activeDeployment()).toEqual(ran.before);
  });
});

describe("TC-auto-deploy-s6-007 wrangler 인증이나 계정 id 가 없으면 2 로 끝난다", () => {
  const stoppedCases = [
    {
      name: "wrangler 인증이 없다",
      options: { env: { CLOUDFLARE_ACCOUNT_ID: ACCOUNT }, whoami: false },
      missing: "deploy_doctor missing=wrangler 인증",
      secretChecked: false,
    },
    {
      name: "계정 id 가 없다",
      options: { env: { CLOUDFLARE_API_TOKEN: TOKEN }, configAccountId: null },
      missing: "deploy_doctor missing=계정 id",
      secretChecked: true,
    },
  ];

  for (const item of stoppedCases) {
    it(`TC-auto-deploy-s6-007 ${item.name}: 빠진 항목을 대고 2 로 끝나며 미리보기 배포를 만들지 않는다`, async () => {
      expect(RELEASE_STEP_LABELS_KO.doctor, "머리: 사전 점검 단계 표지").toBe("사전 점검");
      const ran = await runWorld(item.options);
      const { res, world, before, lines } = ran;
      const d = res.deployed;

      expect(res.exitCode).toBe(2);
      expect(d.outcome).toBe("halted");
      expect(d.failedStep).toBe("사전 점검");
      const missingLines = lines.filter((line) => line.startsWith("deploy_doctor missing="));
      expect(missingLines).toEqual([item.missing]);
      expect(world.target.previewDeploys()).toBe(0);
      expect(ran.builds).toBe(0);
      expect(callCount(ran, "deployPreview")).toBe(0);
      expect(callCount(ran, "applyMigrations")).toBe(0);
      expect(callCount(ran, "promote")).toBe(0);
      expect(await world.target.activeDeployment()).toEqual(before);
      expect(recordsNamed(lines, "release_deployed"), "사전 점검에서 멈춘 병합도 분모에 남는다").toHaveLength(1);
      if (item.secretChecked) {
        for (const line of [...lines, ...res.report]) expect(line, "비밀 값이 글에 남지 않는다").not.toContain(TOKEN);
      }
    });
  }

  it("TC-auto-deploy-s6-007 대조: 환경에 없어도 wrangler 로그인과 설정 파일 계정 id 가 있으면 0 으로 끝난다", async () => {
    expect(RELEASE_STEP_LABELS_KO.doctor, "머리: 사전 점검 단계 표지").toBe("사전 점검");
    const ran = await runWorld({ env: {}, whoami: true, configAccountId: "acct-from-config" });

    expect(ran.res.exitCode).toBe(0);
    expect(ran.lines.filter((line) => line.startsWith("deploy_doctor missing="))).toEqual([]);
  });
});
