import { describe, expect, it } from "vitest";

import { createCloudflareReleaseTarget, parseBookmark, parsePendingMigrations } from "../cloudflare-target.ts";
import type { CommandRunner } from "../cloudflare-target.ts";
import type { ReleaseConfig } from "../types.ts";

const LIST_WITH_PENDING = [
  " ⛅️ wrangler 4.139.0",
  "Resource location: remote",
  "Migrations to be applied:",
  "┌───────────────────────┐",
  "│ name                  │",
  "├───────────────────────┤",
  "│ 0012_add_column.sql   │",
  "├───────────────────────┤",
  "│ 0011_add_index.sql    │",
  "└───────────────────────┘",
].join("\n");

const LIST_EMPTY = " ⛅️ wrangler 4.139.0\nResource location: remote\n✅ No migrations to apply!\n";

const BOOKMARK_JSON = ' ⛅️ wrangler 4.139.0\n{\n  "bookmark": "00000085-0000024c-00004c6d-8e61117bf38d7adb71b934ebbf891683"\n}\n';

const CONFIG: ReleaseConfig = {
  productionOrigin: "https://crossfate.app",
  previewOrigin: "https://crossfate-preview.example.workers.dev",
  previewEnv: "preview",
  d1: { production: "crossfate-db", preview: "crossfate-preview-db" },
};

interface Call {
  command: string;
  args: readonly string[];
  env: Readonly<Record<string, string | undefined>>;
}

function fakeRunner(outputs: Array<{ code?: number; stdout?: string; stderr?: string }>): { runner: CommandRunner; calls: Call[] } {
  const calls: Call[] = [];
  let index = 0;
  const runner: CommandRunner = {
    run(command, args, options) {
      calls.push({ command, args, env: options.env });
      const output = outputs[Math.min(index, outputs.length - 1)] ?? {};
      index += 1;
      return Promise.resolve({ code: output.code ?? 0, stdout: output.stdout ?? "", stderr: output.stderr ?? "" });
    },
  };
  return { runner, calls };
}

function makeTarget(outputs: Array<{ code?: number; stdout?: string; stderr?: string }>) {
  const { runner, calls } = fakeRunner(outputs);
  const target = createCloudflareReleaseTarget({ runner, config: CONFIG, env: { CLOUDFLARE_API_TOKEN: "t" }, cwd: "/web" });
  return { target, calls };
}

describe("cloudflare target", () => {
  it("cloudflare target parses pending migrations and bookmark", () => {
    expect(parsePendingMigrations(LIST_WITH_PENDING)).toEqual(["0011_add_index.sql", "0012_add_column.sql"]);
    expect(parsePendingMigrations(LIST_EMPTY)).toEqual([]);
    expect(parseBookmark(BOOKMARK_JSON)).toBe("00000085-0000024c-00004c6d-8e61117bf38d7adb71b934ebbf891683");
    expect(parseBookmark("The current bookmark is '00000001-00000002-00000003-abcd'")).toBe("00000001-00000002-00000003-abcd");
    expect(() => parseBookmark("")).toThrow();
    expect(() => parseBookmark("{}")).toThrow();
  });

  it("cloudflare target promotes without building and has no rewind method", async () => {
    const status = JSON.stringify({ versions: [{ version_id: "v-old", percentage: 0 }, { version_id: "v-new", percentage: 100 }] });
    const versions = JSON.stringify([{ id: "v-new", annotations: { "workers/tag": "merge-sha" } }]);
    const { target, calls } = makeTarget([{ stdout: "Current Version ID: 11111111-2222-3333-4444-555555555555" }, { stdout: status }, { stdout: versions }]);

    const promoted = await target.promote("merge-sha");

    expect(promoted).toEqual({ versionId: "v-new", commit: "merge-sha" });
    expect(calls[0]?.args).toEqual(["pnpm", "exec", "opennextjs-cloudflare", "deploy", "--tag", "merge-sha"]);
    expect(calls.some((call) => call.args.includes("build"))).toBe(false);
    expect(Object.keys(target).sort()).toEqual(
      ["activate", "activeDeployment", "applyMigrations", "deployPreview", "listPendingMigrations", "promote", "recordRewindPoint", "whoami"].sort(),
    );
  });

  it("cloudflare target runs migrations on the remote database without prompts", async () => {
    const { target, calls } = makeTarget([{ stdout: LIST_WITH_PENDING }, { code: 0 }, { code: 1, stderr: "boom\nerror in 0012" }]);

    expect(await target.listPendingMigrations("production")).toEqual(["0011_add_index.sql", "0012_add_column.sql"]);
    expect(calls[0]?.args).toEqual(["pnpm", "exec", "wrangler", "d1", "migrations", "list", "crossfate-db", "--remote"]);

    expect(await target.applyMigrations("preview")).toEqual({ ok: true, error: null });
    expect(calls[1]?.args).toEqual(["pnpm", "exec", "wrangler", "d1", "migrations", "apply", "crossfate-preview-db", "--env", "preview", "--remote"]);
    expect(calls[1]?.env.CI).toBe("true");

    expect(await target.applyMigrations("production")).toEqual({ ok: false, error: "error in 0012" });
    expect(calls[2]?.args).toEqual(["pnpm", "exec", "wrangler", "d1", "migrations", "apply", "crossfate-db", "--remote"]);
    expect(calls.every((call) => call.command === "corepack")).toBe(true);
  });

  it("cloudflare target retries the rollback and keeps the error tail when all attempts fail", async () => {
    const box = [" ⛅️ wrangler 4.139.0", "✘ [ERROR] A request to the Cloudflare API failed.", "│ fetch failed", "╰─────────", "│"].join("\n");
    const { target, calls } = makeTarget([{ code: 1, stderr: box }, { code: 1, stderr: box }, { code: 1, stderr: box }]);

    const failure = await target.activate("v-prev").then(
      () => null,
      (error: unknown) => (error instanceof Error ? error.message : String(error)),
    );

    expect(calls).toHaveLength(3);
    expect(calls[0]?.args).toEqual(["pnpm", "exec", "wrangler", "versions", "deploy", "v-prev@100%", "--yes"]);
    expect(calls[0]?.env.CI).toBe("true");
    expect(failure).toContain("코드 되돌림 실패");
    expect(failure).toContain("fetch failed");
    expect(failure).toContain("3회");
  });

  it("cloudflare target stops retrying the rollback once it succeeds", async () => {
    const { target, calls } = makeTarget([{ code: 1, stderr: "fetch failed" }, { code: 0 }]);

    await expect(target.activate("v-prev")).resolves.toBeUndefined();
    expect(calls).toHaveLength(2);
  });

  it("cloudflare target reads the rewind point from the production database", async () => {
    const { target, calls } = makeTarget([{ stdout: BOOKMARK_JSON }, { code: 1, stderr: "denied" }]);

    expect(await target.recordRewindPoint()).toMatch(/^00000085-/);
    expect(calls[0]?.args).toEqual(["pnpm", "exec", "wrangler", "d1", "time-travel", "info", "crossfate-db", "--json"]);
    await expect(target.recordRewindPoint()).rejects.toThrow();
  });
});
