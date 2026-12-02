import { describe, expect, it } from "vitest";

import type { CommandRunner } from "../cloudflare-target.ts";
import { createGitLog, parseEpicFromMergeSubject, parseReleaseCondition } from "../git-log.ts";
import {
  buildMeasurementPayload,
  createGa4MeasurementSender,
  HYPOTHESIS_PARAMS,
  MEASUREMENT_CLIENT_ID,
  toOutcome,
  type ReleaseDeployedEvent,
  type ReleaseMigrationEvent,
} from "../measurement.ts";
import { isDestructiveMigration } from "../migration-kind.ts";
import { WATCH_PATHS, WATCH_REQUEST_TIMEOUT_MS, watchProduction, type WatchProbe } from "../watch.ts";

const SECRET = "mp-secret-unit-9876543210";

function deployed(env: "production" | "test", epic = "e"): ReleaseDeployedEvent {
  return {
    name: "release_deployed",
    params: {
      epic,
      merge_commit: "m",
      merge_commit_at: "2026-11-19T00:00:00.000Z",
      live_at: "2026-11-19T00:05:00.000Z",
      elapsed_seconds: 300,
      on_time: "yes",
      approvals: 0,
      outcome: "live",
      carried: "no",
      date_conditioned: "no",
      not_before: "none",
      failed_step: "none",
      env,
      session_id: 1763510700,
      engagement_time_msec: 1,
    },
  };
}

function migration(env: "production" | "test"): ReleaseMigrationEvent {
  return {
    name: "release_migration_applied",
    params: {
      epic: "e",
      bookmark: "bm",
      bookmark_at: "2026-11-19T00:03:00.000Z",
      applied_at: "2026-11-19T00:04:00.000Z",
      live_at: "2026-11-19T00:05:00.000Z",
      declared: 0,
      applied: 1,
      pending: 1,
      rewound: "no",
      sequence: "clean",
      failed_migration: "none",
      destructive: "no",
      env,
      session_id: 1763510701,
      engagement_time_msec: 1,
    },
  };
}

function fakeFetch(answer: number | "throw"): { fetch: typeof fetch; urls: string[]; bodies: unknown[] } {
  const urls: string[] = [];
  const bodies: unknown[] = [];
  const fn = async (input: unknown, init?: { body?: unknown }): Promise<Response> => {
    const url = String(input);
    urls.push(url);
    bodies.push(typeof init?.body === "string" ? JSON.parse(init.body) : init?.body);
    if (answer === "throw") throw new Error(`connect failed ${url}`);
    return new Response(null, { status: answer });
  };
  return { fetch: fn as unknown as typeof fetch, urls, bodies };
}

/** 받은 명령에 정한 출력을 돌려주는 대역이다. 받은 명령을 모은다. */
function fakeRunner(answer: (args: readonly string[]) => { code: number; stdout: string }): {
  runner: CommandRunner;
  commands: string[][];
} {
  const commands: string[][] = [];
  return {
    commands,
    runner: {
      run(command, args) {
        commands.push([command, ...args]);
        const out = answer(args);
        return Promise.resolve({ ...out, stderr: "" });
      },
    },
  };
}

const SEP = "\u001f";

describe("release i2 부품", () => {
  it("measurement events use hypothesis param names and never carry empty values", () => {
    expect(["live", "self_rollback", "halted", "rollback_failed"].map((value) => toOutcome(value as never))).toEqual([
      "live",
      "self_rollback",
      "failed",
      "failed",
    ]);
    const payload = buildMeasurementPayload([deployed("production"), migration("production")]);
    expect(payload.client_id).toBe(MEASUREMENT_CLIENT_ID);
    expect(payload.events.map((event) => event.name)).toEqual(["release_deployed", "release_migration_applied"]);
    for (const event of payload.events) {
      const names = HYPOTHESIS_PARAMS[event.name as keyof typeof HYPOTHESIS_PARAMS];
      for (const name of names) expect(Object.keys(event.params)).toContain(name);
      for (const value of Object.values(event.params)) expect(value === "" || value === null || value === undefined).toBe(false);
      expect(Number.isInteger(event.timestamp_micros)).toBe(true);
    }
    // 끝난 시각(live_at)이 이벤트 시각이다.
    expect(payload.events[0]?.timestamp_micros).toBe(Date.parse("2026-11-19T00:05:00.000Z") * 1000);
  });

  it("measurement sender drops test events and redacts the api secret", async () => {
    const env = { GA4_MEASUREMENT_ID: "G-UNIT000001", GA4_MP_API_SECRET: SECRET };
    const ok = fakeFetch(204);
    const sender = createGa4MeasurementSender({ env, measurementEnvName: "GA4_MEASUREMENT_ID", fetch: ok.fetch });
    expect(await sender.send([deployed("production"), deployed("test", "only-test"), migration("production")])).toEqual({
      sent: true,
      reason: null,
    });
    expect(ok.urls).toHaveLength(1);
    expect(ok.urls[0]?.startsWith("https://www.google-analytics.com/mp/collect?measurement_id=G-UNIT000001")).toBe(true);
    const sentEvents = (ok.bodies[0] as { events: Array<{ params: Record<string, unknown> }> }).events;
    expect(sentEvents.map((event) => event.params.env)).toEqual(["production", "production"]);

    // 시험 기록만 있으면 요청을 내지 않는다.
    const before = ok.urls.length;
    const onlyTest = await sender.send([deployed("test")]);
    expect(onlyTest.sent).toBe(false);
    expect(ok.urls.length).toBe(before);

    // 비밀이 없으면 요청 없이 사유를 준다.
    const none = fakeFetch(204);
    const missing = await createGa4MeasurementSender({ env: { GA4_MEASUREMENT_ID: "G-UNIT000001" }, measurementEnvName: "GA4_MEASUREMENT_ID", fetch: none.fetch }).send([
      deployed("production"),
    ]);
    expect(missing.sent).toBe(false);
    expect(missing.reason).toContain("GA4_MP_API_SECRET");
    expect(none.urls).toHaveLength(0);

    // 측정 ID 가 없어도 같다.
    const noId = await createGa4MeasurementSender({ env: { GA4_MP_API_SECRET: SECRET }, measurementEnvName: "GA4_MEASUREMENT_ID", fetch: none.fetch }).send([
      deployed("production"),
    ]);
    expect(noId.sent).toBe(false);
    expect(noId.reason).toContain("GA4_MEASUREMENT_ID");

    // 2xx 가 아니거나 던지면 throw 하지 않고 비밀 없는 사유를 준다.
    for (const answer of [500, "throw"] as const) {
      const fake = fakeFetch(answer);
      const result = await createGa4MeasurementSender({ env, measurementEnvName: "GA4_MEASUREMENT_ID", fetch: fake.fetch }).send([deployed("production")]);
      expect(result.sent).toBe(false);
      expect(result.reason ?? "").not.toBe("");
      expect(result.reason ?? "").not.toContain(SECRET);
    }
  });

  it("destructive migration detection ignores comments and strings", () => {
    expect(isDestructiveMigration("alter table results drop column legacy_note;")).toBe(true);
    expect(isDestructiveMigration("Drop Index idx_a;")).toBe(true);
    expect(isDestructiveMigration("DELETE FROM results WHERE id = 'x';")).toBe(true);
    expect(isDestructiveMigration("update results set a = 1;")).toBe(true);
    expect(isDestructiveMigration("ALTER TABLE a RENAME COLUMN b TO c;")).toBe(true);
    expect(isDestructiveMigration("-- DROP TABLE a\n/* DROP\nCOLUMN b */\nCREATE TABLE b (note TEXT DEFAULT 'it''s DROP TABLE a');")).toBe(false);
    expect(isDestructiveMigration("CREATE TABLE a (id INTEGER); INSERT INTO a (id) VALUES (1);")).toBe(false);
    expect(isDestructiveMigration("ALTER TABLE a ADD COLUMN body TEXT;")).toBe(false);
  });

  it("epic merges are parsed from merge subjects and release conditions", async () => {
    expect(parseEpicFromMergeSubject("Merge pull request #937 from sean5940/epic/svg-css-8-280ms")).toBe("svg-css-8-280ms");
    expect(parseEpicFromMergeSubject("Merge branch 'epic/omikuji-draw-i6' into main")).toBe("omikuji-draw-i6");
    expect(parseEpicFromMergeSubject("Merge pull request #12 from sean5940/feat/epic/x")).toBeNull();
    expect(parseEpicFromMergeSubject("Merge pull request #13 from sean5940/fix/epic-root")).toBeNull();
    expect(parseReleaseCondition('{"not_before":"2026-02-30"}')).toBeNull();
    expect(parseReleaseCondition('{"not_before":"2026-12-10"}')).toBe("2026-12-10");
    expect(parseReleaseCondition("[]")).toBeNull();

    const log = [
      ["a".repeat(40), "2026-11-30T09:00:00+09:00", "Merge pull request #1 from owner/epic/older-epic"],
      ["b".repeat(40), "2026-11-30T10:00:00+09:00", "Merge pull request #2 from owner/fix/hand-fix"],
      ["c".repeat(40), "2026-11-30T11:00:00+09:00", "Merge branch 'epic/dated-epic'"],
    ]
      .map((fields) => fields.join(SEP))
      .join("\n");
    const conditionFor = `${"c".repeat(40)}:.planning/epics/dated-epic/release-condition.json`;
    const { runner, commands } = fakeRunner((args) => {
      if (args[0] === "log") return { code: 0, stdout: `${log}\n` };
      if (args[0] === "show" && args[1] === conditionFor) return { code: 0, stdout: '{"not_before": "2026-12-10", "why": "시행일"}' };
      return { code: 128, stdout: "" };
    });
    const merges = await createGitLog({ runner, cwd: "/repo" }).listEpicMerges("before-sha", "c".repeat(40));
    expect(merges).toEqual([
      { epic: "older-epic", mergeCommit: "a".repeat(40), mergeCommitAt: "2026-11-30T00:00:00.000Z", notBefore: null },
      { epic: "dated-epic", mergeCommit: "c".repeat(40), mergeCommitAt: "2026-11-30T02:00:00.000Z", notBefore: "2026-12-10" },
    ]);
    const logCommand = commands.find((command) => command[1] === "log") ?? [];
    expect(logCommand[0]).toBe("git");
    expect(logCommand).toContain("--first-parent");
    expect(logCommand).toContain("--merges");
    expect(logCommand).toContain(`before-sha..${"c".repeat(40)}`);
    expect(commands.some((command) => command.includes(`${"a".repeat(40)}:.planning/epics/older-epic/release-condition.json`))).toBe(true);
    // 에픽이 아닌 병합의 날짜 조건 파일은 읽지 않는다.
    expect(commands.some((command) => command.some((arg) => arg.startsWith("b".repeat(40))))).toBe(false);

    // from 이 없으면 to 하나만 본다.
    const single = fakeRunner((args) =>
      args[0] === "log"
        ? { code: 0, stdout: ["d".repeat(40), "2026-11-30T12:00:00Z", "Merge pull request #4 from owner/epic/solo"].join(SEP) }
        : { code: 128, stdout: "" },
    );
    const solo = await createGitLog({ runner: single.runner, cwd: "/repo" }).listEpicMerges(null, "d".repeat(40));
    expect(solo).toEqual([{ epic: "solo", mergeCommit: "d".repeat(40), mergeCommitAt: "2026-11-30T12:00:00.000Z", notBefore: null }]);
    expect(single.commands[0]).toContain("-1");
  });

  it("watch does not breach on a single transient error", async () => {
    expect(WATCH_REQUEST_TIMEOUT_MS).toBe(10_000);
    let t = Date.UTC(2026, 10, 19);
    const clock = { now: () => new Date(t) };
    const sleep = async (ms: number): Promise<void> => {
      t += ms;
    };
    const rounds = new Map<string, number>();
    const answer = (url: string, rule: (path: string, round: number) => number | "hang"): Promise<number | null> => {
      const path = url.slice("https://crossfate.app".length);
      const round = rounds.get(path) ?? 0;
      rounds.set(path, round + 1);
      const value = rule(path, round);
      // 응답이 오지 않는 요청은 영영 풀리지 않는 약속이다.
      return value === "hang" ? new Promise<number | null>(() => undefined) : Promise.resolve(value);
    };
    // 시간 제한은 주입한 타이머로 일으킨다. 실제 10초를 기다리지 않는다.
    const timerCalls: number[] = [];
    const timer = (ms: number): Promise<void> => {
      timerCalls.push(ms);
      return new Promise((resolve) => setImmediate(resolve));
    };

    // 요청 하나가 늦어 시간 제한에 걸리면 응답 없음 한 건이다. 상한을 넘지 않는다.
    rounds.clear();
    const oneSlow: WatchProbe = { get: (url) => answer(url, (path, round) => (path === "/" && round === 0 ? "hang" : 200)) };
    const slow = await watchProduction({ probe: oneSlow, clock, sleep, origin: "https://crossfate.app", timer });
    expect(slow.breached).toBe(false);
    expect(slow.serverErrors).toBe(1);
    expect(timerCalls.every((ms) => ms === WATCH_REQUEST_TIMEOUT_MS)).toBe(true);

    // 늦은 요청이 둘이면 응답 없음 두 건이라 상한을 넘는다.
    rounds.clear();
    const twoSlow: WatchProbe = {
      get: (url) => answer(url, (path, round) => (round === 0 && (path === "/" || path === WATCH_PATHS[1]) ? "hang" : 200)),
    };
    const breached = await watchProduction({ probe: twoSlow, clock, sleep, origin: "https://crossfate.app", timer });
    expect(breached.breached).toBe(true);
    expect(breached.serverErrors).toBe(2);
    expect(breached.requests).toBe(WATCH_PATHS.length * 2);

    // 5xx 한 건도 상한을 넘지 않는다.
    rounds.clear();
    const once: WatchProbe = { get: (url) => answer(url, (path, round) => (path === "/" && round === 0 ? 503 : 200)) };
    const transient = await watchProduction({ probe: once, clock, sleep, origin: "https://crossfate.app", timer });
    expect(transient.breached).toBe(false);
    expect(transient.serverErrors).toBe(1);
  });
});
