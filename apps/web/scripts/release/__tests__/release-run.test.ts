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

  /** 부른 차례만 적는 앞단이다. */
  function recordingFront(problems: { off?: string; capture?: string } = {}) {
    const calls: string[] = [];
    return {
      calls,
      async turnOff() {
        calls.push("off");
        if (problems.off) throw new Error(problems.off);
      },
      async leaveOff(reason: string) {
        calls.push("leave off");
        return `꺼 둠. ${reason}`;
      },
      async capture() {
        calls.push("capture");
        return problems.capture ?? null;
      },
      async turnOn(_commit: string, version: string | null) {
        calls.push(`on ${version}`);
        return "켬";
      },
    };
  }

  it("앞단을 끄지 못하면 뒤를 내지 않는다", async () => {
    const world = createReleaseTestWorld();
    const front = recordingFront({ off: "앞단을 끄지 못했다" });
    const res = await runRelease(world.input(), { ...world.deps, front });
    expect(res.exitCode).toBe(1);
    expect(res.deployed.reason).toContain("앞단을 끄지 못했다");
    expect(world.target.calls().some((call) => call.method === "promote")).toBe(false);
    expect(front.calls).toEqual(["off"]);
  });

  it("뒤가 살아 있으면 그 판으로 앞단을 켜고 못 켜도 배포는 성공이다", async () => {
    const world = createReleaseTestWorld();
    const front = recordingFront();
    const res = await runRelease(world.input(), { ...world.deps, front });
    // 뒤를 낸 바로 뒤에 한 번 더 본다. 겹쳐 돈 배포가 그사이 켰을 수 있다.
    expect(front.calls).toEqual(["off", "leave off", "capture", `on ${res.deployed.versionId}`]);
    expect(res.report).toContain("- 앞단: 켬");

    const failing = createReleaseTestWorld();
    const broken = recordingFront({ capture: "저장본을 뜨지 못했다" });
    const second = await runRelease(failing.input(), { ...failing.deps, front: broken });
    expect(second.deployed.outcome).toBe("live");
    expect(second.exitCode).toBe(0);
    expect(broken.calls).toEqual(["off", "leave off", "capture", "leave off"]);
    expect(second.report).toContain("- 앞단: 꺼 둠. 저장본을 뜨지 못했다");
  });

  it("뒤를 되돌리면 앞단은 꺼 둔다", async () => {
    const world = createReleaseTestWorld();
    const front = recordingFront();
    const res = await runRelease(world.input(), { ...world.deps, front, probe: { get: async () => 503 } });
    expect(res.exitCode).toBe(3);
    expect(front.calls).toEqual(["off", "leave off", "capture"]);
    expect(res.report).toContain("- 앞단: 꺼 둠. 뒤를 새로 냈다");
  });
});
