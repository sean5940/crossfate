import { describe, expect, it } from "vitest";

import { createReleaseTestWorld } from "../../../test-support/release.ts";
import { runRelease } from "../run.ts";

describe("release run", () => {
  it("release never applies migrations without a rewind point", async () => {
    const world = createReleaseTestWorld({
      pending: ["0042_add_release_notes_table.sql"],
      failRewindPoint: true,
    });
    const lines: string[] = [];
    const res = await runRelease(world.input({ declaredMigrations: ["0042_add_release_notes_table.sql"] }), {
      ...world.deps,
      log: (line) => lines.push(line),
    });

    const production = world.target.calls().filter((call) => call.stage === "production");
    expect(production.filter((call) => call.method === "applyMigrations")).toHaveLength(0);
    expect(production.filter((call) => call.method === "promote")).toHaveLength(0);
    expect(res.exitCode).toBe(1);
    expect(res.deployed.outcome).toBe("halted");
    expect(res.migration?.applied).toEqual([]);
    expect(await world.target.listPendingMigrations("production")).toEqual(["0042_add_release_notes_table.sql"]);
  });
});
