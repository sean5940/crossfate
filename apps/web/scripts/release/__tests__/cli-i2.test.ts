import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { ReleaseDeployedEvent, ReleaseMigrationEvent } from "../measurement.ts";
import type { ReleaseInput, ReleaseResult } from "../run.ts";
import type { PromoteStageInput, PromoteStageResult, StageDeps } from "../stages.ts";
import type { PermissionCheck, ReleaseConfig } from "../types.ts";

/**
 * 명령 줄의 `--epic`·`--env`·`--record` 새 칸·`doctor` 다섯 항목 (ADR-0058 2.1·6절).
 * 실행기 본체(`runRelease`·`runPromoteStage`)는 대역으로 바꿔 명령 줄이 넘기고 쓰는 것만 본다.
 */

const calls = vi.hoisted(() => ({
  run: [] as ReleaseInput[],
  promote: [] as PromoteStageInput[],
  doctor: [] as unknown[],
  result: null as ReleaseResult | null,
}));

vi.mock("../run.ts", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../run.ts")>();
  return {
    ...actual,
    runRelease: (input: ReleaseInput) => {
      calls.run.push(input);
      return Promise.resolve(calls.result!);
    },
    // 사전 점검에 넘어간 의존을 적어 둔다. 판정은 실제 함수가 한다.
    doctorDeps: (deps: Parameters<typeof actual.doctorDeps>[0]) => {
      calls.doctor.push(deps);
      return actual.doctorDeps(deps);
    },
  };
});

vi.mock("../promote-stage.ts", () => ({
  runPromoteStage: (input: PromoteStageInput): Promise<PromoteStageResult> => {
    calls.promote.push(input);
    return Promise.resolve({ exitCode: 0, record: { contract: "release-stages/v1", stage: "promote", commit: input.commit } as never });
  },
}));

const { main, previewDatabaseIdFromWrangler } = await import("../cli.ts");
const { emptyDeployed } = await import("../run.ts");

const COMMIT = "c0ffee00c0ffee00c0ffee00c0ffee00c0ffee00";
const AT = "2026-12-01T09:00:00+09:00";
const SECRET = "cf-secret-token-cli-i2-0001";
const dirs: string[] = [];

function recordPath(name: string): string {
  const dir = mkdtempSync(join(tmpdir(), "release-cli-i2-"));
  dirs.push(dir);
  return join(dir, name);
}

const DEPLOYED_EVENT = {
  name: "release_deployed",
  params: { epic: "epic-a", merge_commit: COMMIT, env: "test", carried: "no" },
} as unknown as ReleaseDeployedEvent;
const CARRIED_EVENT = {
  name: "release_deployed",
  params: { epic: "epic-b", merge_commit: "b0b0", env: "test", carried: "yes" },
} as unknown as ReleaseDeployedEvent;
const MIGRATION_EVENT = { name: "release_migration_applied", params: { epic: "epic-a", env: "test" } } as unknown as ReleaseMigrationEvent;

function fakeResult(): ReleaseResult {
  const deployed = emptyDeployed({ mergeCommit: COMMIT, mergeCommitAt: new Date(AT) }, new Date("2026-12-01T01:00:00Z"));
  deployed.outcome = "live";
  return {
    exitCode: 0,
    deployed,
    migration: null,
    report: ["- 끝난 꼴: 운영 반영 끝"],
    epics: [
      {
        epic: "epic-a",
        merge: { epic: "epic-a", mergeCommit: COMMIT, mergeCommitAt: "2026-12-01T00:00:00.000Z", notBefore: null },
        carried: false,
        deployed: DEPLOYED_EVENT,
        report: ["- 함께 실림: epic-b"],
      },
      {
        epic: "epic-b",
        merge: { epic: "epic-b", mergeCommit: "b0b0", mergeCommitAt: "2026-11-30T00:00:00.000Z", notBefore: null },
        carried: true,
        deployed: CARRIED_EVENT,
        report: ["- 함께 실림: epic-a"],
      },
    ],
    migrationEvent: MIGRATION_EVENT,
    measurement: { sent: false, reason: "test 판이라 보내지 않는다" },
  };
}

interface DoctorWorld {
  whoami: boolean;
  permissions: PermissionCheck;
  previewDatabaseId: string | null;
}

function stubDeps(world: DoctorWorld) {
  return (config: ReleaseConfig, env: Readonly<Record<string, string | undefined>>, log: (line: string) => void): StageDeps =>
    ({
      target: { whoami: () => Promise.resolve(world.whoami), checkPermissions: () => Promise.resolve(world.permissions) },
      configAccountId: null,
      previewDatabaseId: world.previewDatabaseId,
      config,
      env,
      log,
    }) as unknown as StageDeps;
}

const GOOD: DoctorWorld = {
  whoami: true,
  permissions: { workersWrite: true, d1Write: true, method: "token_policy" },
  previewDatabaseId: "3370ccf6-b589-4232-8547-d4b8a6dc1ac7",
};
const GOOD_ENV = { CLOUDFLARE_API_TOKEN: SECRET, CLOUDFLARE_ACCOUNT_ID: "acct-i2" };

async function cli(argv: string[], env: Record<string, string> = GOOD_ENV, world: DoctorWorld = GOOD) {
  const lines: string[] = [];
  const code = await main(argv, { env, log: (line) => lines.push(line), stageDeps: stubDeps(world) });
  return { code, lines };
}

const runArgs = (extra: string[] = []) => ["run", "--", "--merge-commit", COMMIT, "--merge-commit-at", AT, ...extra];
const promoteArgs = (record: string, extra: string[] = []) => [
  "promote",
  "--commit",
  COMMIT,
  "--version",
  "v-new",
  "--expect-active",
  "v-old",
  "--expect-migrations",
  "",
  "--approvals",
  "0",
  "--merge-commit-at",
  AT,
  "--record",
  record,
  ...extra,
];

beforeEach(() => {
  calls.run.length = 0;
  calls.promote.length = 0;
  calls.doctor.length = 0;
  calls.result = fakeResult();
});

afterEach(() => {
  for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true, force: true });
});

describe("--epic·--env", () => {
  it("run 과 promote 가 --epic 과 --env test 를 입력에 넘긴다", async () => {
    expect((await cli(runArgs(["--epic", "k", "--env", "test"]))).code).toBe(0);
    expect(calls.run[0]).toMatchObject({ mergeCommit: COMMIT, epic: "k", env: "test" });

    expect((await cli(promoteArgs(recordPath("promote.json"), ["--epic", "k", "--env", "test"]))).code).toBe(0);
    expect(calls.promote[0]).toMatchObject({ commit: COMMIT, version: "v-new", epic: "k", env: "test" });
  });

  it("--env 를 빼면 production 이고 --epic 을 빼면 에픽을 넘기지 않는다", async () => {
    await cli(runArgs());
    expect(calls.run[0]?.env).toBe("production");
    expect(calls.run[0]?.epic).toBeUndefined();

    await cli(promoteArgs(recordPath("promote.json")));
    expect(calls.promote[0]?.env).toBe("production");
    expect(calls.promote[0]?.epic).toBeUndefined();
  });

  it("--env staging 은 기존 인자 오류와 같은 종료 코드로 끝나고 실행기를 부르지 않는다", async () => {
    const missing = await cli(["run", "--merge-commit-at", AT]);
    const staging = await cli(runArgs(["--env", "staging"]));
    expect(staging.code).toBe(missing.code);
    expect(staging.code).not.toBe(0);
    expect(staging.lines.join("\n")).toContain("--env");

    const promoteMissing = await cli(["promote", "--commit", COMMIT, "--record", recordPath("a.json"), "--expect-migrations", ""]);
    const promoteFile = recordPath("b.json");
    const promoteStaging = await cli(promoteArgs(promoteFile, ["--env", "staging"]));
    expect(promoteStaging.code).toBe(promoteMissing.code);
    expect(JSON.parse(readFileSync(promoteFile, "utf8"))).toMatchObject({ stage: "promote", changed: "none" });

    expect(calls.run).toHaveLength(0);
    expect(calls.promote).toHaveLength(0);
  });
});

describe("--record 새 칸", () => {
  it("앞 칸 셋을 그대로 두고 epics·migrationEvent·measurement 를 더한다", async () => {
    const file = recordPath("run.json");
    const expected = fakeResult();
    expect((await cli(runArgs(["--record", file, "--epic", "epic-a", "--env", "test"]))).code).toBe(0);

    const record = JSON.parse(readFileSync(file, "utf8")) as Record<string, unknown>;
    expect(record.deployed).toEqual(JSON.parse(JSON.stringify(expected.deployed)));
    expect(record.migration).toBeNull();
    expect(record.report).toEqual(expected.report);
    expect(record.productionOrigin).toBe("https://crossfate.app");
    expect(record.epics).toEqual([
      { epic: "epic-a", carried: false, report: ["- 함께 실림: epic-b"], event: DEPLOYED_EVENT },
      { epic: "epic-b", carried: true, report: ["- 함께 실림: epic-a"], event: CARRIED_EVENT },
    ]);
    expect(record.migrationEvent).toEqual(MIGRATION_EVENT);
    expect(record.measurement).toEqual({ sent: false, reason: "test 판이라 보내지 않는다" });
    expect(Object.keys(record).slice(0, 3)).toEqual(["deployed", "migration", "report"]);
  });

  it("기록 파일에 비밀 값이 남지 않는다", async () => {
    const result = fakeResult();
    result.report = [`- 사유: token ${SECRET}`];
    result.epics[0]!.report = [`- 사유: ${SECRET}`];
    calls.result = result;
    const file = recordPath("run.json");
    await cli(runArgs(["--record", file]));
    expect(readFileSync(file, "utf8")).not.toContain(SECRET);
  });
});

describe("doctor 다섯 항목", () => {
  const FIVE = ["wrangler 인증", "계정 id", "Workers 쓰기 권한", "D1 쓰기 권한", "미리보기 설정"];
  const LINE = /^deploy_doctor (ok|missing=(.+)|warning=.+)$/;

  function expectGrammar(lines: string[]): string[] {
    const missing: string[] = [];
    for (const line of lines) {
      const match = LINE.exec(line);
      expect(match, line).not.toBeNull();
      if (match?.[2] !== undefined) {
        expect(FIVE).toContain(match[2]);
        missing.push(match[2]);
      }
    }
    // 빠진 항목은 다섯 항목 순서대로 나온다.
    const order = missing.map((name) => FIVE.indexOf(name));
    expect([...order].sort((a, b) => a - b)).toEqual(order);
    return missing;
  }

  it("모두 갖췄으면 deploy_doctor ok 한 줄과 종료 코드 0 이다", async () => {
    const { code, lines } = await cli(["doctor"]);
    expect(code).toBe(0);
    expect(lines).toEqual(["deploy_doctor ok"]);
  });

  it("사전 점검에 어댑터의 권한 확인과 미리보기 D1 id 를 그대로 넘긴다", async () => {
    const world: DoctorWorld = { ...GOOD, permissions: { workersWrite: true, d1Write: false, method: "probe" }, previewDatabaseId: "preview-id-i2" };
    await cli(["doctor"], GOOD_ENV, world);
    expect(calls.doctor).toHaveLength(1);
    const passed = calls.doctor[0] as { target: { checkPermissions(): Promise<PermissionCheck> }; previewDatabaseId: string | null };
    expect(passed.previewDatabaseId).toBe("preview-id-i2");
    expect(await passed.target.checkPermissions()).toEqual(world.permissions);
  });

  it("빠진 것이 있으면 다섯 항목 이름으로 한 줄씩 내고 종료 코드 2 다", async () => {
    const bad: DoctorWorld = { whoami: false, permissions: { workersWrite: false, d1Write: false, method: "unknown" }, previewDatabaseId: null };
    const { code, lines } = await cli(["doctor"], {}, bad);
    expect(code).toBe(2);
    expect(lines).not.toContain("deploy_doctor ok");
    const missing = expectGrammar(lines);
    expect(missing).toEqual(expect.arrayContaining(["wrangler 인증", "계정 id"]));
    expect(lines.join("\n")).not.toContain(SECRET);
  });
});

describe("미리보기 D1 id", () => {
  it("wrangler.jsonc 의 미리보기 환경 D1 id 를 주석과 주소 글자를 건너뛰고 읽는다", () => {
    const text = [
      "{",
      '  // 운영 주소 https://crossfate.app 는 주석이다',
      '  "name": "crossfate", /* 막힌 주석 */',
      '  "vars": { "SITE": "https://crossfate.app" },',
      '  "d1_databases": [{ "binding": "DB", "database_id": "prod-id" }],',
      '  "env": {',
      '    "preview": { "d1_databases": [{ "binding": "DB", "database_id": "preview-id", }], },',
      "  },",
      "}",
    ].join("\n");
    expect(previewDatabaseIdFromWrangler(text, "preview")).toBe("preview-id");
    expect(previewDatabaseIdFromWrangler(text, "dev")).toBeNull();
    expect(previewDatabaseIdFromWrangler("{ not json", "preview")).toBeNull();
  });

  it("DB 이름을 주면 그 이름의 항목 id 를 고르고 없으면 첫 항목이다", () => {
    const text = JSON.stringify({
      env: {
        preview: {
          d1_databases: [
            { binding: "OTHER", database_name: "other-db", database_id: "other-id" },
            { binding: "DB", database_name: "preview-db", database_id: "preview-id" },
          ],
        },
      },
    });
    expect(previewDatabaseIdFromWrangler(text, "preview", "preview-db")).toBe("preview-id");
    expect(previewDatabaseIdFromWrangler(text, "preview", "missing-db")).toBe("other-id");
  });

  it("저장소 wrangler.jsonc 에서 운영 D1 과 다른 미리보기 id 를 읽는다", () => {
    const text = readFileSync(new URL("../../../wrangler.jsonc", import.meta.url), "utf8");
    const id = previewDatabaseIdFromWrangler(text, "preview");
    expect(id).toMatch(/^[0-9a-f-]{36}$/);
    expect(text).toContain(`"database_id": "${id}"`);
    expect(id).not.toBe("7de34584-b9fb-4eb3-9290-5180a957468d");
  });
});
