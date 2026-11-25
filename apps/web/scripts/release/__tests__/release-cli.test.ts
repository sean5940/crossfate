import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterEach, describe, expect, it } from "vitest";

import { createReleaseTestWorld, type ReleaseTestWorld } from "../../../test-support/release.ts";
import { main } from "../cli.ts";

/** 하네스가 부르는 명령 줄 그대로 두 단계를 돈다. 바깥 세계는 `stageDeps` 로 메모리 대역을 넣는다. */

const COMMIT = "c0ffee00c0ffee00c0ffee00c0ffee00c0ffee00";
const SECRET = "cf-secret-token-cli-0001";
const dirs: string[] = [];

function recordPath(name: string): string {
  const dir = mkdtempSync(join(tmpdir(), "release-cli-"));
  dirs.push(dir);
  return join(dir, name);
}

afterEach(() => {
  for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true, force: true });
});

function readRecord(path: string): Record<string, unknown> {
  return JSON.parse(readFileSync(path, "utf8")) as Record<string, unknown>;
}

async function cli(world: ReleaseTestWorld, argv: string[]): Promise<number> {
  return main(argv, { env: world.deps.env, log: () => {}, stageDeps: () => world.deps });
}

function promoteArgs(record: string, version: string, migrations: string, extra: string[] = []): string[] {
  return [
    "promote",
    "--",
    "--commit",
    COMMIT,
    "--version",
    version,
    "--expect-active",
    "v-before",
    "--expect-migrations",
    migrations,
    "--approvals",
    "1",
    "--merge-commit-at",
    "2026-11-26T08:00:00+09:00",
    "--record",
    record,
    ...extra,
  ];
}

describe("배포 실행기 package.json 스크립트", () => {
  it("하네스가 찾는 다섯 스크립트가 cli.ts 의 같은 이름 하위 명령을 부른다", () => {
    const pkg = JSON.parse(readFileSync(new URL("../../../package.json", import.meta.url), "utf8")) as { scripts: Record<string, string> };

    // 관문이 켜진 길은 release:dev·release:promote·release:doctor 셋이 한 package.json 에 모두 있어야 열린다.
    for (const [script, sub] of [
      ["release:run", "run"],
      ["release:doctor", "doctor"],
      ["release:migrate", "migrate"],
      ["release:dev", "dev"],
      ["release:promote", "promote"],
    ] as const) {
      expect(pkg.scripts[script]).toBe(`node --experimental-strip-types scripts/release/cli.ts ${sub}`);
    }
  });
});

describe("배포 실행기 명령 줄 두 단계", () => {
  it("dev 와 promote 가 하네스 인자 그대로 돌고 계약 기록 파일을 쓴다", async () => {
    const world = createReleaseTestWorld();
    const devFile = recordPath("dev.json");

    expect(await cli(world, ["dev", "--", "--commit", COMMIT, "--record", devFile])).toBe(0);
    const dev = readRecord(devFile);
    expect(dev).toMatchObject({ contract: "release-stages/v1", stage: "dev", commit: COMMIT, pendingMigrations: [] });
    const version = (dev.candidate as { versionId: string }).versionId;

    const promoteFile = recordPath("promote.json");
    expect(await cli(world, promoteArgs(promoteFile, version, ""))).toBe(0);
    expect(readRecord(promoteFile)).toMatchObject({ stage: "promote", commit: COMMIT, changed: "code", versionId: version });
  });

  it("promote 인자가 모자라면 아무것도 바꾸지 않고 종료 코드 1, changed none 기록을 쓴다", async () => {
    const world = createReleaseTestWorld();
    const file = recordPath("promote.json");

    const code = await cli(world, ["promote", "--commit", COMMIT, "--record", file, "--expect-migrations", ""]);

    expect(code).toBe(1);
    expect(readRecord(file)).toMatchObject({ contract: "release-stages/v1", stage: "promote", commit: COMMIT, changed: "none" });
    expect(world.target.calls()).toEqual([]);
  });

  it("모르는 인자로 읽지 못해도 커밋을 알면 changed none 기록을 쓴다", async () => {
    const world = createReleaseTestWorld();
    const file = recordPath("promote.json");

    const code = await cli(world, promoteArgs(file, "cand-1", "", ["--resume", "yes"]));

    expect(code).toBe(1);
    expect(readRecord(file)).toMatchObject({ stage: "promote", commit: COMMIT, changed: "none" });
    expect(world.target.calls()).toEqual([]);
  });

  it("기록 파일에 비밀 값이 남지 않는다", async () => {
    const world = createReleaseTestWorld({
      env: { CLOUDFLARE_API_TOKEN: SECRET, CLOUDFLARE_ACCOUNT_ID: "acct" },
      failUpload: true,
      errorDetail: SECRET,
    });
    const file = recordPath("dev.json");

    expect(await cli(world, ["dev", "--commit", COMMIT, "--record", file])).toBe(1);
    expect(readFileSync(file, "utf8")).not.toContain(SECRET);
  });
});
