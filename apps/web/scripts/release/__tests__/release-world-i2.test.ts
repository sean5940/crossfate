import { describe, expect, it } from "vitest";

import { createReleaseTestWorld } from "../../../test-support/release.ts";
import { RELEASE_CONDITION_PATH } from "../git-log.ts";
import {
  HYPOTHESIS_PARAMS,
  MEASUREMENT_CLIENT_ID,
  MEASUREMENT_SECRET_ENV,
  type ReleaseDeployedEvent,
  type ReleaseMigrationEvent,
} from "../measurement.ts";
import { SECRET_ENV_NAMES } from "../redact.ts";

function deployedEvent(liveAt: string, epic = "e"): ReleaseDeployedEvent {
  return {
    name: "release_deployed",
    params: {
      epic,
      merge_commit: "m",
      merge_commit_at: "2026-11-19T00:00:00.000Z",
      live_at: liveAt,
      elapsed_seconds: "none",
      on_time: "no",
      approvals: 0,
      outcome: "failed",
      carried: "no",
      date_conditioned: "no",
      not_before: "none",
      failed_step: "none",
      env: "test",
      session_id: 1,
      engagement_time_msec: 1,
    },
  };
}

function migrationEvent(liveAt: string): ReleaseMigrationEvent {
  return {
    name: "release_migration_applied",
    params: {
      epic: "e",
      bookmark: "b",
      bookmark_at: "2026-11-19T00:00:00.000Z",
      applied_at: "2026-11-19T00:00:00.000Z",
      live_at: liveAt,
      declared: 0,
      applied: 0,
      pending: 0,
      rewound: "no",
      sequence: "clean",
      failed_migration: "none",
      destructive: "no",
      env: "test",
      session_id: 1,
      engagement_time_msec: 1,
    },
  };
}

describe("release i2 shared values", () => {
  it("measurement constants and hypothesis params match ADR-0058 section 6", () => {
    expect(MEASUREMENT_CLIENT_ID).toBe("release-runner.crossfate");
    expect(MEASUREMENT_SECRET_ENV).toBe("GA4_MP_API_SECRET");
    expect(HYPOTHESIS_PARAMS).toEqual({
      release_deployed: ["epic", "merge_commit_at", "live_at", "elapsed_seconds", "on_time", "approvals", "outcome"],
      release_migration_applied: ["epic", "bookmark", "bookmark_at", "applied_at", "live_at", "declared", "applied", "rewound"],
    });
    expect(SECRET_ENV_NAMES).toEqual(["CLOUDFLARE_API_TOKEN", "GA4_MP_API_SECRET"]);
    expect(RELEASE_CONDITION_PATH).toBe(".planning/epics/<key>/release-condition.json");
  });
});

describe("createReleaseTestWorld i2", () => {
  it("defaults: input, permissions, preview database id and env file", async () => {
    const world = createReleaseTestWorld();
    expect(world.input()).toMatchObject({ epic: "auto-deploy-s6-i2-redo", env: "test", mergeCommit: "merge" });
    const permissions = await world.target.checkPermissions();
    expect(permissions.workersWrite).toBe(true);
    expect(permissions.d1Write).toBe(true);
    const id = world.deps.previewDatabaseId;
    expect(id).not.toBeNull();
    expect(id).not.toBe("");
    expect(id).not.toMatch(/TODO|REPLACE|^<.*>$/);
    expect(await world.deps.readEnvFile()).toHaveProperty("NEXT_PUBLIC_SITE_URL");
    expect(world.deps.sender).toBe(world.collector);
  });

  it("default git log gives the input merge alone", async () => {
    const world = createReleaseTestWorld();
    const merges = await world.deps.git.listEpicMerges("before", "merge");
    expect(merges).toEqual([
      { epic: "auto-deploy-s6-i2-redo", mergeCommit: "merge", mergeCommitAt: "2026-11-19T00:00:00.000Z", notBefore: null },
    ]);
  });

  it("lists epic merges oldest first and drops the ones already live", async () => {
    const world = createReleaseTestWorld({
      merges: [
        { epic: "a", mergeCommit: "merge-1", mergeCommitAt: "2026-11-18T00:00:00.000Z" },
        { epic: "b", mergeCommit: "merge-2", mergeCommitAt: "2026-11-18T01:00:00.000Z", notBefore: "2026-11-20" },
      ],
    });
    const both = await world.deps.git.listEpicMerges("before", "merge-2");
    expect(both.map((merge) => merge.mergeCommit)).toEqual(["merge-1", "merge-2"]);
    expect(both[0]?.notBefore).toBeNull();
    expect(both[1]?.notBefore).toBe("2026-11-20");

    await world.target.promote("merge-1");
    const active = await world.target.activeDeployment();
    const rest = await world.deps.git.listEpicMerges(active.commit, "merge-2");
    expect(rest.map((merge) => merge.mergeCommit)).toEqual(["merge-2"]);
  });

  it("collector keeps events in order without network and windows the snapshot", async () => {
    const world = createReleaseTestWorld();
    const first = deployedEvent("2026-11-19T00:10:00.000Z", "one");
    const second = migrationEvent("2026-11-19T00:20:00.000Z");
    const late = deployedEvent("2026-11-19T05:00:00.000Z", "two");
    const sent = await world.collector.send([first, second]);
    await world.collector.send([late]);
    expect(sent.sent).toBe(true);
    expect(world.collector.events()).toEqual([first, second, late]);
    expect(world.collector.snapshot({ start: "2026-11-19T00:00:00.000Z", end: "2026-11-19T01:00:00.000Z" })).toEqual({
      events: { release_deployed: 1, release_migration_applied: 1 },
    });
    expect(world.collector.snapshot({ start: "2026-11-19T04:00:00.000Z", end: "2026-11-19T06:00:00.000Z" })).toEqual({
      events: { release_deployed: 1 },
    });
  });

  it("collector windows events that never went live by the time they were recorded", async () => {
    const world = createReleaseTestWorld();
    await world.collector.send([deployedEvent("none")]);
    const now = world.clock.now().toISOString();
    expect(world.collector.snapshot({ start: now, end: now })).toEqual({ events: { release_deployed: 1 } });
    expect(world.collector.snapshot({ start: "2020-01-01T00:00:00.000Z", end: "2020-01-02T00:00:00.000Z" })).toEqual({
      events: {},
    });
  });

  it("permissions, untagged promote and deployment history", async () => {
    const denied = createReleaseTestWorld({ permissions: { d1Write: false } });
    const check = await denied.target.checkPermissions();
    expect(check.d1Write).toBe(false);
    expect(check.workersWrite).toBe(true);

    const untagged = createReleaseTestWorld({ tagApplied: false });
    await untagged.target.promote("merge");
    expect((await untagged.target.activeDeployment()).commit).toBeNull();

    const world = createReleaseTestWorld();
    const before = await world.target.activeDeployment();
    await world.target.promote("c1");
    await world.target.promote("c2");
    await world.target.activate(before.versionId);
    const history = await world.target.deploymentHistory();
    expect(history.map((item) => item.commit)).toEqual(["before", "c2", "c1", "before"]);
    for (const item of history) expect(item.createdAt).toMatch(/Z$/);
    const times = history.map((item) => Date.parse(item.createdAt));
    for (let i = 1; i < times.length; i += 1) {
      expect(times[i - 1]).toBeGreaterThan(times[i] as number);
    }
    expect(await world.target.activeDeployment()).toEqual(before);
  });

  it("migration sql defaults to an additive create table and honours overrides", async () => {
    const world = createReleaseTestWorld({ migrationSql: { "0002_drop.sql": "DROP TABLE x;" } });
    expect(await world.deps.readMigrationSql("0001_add.sql")).toMatch(/^CREATE TABLE /);
    expect(await world.deps.readMigrationSql("0002_drop.sql")).toBe("DROP TABLE x;");
  });
});
