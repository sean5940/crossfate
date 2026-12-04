import { describe, expect, it } from "vitest";

import { createReleaseTestWorld } from "../../../test-support/release.ts";
import { runRelease } from "../run.ts";

describe("release run", () => {
  it("release never applies migrations without a rewind point", async () => {
    const world = createReleaseTestWorld({ pending: ["0042_add_release_notes_table.sql"], failRewindPoint: true });
    const before = await world.target.activeDeployment();
    const callsBefore = world.target.calls().length;

    const res = await runRelease(world.input({ declaredMigrations: ["0042_add_release_notes_table.sql"] }), world.deps);
    const calls = world.target.calls().slice(callsBefore);

    expect(res.exitCode).toBe(1);
    expect(res.deployed.outcome).toBe("halted");
    expect(calls.filter((call) => call.method === "recordRewindPoint")).toHaveLength(1);
    expect(calls.filter((call) => call.method === "applyMigrations" && call.stage === "production")).toHaveLength(0);
    expect(calls.filter((call) => call.method === "promote")).toHaveLength(0);
    expect(await world.target.activeDeployment()).toEqual(before);
    expect(await world.target.listPendingMigrations("production")).toEqual(["0042_add_release_notes_table.sql"]);
  });
});
