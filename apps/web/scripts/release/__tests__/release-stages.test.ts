import { describe, expect, it } from "vitest";

import { createReleaseTestWorld, type ReleaseTestWorld, type ReleaseWorldOptions } from "../../../test-support/release.ts";
import { runDevStage } from "../dev-stage.ts";
import { runPromoteStage } from "../promote-stage.ts";
import { parseMigrationList, STAGES_CONTRACT, type PromoteStageInput } from "../stages.ts";

/**
 * 실행기 두 단계(`release-stages/v1`)의 인수 시험이다. 계약 정본은 하네스
 * `references/sdlc/release.md` 9절 「실행기 두 단계」 다. 바깥 세계는 메모리 대역이다.
 */

const COMMIT = "c0ffee00c0ffee00c0ffee00c0ffee00c0ffee00";
const MERGED_AT = new Date(Date.UTC(2026, 10, 19, 0, 0, 0));

/** 운영을 바꾸는 포트다. 개발 단계와 대조에서 멈춘 운영 단계는 이것을 한 번도 부르지 않는다. */
const PROD_CHANGING = new Set(["promote", "activate", "recordRewindPoint"]);

function prodChanges(world: ReleaseTestWorld, from = 0) {
  return world.target
    .calls()
    .slice(from)
    .filter((call) => PROD_CHANGING.has(call.method) || (call.method === "applyMigrations" && call.stage === "production"));
}

async function dev(world: ReleaseTestWorld) {
  return runDevStage({ commit: COMMIT }, world.deps);
}

function promoteInput(overrides: Partial<PromoteStageInput> & { version: string }): PromoteStageInput {
  return {
    commit: COMMIT,
    expectActive: "v-before",
    expectMigrations: [],
    approvals: 1,
    mergeCommitAt: MERGED_AT,
    ...overrides,
  };
}

/** 개발 단계를 돌고 그 기록 값으로 운영 단계 인자를 만든다. 하네스가 승인 뒤 넘기는 값과 같다. */
async function devThenInput(options: ReleaseWorldOptions = {}) {
  const world = createReleaseTestWorld(options);
  const devResult = await dev(world);
  expect(devResult.exitCode).toBe(0);
  const record = devResult.record;
  const input = promoteInput({
    version: record.candidate?.versionId ?? "",
    expectActive: record.active?.versionId ?? "",
    expectMigrations: record.pendingMigrations ?? [],
  });
  return { world, devRecord: record, input, mark: world.target.calls().length, buildsAfterDev: world.builds() };
}

describe("실행기 개발 단계", () => {
  it("AC1 개발 단계는 운영 이관·운영 반영·되돌림 포트를 한 번도 부르지 않는다", async () => {
    const world = createReleaseTestWorld({ pending: ["0013_x.sql"] });

    const result = await dev(world);

    expect(result.exitCode).toBe(0);
    expect(prodChanges(world)).toEqual([]);
    const methods = new Set(world.target.calls().map((call) => call.method));
    expect([...methods].sort()).toEqual(
      // 사전 점검이 쓰기 권한을 읽는다(checkPermissions, ADR-0058 2.6). 읽기만 하는 포트다.
      ["activeDeployment", "applyMigrations", "checkPermissions", "deployPreview", "listPendingMigrations", "previewUrlsEnabled", "uploadCandidate"].sort(),
    );
    expect(world.target.calls().filter((call) => call.method === "applyMigrations").map((call) => call.stage)).toEqual(["preview"]);
    expect(world.builds()).toBe(1);
    // 운영 활성 판과 운영 D1 은 그대로다.
    expect(await world.target.activeDeployment()).toEqual({ versionId: "v-before", commit: "before", createdAt: "2026-11-18T00:00:00.000Z" });
    expect(await world.target.listPendingMigrations("production")).toEqual(["0013_x.sql"]);
  });

  it("AC1 개발 단계는 미리보기 스모크 뒤에 트래픽 없는 운영 버전을 커밋 꼬리표로 올린다", async () => {
    const world = createReleaseTestWorld();

    await dev(world);

    const order = world.target.calls().map((call) => call.method);
    expect(order.indexOf("deployPreview")).toBeLessThan(order.indexOf("uploadCandidate"));
    expect(order.indexOf("uploadCandidate")).toBeLessThan(order.lastIndexOf("activeDeployment"));
    expect(world.target.calls().find((call) => call.method === "uploadCandidate")?.arg).toBe(COMMIT);
    expect(world.target.calls().find((call) => call.method === "deployPreview")?.arg).toBe(COMMIT);
  });

  it("AC6a 개발 단계 기록은 종료 코드 0 에서 네 칸을 모두 싣고 이관이 없으면 빈 목록이다", async () => {
    const world = createReleaseTestWorld();

    const { exitCode, record } = await dev(world);

    expect(exitCode).toBe(0);
    expect(record).toMatchObject({
      contract: STAGES_CONTRACT,
      stage: "dev",
      commit: COMMIT,
      preview: { url: "https://crossfate-preview.test", versionId: `preview-1-${COMMIT}` },
      candidate: { versionId: "cand-1" },
      active: { versionId: "v-before", commit: "before" },
      pendingMigrations: [],
      productionOrigin: "https://crossfate.app",
    });
    expect(record.report.every((line) => typeof line === "string")).toBe(true);
  });

  it("R6 운영 Worker 의 버전 미리보기 주소가 켜져 있으면 빌드와 업로드 전에 사전 점검 실패로 멈춘다", async () => {
    for (const previewUrls of [true, "error"] as const) {
      const world = createReleaseTestWorld({ previewUrls });

      const { exitCode, record } = await dev(world);

      expect(exitCode).toBe(2);
      expect(world.builds()).toBe(0);
      expect(world.target.calls().some((call) => call.method === "uploadCandidate" || call.method === "deployPreview")).toBe(false);
      expect(record.candidate).toBeNull();
      expect(record.report.join("\n")).toContain("버전 미리보기");
    }
  });

  it("개발 단계 사전 점검이 실패하면 종료 코드 2 이고 아무것도 올리지 않는다", async () => {
    const world = createReleaseTestWorld({ env: {} });

    const { exitCode, record } = await dev(world);

    expect(exitCode).toBe(2);
    expect(world.target.calls().filter((call) => call.method !== "whoami")).toEqual([]);
    expect(record.report.join("\n")).toContain("사전 점검");
  });

  it("개발 단계가 미리보기 스모크에서 멈추면 종료 코드 1 이고 후보를 올리지 않는다", async () => {
    const world = createReleaseTestWorld({ smoke: { checkout: 500 } });

    const { exitCode, record } = await dev(world);

    expect(exitCode).toBe(1);
    expect(world.target.calls().some((call) => call.method === "uploadCandidate")).toBe(false);
    expect(record.candidate).toBeNull();
    expect(record.report.join("\n")).toContain("미리보기 스모크");
  });

  it("후보 올리기가 실패하면 종료 코드 1 이고 기록에 후보가 없다", async () => {
    const world = createReleaseTestWorld({ failUpload: true });

    const { exitCode, record } = await dev(world);

    expect(exitCode).toBe(1);
    expect(record.candidate).toBeNull();
    expect(prodChanges(world)).toEqual([]);
  });
});

describe("실행기 운영 단계", () => {
  it("AC2 운영 단계는 빌드·미리보기·버전 올리기를 하지 않고 --version 하나만 운영에 낸다", async () => {
    const { world, input, mark, buildsAfterDev } = await devThenInput();

    const { exitCode, record } = await runPromoteStage(input, world.deps);

    expect(exitCode).toBe(0);
    const calls = world.target.calls().slice(mark);
    expect(world.builds()).toBe(buildsAfterDev);
    expect(calls.some((call) => ["deployPreview", "uploadCandidate", "promote"].includes(call.method))).toBe(false);
    expect(calls.filter((call) => call.method === "activate").map((call) => call.arg)).toEqual([input.version]);
    expect(await world.target.activeDeployment()).toMatchObject({ versionId: input.version, commit: COMMIT });
    expect(record).toMatchObject({ changed: "code", versionId: input.version, previousVersionId: "v-before", migration: null });
    expect(record.deployed.outcome).toBe("live");
  });

  it("AC3 운영 활성 판이 --expect-active 와 다르면 아무것도 바꾸지 않고 종료 코드 1, changed none 이다", async () => {
    const { world, input, mark } = await devThenInput({ pending: ["0013_x.sql"] });

    const { exitCode, record } = await runPromoteStage({ ...input, expectActive: "v-other" }, world.deps);

    expect(exitCode).toBe(1);
    expect(record.changed).toBe("none");
    expect(record.versionId).toBeNull();
    expect(prodChanges(world, mark)).toEqual([]);
    expect(await world.target.listPendingMigrations("production")).toEqual(["0013_x.sql"]);
  });

  it("AC4 운영 D1 의 남은 이관 목록이 --expect-migrations 와 다르면 AC3 과 같다", async () => {
    const cases: Array<{ pending: string[]; expect: string[] }> = [
      { pending: ["0013_x.sql"], expect: [] },
      { pending: [], expect: ["0013_x.sql"] },
      { pending: ["0013_x.sql", "0014_y.sql"], expect: ["0013_x.sql"] },
      // 앞 실행 기록이 없으면 꼬리로 보지 않는다. 첫 실행은 목록 전체가 같아야 한다.
      { pending: ["0014_y.sql"], expect: ["0013_x.sql", "0014_y.sql"] },
    ];
    for (const item of cases) {
      const { world, input, mark } = await devThenInput({ pending: item.pending });

      const { exitCode, record } = await runPromoteStage({ ...input, expectMigrations: item.expect }, world.deps);

      expect(exitCode).toBe(1);
      expect(record.changed).toBe("none");
      expect(prodChanges(world, mark)).toEqual([]);
    }
  });

  it("AC4 이관 목록이 같으면 되감기 지점을 기록한 뒤 적용하고 판을 낸다", async () => {
    const { world, input, mark } = await devThenInput({ pending: ["0013_x.sql"] });

    const { exitCode, record } = await runPromoteStage(input, world.deps);

    expect(exitCode).toBe(0);
    const order = world.target.calls().slice(mark).map((call) => call.method);
    expect(order.indexOf("recordRewindPoint")).toBeLessThan(order.indexOf("applyMigrations"));
    expect(order.indexOf("applyMigrations")).toBeLessThan(order.indexOf("activate"));
    expect(record.migration).toMatchObject({ bookmark: "bookmark-1", applied: ["0013_x.sql"], record: "release_migration_applied" });
    expect(await world.target.listPendingMigrations("production")).toEqual([]);
  });

  it("AC5 감시가 상한을 넘으면 --expect-active 판으로 되돌리고 종료 코드 3 이다", async () => {
    const { world, input } = await devThenInput({ prodStatus: () => 503 });

    const { exitCode, record } = await runPromoteStage(input, world.deps);

    expect(exitCode).toBe(3);
    expect(record.previousVersionId).toBe("v-before");
    expect(record.deployed.outcome).toBe("self_rollback");
    expect(await world.target.activeDeployment()).toEqual({ versionId: "v-before", commit: "before", createdAt: "2026-11-18T00:00:00.000Z" });
  });

  it("AC5 되돌림이 실패하면 종료 코드 4 다", async () => {
    const { world, input } = await devThenInput({ prodStatus: () => 503, failActivate: (id) => id === "v-before" });

    const { exitCode, record } = await runPromoteStage(input, world.deps);

    expect(exitCode).toBe(4);
    expect(record.deployed.outcome).toBe("rollback_failed");
  });

  it("AC6 같은 커밋으로 다시 돌리면 판을 다시 내지 않고 --expect-active 확인을 건너뛰고 감시만 돈다", async () => {
    const { world, input } = await devThenInput();
    expect((await runPromoteStage(input, world.deps)).exitCode).toBe(0);
    const mark = world.target.calls().length;

    const again = await runPromoteStage(input, world.deps);

    expect(again.exitCode).toBe(0);
    expect(again.record.versionId).toBe(input.version);
    expect(prodChanges(world, mark)).toEqual([]);
  });

  it("AC6 다시 도는 운영 단계도 감시가 나쁘면 --expect-active 판으로 되돌린다", async () => {
    let bad = false;
    const { world, input } = await devThenInput({ prodStatus: () => (bad ? 503 : 200) });
    expect((await runPromoteStage(input, world.deps)).exitCode).toBe(0);
    bad = true;

    const again = await runPromoteStage(input, world.deps);

    expect(again.exitCode).toBe(3);
    expect(again.record.previousVersionId).toBe("v-before");
    expect(await world.target.activeDeployment()).toEqual({ versionId: "v-before", commit: "before", createdAt: "2026-11-18T00:00:00.000Z" });
  });

  it("재실행에서 후보가 이미 운영이면 뒤 대조나 읽기가 실패해도 changed 를 code 로 적는다", async () => {
    let broken = false;
    const { world, input } = await devThenInput({ failPendingRead: () => broken });
    expect((await runPromoteStage(input, world.deps)).exitCode).toBe(0);

    const mismatch = await runPromoteStage({ ...input, expectMigrations: ["0099_other.sql"] }, world.deps);
    broken = true;
    const unreadable = await runPromoteStage(input, world.deps);

    for (const result of [mismatch, unreadable]) {
      expect(result.exitCode).toBe(1);
      expect(result.record.changed).toBe("code");
    }
  });

  it("AC6 이관을 일부 적용하고 멈춘 뒤 다시 돌면 남은 이관이 꼬리와 맞을 때 거기서부터 잇는다", async () => {
    const pending = ["0013_a.sql", "0014_b.sql", "0015_c.sql"];
    const { world, input } = await devThenInput({ pending, failMigration: "0014_b.sql" });
    const first = await runPromoteStage({ ...input }, world.deps);
    expect(first.exitCode).toBe(1);
    expect(await world.target.listPendingMigrations("production")).toEqual(["0014_b.sql", "0015_c.sql"]);
    world.target.heal();

    const again = await runPromoteStage({ ...input }, world.deps);

    expect(again.exitCode).toBe(0);
    expect(again.record.migration?.applied).toEqual(["0014_b.sql", "0015_c.sql"]);
    expect(await world.target.listPendingMigrations("production")).toEqual([]);
    expect(await world.target.activeDeployment()).toMatchObject({ versionId: input.version, commit: COMMIT });
  });

  it("AC6 앞 실행이 다른 승인 목록이었으면 꼬리로 받지 않고 바꾸지 않는다", async () => {
    const { world, input } = await devThenInput({ pending: ["0013_a.sql", "0014_b.sql"], failMigration: "0014_b.sql" });
    expect((await runPromoteStage(input, world.deps)).exitCode).toBe(1);
    world.target.heal();
    const mark = world.target.calls().length;

    const again = await runPromoteStage({ ...input, expectMigrations: ["0012_z.sql", "0014_b.sql"] }, world.deps);

    expect(again.exitCode).toBe(1);
    expect(again.record.changed).toBe("none");
    expect(prodChanges(world, mark)).toEqual([]);
  });

  it("AC6a 빈 --expect-migrations 는 이관 없음이고 남은 이관이 없으면 같다고 본다", async () => {
    expect(parseMigrationList("")).toEqual([]);
    expect(parseMigrationList(" 0013_a.sql , 0014_b.sql ")).toEqual(["0013_a.sql", "0014_b.sql"]);
    const { world, input } = await devThenInput();

    const { exitCode } = await runPromoteStage({ ...input, expectMigrations: parseMigrationList("") }, world.deps);

    expect(exitCode).toBe(0);
  });

  it("AC7 이관 적용이 실패하면 종료 코드 1, changed db 이고 북마크가 남고 판을 내지 않는다", async () => {
    const { world, input, mark } = await devThenInput({ pending: ["0013_a.sql", "0014_b.sql"], failMigration: "0014_b.sql" });

    const { exitCode, record } = await runPromoteStage(input, world.deps);

    expect(exitCode).toBe(1);
    expect(record.changed).toBe("db");
    expect(record.migration?.bookmark).toBe("bookmark-1");
    expect(record.migration?.failed).toBe("0014_b.sql");
    expect(world.target.calls().slice(mark).some((call) => call.method === "activate")).toBe(false);
  });

  it("되감기 지점을 읽지 못하면 이관을 적용하지 않고 changed none 으로 멈춘다", async () => {
    const { world, input, mark } = await devThenInput({ pending: ["0013_a.sql"], failRewindPoint: true });

    const { exitCode, record } = await runPromoteStage(input, world.deps);

    expect(exitCode).toBe(1);
    expect(record.changed).toBe("none");
    expect(world.target.calls().slice(mark).some((call) => call.method === "applyMigrations" || call.method === "activate")).toBe(false);
  });

  it("판을 내다 실패하면 바뀌었는지 몰라 changed unknown 이다", async () => {
    const { world, input } = await devThenInput({ failActivate: (id) => id.startsWith("cand-") });

    const { exitCode, record } = await runPromoteStage(input, world.deps);

    expect(exitCode).toBe(1);
    expect(record.changed).toBe("unknown");
  });

  it("운영 단계 사전 점검이 실패하면 종료 코드 2, changed none 이다", async () => {
    const { world, input, mark } = await devThenInput();

    const { exitCode, record } = await runPromoteStage(input, { ...world.deps, env: {} });

    expect(exitCode).toBe(2);
    expect(record.changed).toBe("none");
    expect(prodChanges(world, mark)).toEqual([]);
  });
});

describe("실행기 두 단계 기록", () => {
  const SECRET = "cf-secret-token-0123456789";

  it("AC8 두 기록이 계약 꼴이고 비밀 값이 어디에도 남지 않는다", async () => {
    const env = { CLOUDFLARE_API_TOKEN: SECRET, CLOUDFLARE_ACCOUNT_ID: "acct" };
    const lines: string[] = [];
    const world = createReleaseTestWorld({ env, pending: ["0013_a.sql"], failMigration: "0013_a.sql", errorDetail: SECRET });
    const deps = { ...world.deps, log: (line: string) => lines.push(line) };

    const devResult = await runDevStage({ commit: COMMIT }, deps);
    const promoteResult = await runPromoteStage(
      promoteInput({ version: devResult.record.candidate?.versionId ?? "", expectMigrations: ["0013_a.sql"] }),
      deps,
    );

    expect(Object.keys(devResult.record).sort()).toEqual(
      ["active", "candidate", "commit", "contract", "pendingMigrations", "preview", "productionOrigin", "report", "stage"].sort(),
    );
    expect(Object.keys(promoteResult.record).sort()).toEqual(
      ["changed", "commit", "contract", "deployed", "migration", "previousVersionId", "productionOrigin", "report", "stage", "versionId"].sort(),
    );
    expect(promoteResult.record).toMatchObject({ contract: STAGES_CONTRACT, stage: "promote", commit: COMMIT, changed: "db" });
    expect(promoteResult.record.report.length).toBeGreaterThan(0);
    const everything = JSON.stringify([devResult.record, promoteResult.record, lines]);
    expect(everything).toContain("[redacted]");
    expect(everything).not.toContain(SECRET);
  });

  it("AC8 멈춘 개발 단계 기록에도 실패 단계와 사유가 있고 비밀 값이 없다", async () => {
    const world = createReleaseTestWorld({
      env: { CLOUDFLARE_API_TOKEN: SECRET, CLOUDFLARE_ACCOUNT_ID: "acct" },
      failUpload: true,
      errorDetail: SECRET,
    });

    const { record } = await runDevStage({ commit: COMMIT }, world.deps);

    expect(record.report.join("\n")).toContain("실패 단계");
    expect(JSON.stringify(record)).not.toContain(SECRET);
  });
});
