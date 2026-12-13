// @vitest-environment node

/**
 * 배포 차례(`runRelease`) 인수 테스트(TC-auto-deploy-s6-i2-redo-001~007, oracle: integration).
 * 시험 세계(`createReleaseTestWorld`) 위에서 차례를 돌리고 에픽 리포트 줄·측정 이벤트·종료 코드·대역 상태를 본다.
 * 실제 시간을 기다리지 않는다. 머리 단언은 시험 세계와 TASK-0a 가 채운 `HYPOTHESIS_PARAMS` 만 견준다.
 */

import { describe, expect, it } from "vitest";

import { HYPOTHESIS_PARAMS } from "@/scripts/release/measurement";
import type { ReleaseResult } from "@/scripts/release/run";
import { createReleaseTestWorld } from "@/test-support/release";

import {
  M_ADD,
  M_DROP,
  MIGRATION_SQL,
  TOKEN,
  ACCOUNT,
  callCount,
  callIndex,
  epicEntry,
  epicReport,
  eventsNamed,
  isFilled,
  isNonEmptyString,
  isoBefore,
  ms,
  paramsOf,
  present,
  reportCount,
  reportIndex,
  reportValue,
  runAgain,
  runWorld,
  throwawayNow,
} from "./support/run-world";

const TIME_LABELS = ["병합 커밋 시각", "미리보기 스모크 통과 시각", "운영 반영 끝 시각"] as const;

/** 에픽 리포트의 시각 줄 셋이 이 순서로 있고 값도 이 순서로 커지는지 본다. */
function expectTimeLines(report: readonly string[], label: string): void {
  const at = TIME_LABELS.map((name) => reportIndex(report, name));
  expect(at.every((i) => i >= 0), `${label}: 시각 줄 셋이 있다 ${at.join(",")}`).toBe(true);
  expect(at[0] as number, `${label}: 병합 커밋 시각 줄이 스모크 줄 앞`).toBeLessThan(at[1] as number);
  expect(at[1] as number, `${label}: 스모크 줄이 운영 반영 끝 줄 앞`).toBeLessThan(at[2] as number);
  const values = TIME_LABELS.map((name) => ms(reportValue(report, name)));
  expect(values[0] as number, `${label}: 병합 커밋 시각 < 스모크 통과 시각`).toBeLessThan(values[1] as number);
  expect(values[1] as number, `${label}: 스모크 통과 시각 < 운영 반영 끝 시각`).toBeLessThan(values[2] as number);
}

function deployedParams(res: ReleaseResult, index: number): Record<string, unknown> {
  return paramsOf(epicEntry(res, index).deployed);
}

// ---------------------------------------------------------------- TC-001

describe("TC-auto-deploy-s6-i2-redo-001 한 번의 운영 반영에 실린 두 병합", () => {
  it("TC-auto-deploy-s6-i2-redo-001 한 번의 운영 반영에 실린 두 병합이 각자 시각 셋과 승인 0 을 리포트에 남기고 날짜 조건 표시는 뒤 에픽에만 있다", async () => {
    const t0 = throwawayNow();
    const merges = [
      { epic: "carried-a", mergeCommit: "merge-a", mergeCommitAt: isoBefore(t0, 120) },
      { epic: "dated-b", mergeCommit: "merge", mergeCommitAt: isoBefore(t0, 60), notBefore: "2026-12-10" },
    ];
    const inputOverrides = { epic: "dated-b", mergeCommit: "merge", mergeCommitAt: new Date(merges[1]!.mergeCommitAt) };
    const ran = await runWorld({ merges }, inputOverrides);
    const { res, world } = ran;
    expect(ran.startedAt.getTime(), "전제: 새 세계의 시계가 T0 이상").toBeGreaterThanOrEqual(t0.getTime());

    expect(res.exitCode, "종료 코드").toBe(0);
    expect((res.epics ?? []).map((entry) => entry.epic), "에픽 기록 순서").toEqual(["carried-a", "dated-b"]);

    merges.forEach((merge, i) => {
      const report = epicReport(res, i);
      expectTimeLines(report, merge.epic);
      expect(ms(reportValue(report, "병합 커밋 시각")), `${merge.epic}: 병합 커밋 시각 값`).toBe(ms(merge.mergeCommitAt));
      expect(report, `${merge.epic}: 승인 0`).toContain("- 사람 승인 기록 수: 0");
    });

    const reportA = epicReport(res, 0);
    const reportB = epicReport(res, 1);
    expect(reportValue(reportA, "날짜 조건 병합"), "carried-a 날짜 조건").toBe("아니오");
    expect(reportValue(reportB, "날짜 조건 병합"), "dated-b 날짜 조건").toBe("예(2026-12-10)");
    const carriedA = reportValue(reportA, "함께 실림") ?? "";
    expect(carriedA.startsWith("예"), `carried-a 함께 실림 「${carriedA}」`).toBe(true);
    // 자기 병합(merge-a)의 부분 글자로 통과하지 않게 낱말 경계로 본다.
    expect(carriedA, "carried-a 를 실어 낸 병합").toMatch(/(^|[^\w-])merge($|[^\w-])/);
    const carriedB = reportValue(reportB, "함께 실림") ?? "";
    expect(carriedB.startsWith("아니오"), `dated-b 함께 실림 「${carriedB}」`).toBe(true);

    const a = deployedParams(res, 0);
    const b = deployedParams(res, 1);
    expect(a.carried, "carried-a carried").toBe("yes");
    expect(a.date_conditioned).toBe("no");
    expect(a.merge_commit).toBe("merge-a");
    expect(b.carried, "dated-b carried").toBe("no");
    expect(b.date_conditioned).toBe("yes");
    expect(b.not_before).toBe("2026-12-10");
    for (const params of [a, b]) {
      expect(params.approvals, "approvals").toBe(0);
      expect(params.outcome, "outcome").toBe("live");
      expect(params.env, "env").toBe("test");
    }
    expect(isFilled(a.live_at), "live_at 이 있다").toBe(true);
    expect(a.live_at, "두 기록의 live_at 이 같다").toBe(b.live_at);

    expect((await world.target.activeDeployment()).commit, "뒤 병합 커밋의 판").toBe("merge");
    expect(callCount(ran, "promote"), "promote").toBe(1);
    expect(ran.builds, "build").toBe(1);
    expect(eventsNamed(world.collector.events(), "release_deployed"), "수집기 release_deployed").toHaveLength(2);

    // 대조: 같은 전제에서 사람 승인 기록 1
    const control = await runWorld({ merges }, { ...inputOverrides, humanApprovals: 1 });
    for (let i = 0; i < 2; i += 1) {
      expect(epicReport(control.res, i), `대조 ${i}: 승인 1`).toContain("- 사람 승인 기록 수: 1");
      expect(deployedParams(control.res, i).on_time, `대조 ${i}: on_time`).toBe("no");
    }
  });
});

// ---------------------------------------------------------------- TC-002

describe("TC-auto-deploy-s6-i2-redo-002 적용 전 이관 둘이 북마크 뒤 운영 반영 앞에 모두 적용된다", () => {
  it("TC-auto-deploy-s6-i2-redo-002 적용 전 이관 둘이 release.json 에 적힌 것과 상관없이 북마크 뒤, 운영 반영 앞에 모두 적용되고 지우는 이관이 표시된다", async () => {
    const ran = await runWorld({ pending: [M_DROP, M_ADD], migrationSql: MIGRATION_SQL }, { declaredMigrations: [M_ADD] });
    const { res, world } = ran;

    expect(res.exitCode).toBe(0);
    const report = epicReport(res, 0);
    const mig = present(res.migration, "이관 기록");
    expect(ms(mig.rewindPointAt), "북마크 기록 시각 < 이관 적용 시각").toBeLessThan(ms(mig.appliedAt));
    expect(ms(mig.appliedAt), "이관 적용 시각 < 운영 반영 끝 시각").toBeLessThan(ms(res.deployed.prodLiveAt));

    expect(callCount(ran, "recordRewindPoint")).toBe(1);
    expect(callCount(ran, "applyMigrations", "production")).toBe(1);
    expect(callCount(ran, "promote")).toBe(1);
    expect(callIndex(ran, "recordRewindPoint")).toBeLessThan(callIndex(ran, "applyMigrations", "production"));
    expect(callIndex(ran, "applyMigrations", "production")).toBeLessThan(callIndex(ran, "promote"));

    expect(isNonEmptyString(mig.rewindPoint), "북마크 값").toBe(true);
    expect(reportValue(report, "북마크 값")).toBe(mig.rewindPoint);
    const appliedText = reportValue(report, "적용한 이관") ?? "";
    expect(appliedText).toContain(M_DROP);
    expect(appliedText).toContain(M_ADD);
    expect(ms(reportValue(report, "이관 적용 시각"))).toBe(ms(mig.appliedAt));
    const destructive = reportValue(report, "지우거나 고치는 이관") ?? "";
    expect(destructive.startsWith("있음"), `지우거나 고치는 이관 「${destructive}」`).toBe(true);
    expect(destructive).toContain(M_DROP);
    expect(destructive).not.toContain(M_ADD);

    expect(await world.target.listPendingMigrations("production"), "운영에 남은 이관").toEqual([]);
    expect(world.target.rewinds()).toBe(0);

    const ev = paramsOf(present(res.migrationEvent, "release_migration_applied 이벤트"));
    expect(ev.bookmark).toBe(mig.rewindPoint);
    expect(ev.declared).toBe(1);
    expect(ev.applied).toBe(2);
    expect(ev.pending).toBe(2);
    expect(ev.rewound).toBe("no");
    expect(ev.sequence).toBe("clean");
    expect(ev.destructive).toBe("yes");
    expect(ev.failed_migration).toBe("none");

    // 대조: 더하는 이관 하나만 남았다
    const control = await runWorld({ pending: [M_ADD], migrationSql: MIGRATION_SQL }, { declaredMigrations: [M_ADD] });
    expect(reportValue(epicReport(control.res, 0), "지우거나 고치는 이관"), "대조: 지우거나 고치는 이관").toBe("없음");
    const controlEv = paramsOf(present(control.res.migrationEvent, "대조 이벤트"));
    expect(controlEv.destructive).toBe("no");
    expect(controlEv.applied).toBe(1);
  });
});

// ---------------------------------------------------------------- TC-003

describe("TC-auto-deploy-s6-i2-redo-003 되감기 지점 기록이나 이관 적용이 실패하면 운영 코드가 그대로다", () => {
  it("TC-auto-deploy-s6-i2-redo-003 되감기 지점 기록이나 이관 적용이 실패하면 운영 코드가 그대로이고 되감기가 없으며 실패 단계가 남는다", async () => {
    const rewindFail = await runWorld({ pending: [M_ADD], failRewindPoint: true, migrationSql: MIGRATION_SQL }, { declaredMigrations: [M_ADD] });
    const migrateFail = await runWorld(
      { pending: [M_DROP, M_ADD], failMigration: M_ADD, migrationSql: MIGRATION_SQL },
      { declaredMigrations: [M_DROP, M_ADD] },
    );

    for (const [label, ran] of [["(가)", rewindFail], ["(나)", migrateFail]] as const) {
      expect(ran.res.exitCode, `${label} 종료 코드`).toBe(1);
      expect(await ran.world.target.activeDeployment(), `${label} 활성 배포`).toEqual(ran.before);
      expect(callCount(ran, "promote"), `${label} promote`).toBe(0);
      expect(callCount(ran, "activate"), `${label} activate`).toBe(0);
      expect(ran.world.target.rewinds(), `${label} 되감기`).toBe(0);
      const params = deployedParams(ran.res, 0);
      expect(params.outcome, `${label} outcome`).toBe("failed");
      expect(params.on_time, `${label} on_time`).toBe("no");
    }

    // (가) 되감기 지점 기록 실패
    const reportA = epicReport(rewindFail.res, 0);
    expect(reportCount(reportA, "실패 단계"), "(가) 실패 단계 줄 수").toBe(1);
    expect(reportA).toContain("- 실패 단계: 되감기 지점 기록");
    expect(callCount(rewindFail, "applyMigrations", "production")).toBe(0);
    expect(await rewindFail.world.target.listPendingMigrations("production")).toEqual([M_ADD]);
    const evA = paramsOf(present(rewindFail.res.migrationEvent, "(가) 이관 이벤트"));
    expect(evA.bookmark).toBe("none");
    expect(evA.applied).toBe(0);
    expect(evA.sequence).toBe("halted");
    expect(evA.failed_migration).toBe("none");
    expect(deployedParams(rewindFail.res, 0).failed_step).toBe("되감기 지점 기록");

    // (나) 둘째 이관 적용 실패
    const reportB = epicReport(migrateFail.res, 0);
    expect(reportB).toContain("- 실패 단계: 이관 적용");
    expect(isNonEmptyString(reportValue(reportB, "북마크 값")), "(나) 북마크 값").toBe(true);
    const appliedText = reportValue(reportB, "적용한 이관") ?? "";
    expect(appliedText).toContain(M_DROP);
    expect(appliedText).not.toContain(M_ADD);
    expect(reportValue(reportB, "실패한 이관")).toBe(M_ADD);
    expect(await migrateFail.world.target.listPendingMigrations("production")).toEqual([M_ADD]);
    const evB = paramsOf(present(migrateFail.res.migrationEvent, "(나) 이관 이벤트"));
    expect(evB.applied).toBe(1);
    expect(evB.failed_migration).toBe(M_ADD);
    expect(evB.sequence).toBe("halted");
    expect(deployedParams(migrateFail.res, 0).failed_step).toBe("이관 적용");
  });
});

// ---------------------------------------------------------------- TC-004

describe("TC-auto-deploy-s6-i2-redo-004 미리보기 스모크에서 멈추면 운영 D1 과 운영 코드를 건드리지 않는다", () => {
  it("TC-auto-deploy-s6-i2-redo-004 결제 화면에 구매 버튼이 없거나 세 화면 가운데 하나가 5xx 면 미리보기 스모크에서 멈추고 운영 D1 과 운영 코드를 건드리지 않는다", async () => {
    const cases = [
      { name: "구매 버튼 없음", smoke: { purchaseButtonVisible: false }, failedCheck: "결제 화면 구매 버튼" },
      { name: "홈 500", smoke: { home: 500 }, failedCheck: "홈" },
      { name: "결과 화면 503", smoke: { result: 503 }, failedCheck: "결과 화면" },
      { name: "결제 화면 500", smoke: { checkout: 500 }, failedCheck: "결제 화면" },
    ];

    for (const item of cases) {
      const ran = await runWorld({ pending: [M_ADD], migrationSql: MIGRATION_SQL, smoke: item.smoke }, { declaredMigrations: [M_ADD] });
      const { res, world, before } = ran;

      expect(res.exitCode, `${item.name}: 종료 코드`).toBe(1);
      const report = epicReport(res, 0);
      expect(report, `${item.name}: 실패 단계`).toContain("- 실패 단계: 미리보기 스모크");
      expect(report, `${item.name}: 실패한 확인`).toContain(`- 실패한 확인: ${item.failedCheck}`);
      expect(await world.target.listPendingMigrations("production"), `${item.name}: 운영에 남은 이관`).toEqual([M_ADD]);
      expect(await world.target.activeDeployment(), `${item.name}: 활성 배포`).toEqual(before);
      expect(callCount(ran, "recordRewindPoint")).toBe(0);
      expect(callCount(ran, "applyMigrations", "production")).toBe(0);
      expect(callCount(ran, "promote")).toBe(0);
      expect(world.target.previewDeploys()).toBe(1);
      expect(res.migrationEvent, `${item.name}: 이관 단계가 시작되지 않았다`).toBeNull();
      const params = deployedParams(res, 0);
      expect(params.outcome).toBe("failed");
      expect(params.failed_step).toBe("미리보기 스모크");
    }
  });
});

// ---------------------------------------------------------------- TC-005

describe("TC-auto-deploy-s6-i2-redo-005 감시가 상한을 넘으면 코드만 배포 전 판으로 돌아간다", () => {
  it("TC-auto-deploy-s6-i2-redo-005 감시가 상한을 넘으면 코드만 배포 전 판으로 돌아가고 적용된 이관은 그대로이며 일시 오류 한 건은 되돌리지 않는다", async () => {
    const ran = await runWorld({ pending: [M_ADD], migrationSql: MIGRATION_SQL, prodStatus: () => 500 }, { declaredMigrations: [M_ADD] });
    const { res, world, before } = ran;

    expect(res.exitCode, "종료 코드").toBe(3);
    expect(await world.target.activeDeployment(), "활성 배포가 배포 전 판").toEqual(before);
    expect(callCount(ran, "promote")).toBe(1);
    expect(callCount(ran, "activate")).toBe(1);
    expect(callIndex(ran, "promote")).toBeLessThan(callIndex(ran, "activate"));
    expect(await world.target.listPendingMigrations("production"), "적용한 이관은 남는다").toEqual([]);
    expect(world.target.rewinds()).toBe(0);

    const report = epicReport(res, 0);
    const rolledBack = reportValue(report, "돌린 시각");
    // NaN 끼리는 toBe 로 같다고 나오니 값이 시각인지 먼저 본다.
    expect(Number.isFinite(ms(rolledBack)), "돌린 시각이 시각 값이다").toBe(true);
    expect(ms(rolledBack), "돌린 시각").toBe(ms(res.deployed.rolledBackAt));
    expect(ms(rolledBack), "돌린 시각이 운영 반영 끝 시각 뒤").toBeGreaterThan(ms(reportValue(report, "운영 반영 끝 시각")));
    const mig = present(res.migration, "이관 기록");
    expect(isNonEmptyString(mig.rewindPoint)).toBe(true);
    expect(reportValue(report, "북마크 값")).toBe(mig.rewindPoint);
    expect(report).toContain("- 스스로 되돌림: 예");
    const params = deployedParams(res, 0);
    expect(params.outcome).toBe("self_rollback");
    expect(params.on_time).toBe("no");

    // 대조 (가): 경로 하나만 계속 5xx
    const single = await runWorld(
      { pending: [M_ADD], migrationSql: MIGRATION_SQL, prodStatus: (path) => (path === "/" ? 500 : 200) },
      { declaredMigrations: [M_ADD] },
    );
    expect(single.res.exitCode, "대조 (가) 종료 코드").toBe(3);
    expect(await single.world.target.activeDeployment(), "대조 (가) 활성 배포").toEqual(single.before);

    // 대조 (나): 첫 바퀴 요청 하나만 5xx
    const transient = await runWorld(
      { pending: [M_ADD], migrationSql: MIGRATION_SQL, prodStatus: (path, round) => (path === "/" && round === 0 ? 500 : 200) },
      { declaredMigrations: [M_ADD] },
    );
    expect(transient.res.exitCode, "대조 (나) 종료 코드").toBe(0);
    expect(callCount(transient, "activate"), "대조 (나) activate").toBe(0);
    expect((await transient.world.target.activeDeployment()).commit, "대조 (나) 활성 커밋").toBe("merge");
    expect(deployedParams(transient.res, 0).outcome, "대조 (나) outcome").toBe("live");
  });
});

// ---------------------------------------------------------------- TC-006

describe("TC-auto-deploy-s6-i2-redo-006 배포 자격이나 권한이 모자라면 사전 점검이 2 로 끝난다", () => {
  it("TC-auto-deploy-s6-i2-redo-006 배포 자격이나 권한이 모자라면 사전 점검이 빠진 항목 하나를 대고 2 로 끝나며 미리보기 배포를 만들지 않는다", async () => {
    const cases = [
      { name: "(가) wrangler 인증 없음", options: { env: { CLOUDFLARE_ACCOUNT_ID: ACCOUNT }, whoami: false }, missing: "deploy_doctor missing=wrangler 인증" },
      { name: "(나) 계정 id 없음", options: { env: { CLOUDFLARE_API_TOKEN: TOKEN }, configAccountId: null }, missing: "deploy_doctor missing=계정 id" },
      { name: "(다) Workers 쓰기 권한 없음", options: { permissions: { workersWrite: false } }, missing: "deploy_doctor missing=Workers 쓰기 권한" },
      { name: "(라) D1 쓰기 권한 없음", options: { permissions: { d1Write: false } }, missing: "deploy_doctor missing=D1 쓰기 권한" },
    ];

    for (const item of cases) {
      const ran = await runWorld(item.options);
      const { res, world, before, lines } = ran;

      expect(res.exitCode, `${item.name}: 종료 코드`).toBe(2);
      expect(lines.filter((line) => line.startsWith("deploy_doctor missing=")), `${item.name}: 빠진 항목 줄`).toEqual([item.missing]);
      expect(world.target.previewDeploys(), `${item.name}: 미리보기 배포`).toBe(0);
      expect(ran.builds, `${item.name}: build`).toBe(0);
      expect(callCount(ran, "deployPreview")).toBe(0);
      expect(callCount(ran, "applyMigrations")).toBe(0);
      expect(callCount(ran, "promote")).toBe(0);
      expect(await world.target.activeDeployment(), `${item.name}: 활성 배포`).toEqual(before);
      const report = epicReport(res, 0);
      expect(report, `${item.name}: 실패 단계`).toContain("- 실패 단계: 사전 점검");
      for (const line of [...lines, ...report]) expect(line, `${item.name}: 비밀 값이 글에 남지 않는다`).not.toContain(TOKEN);
    }

    // (마) 대조: 기본 세계
    const control = await runWorld();
    expect(control.res.exitCode, "(마) 종료 코드").toBe(0);
    expect(control.lines.filter((line) => line.startsWith("deploy_doctor missing=")), "(마) 빠진 항목 줄").toEqual([]);
  });
});

// ---------------------------------------------------------------- TC-007

describe("TC-auto-deploy-s6-i2-redo-007 측정 스냅샷에 두 기록이 hypothesis 매개변수를 채워 잡힌다", () => {
  it("TC-auto-deploy-s6-i2-redo-007 배포 차례 둘을 끝내면 측정 스냅샷에 release_deployed 2건과 release_migration_applied 1건이 hypothesis 매개변수를 빈칸 없이 채워 잡힌다", async () => {
    expect(HYPOTHESIS_PARAMS.release_deployed, "전제: release_deployed 매개변수").toEqual([
      "epic",
      "merge_commit_at",
      "live_at",
      "elapsed_seconds",
      "on_time",
      "approvals",
      "outcome",
    ]);
    expect(HYPOTHESIS_PARAMS.release_migration_applied, "전제: release_migration_applied 매개변수").toEqual([
      "epic",
      "bookmark",
      "bookmark_at",
      "applied_at",
      "live_at",
      "declared",
      "applied",
      "rewound",
    ]);

    const t0 = throwawayNow();
    const merges = [
      { epic: "first-run", mergeCommit: "merge-1", mergeCommitAt: isoBefore(t0, 120) },
      { epic: "second-run", mergeCommit: "merge-2", mergeCommitAt: isoBefore(t0, 60) },
    ];
    const world = createReleaseTestWorld({ pending: [M_ADD], migrationSql: MIGRATION_SQL, merges });
    expect(world.clock.now().getTime(), "전제: 새 세계의 시계가 T0 이상").toBeGreaterThanOrEqual(t0.getTime());
    const start = world.clock.now().toISOString();

    const first = await runAgain(world, {
      mergeCommit: "merge-1",
      epic: "first-run",
      declaredMigrations: [M_ADD],
      mergeCommitAt: new Date(merges[0]!.mergeCommitAt),
    });
    const second = await runAgain(world, {
      mergeCommit: "merge-2",
      epic: "second-run",
      declaredMigrations: [],
      mergeCommitAt: new Date(merges[1]!.mergeCommitAt),
    });
    const end = world.clock.now().toISOString();

    expect(first.res.exitCode, "첫 실행 종료 코드").toBe(0);
    expect(second.res.exitCode, "둘째 실행 종료 코드").toBe(0);

    const snapshot = world.collector.snapshot({ start, end });
    expect(snapshot.events.release_deployed ?? 0, "스냅샷 release_deployed").toBe(2);
    expect(snapshot.events.release_migration_applied ?? 0, "스냅샷 release_migration_applied").toBe(1);

    const events = world.collector.events();
    const deployed = eventsNamed(events, "release_deployed");
    expect(deployed.map((event) => paramsOf(event).epic), "release_deployed 에픽").toEqual(["first-run", "second-run"]);
    for (const event of deployed) {
      const params = paramsOf(event);
      for (const name of HYPOTHESIS_PARAMS.release_deployed) {
        expect(isFilled(params[name]), `${String(params.epic)}.${name} 빈칸 없음`).toBe(true);
        expect(params[name], `${String(params.epic)}.${name} 가 none 이 아니다`).not.toBe("none");
      }
      expect(typeof params.elapsed_seconds, "elapsed_seconds 는 수").toBe("number");
      expect(params.elapsed_seconds as number).toBeGreaterThanOrEqual(0);
      expect(["yes", "no"]).toContain(params.on_time);
      expect(params.approvals).toBe(0);
      expect(params.outcome).toBe("live");
    }

    const migrations = eventsNamed(events, "release_migration_applied");
    expect(migrations, "release_migration_applied 수").toHaveLength(1);
    const mig = paramsOf(migrations[0]);
    expect(mig.epic).toBe("first-run");
    for (const name of HYPOTHESIS_PARAMS.release_migration_applied) {
      expect(isFilled(mig[name]), `migration.${name} 빈칸 없음`).toBe(true);
      expect(mig[name], `migration.${name} 가 none 이 아니다`).not.toBe("none");
    }
    expect(mig.declared).toBe(1);
    expect(mig.applied).toBe(1);
    expect(mig.rewound).toBe("no");

    for (const event of events) expect(paramsOf(event).env, `${event.name} env`).toBe("test");
    expect(second.res.migrationEvent, "둘째 실행 이관 이벤트").toBeNull();
  });
});
