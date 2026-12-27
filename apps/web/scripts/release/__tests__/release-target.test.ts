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
  productionWorker: "crossfate",
  d1: { production: "crossfate-db", preview: "crossfate-preview-db" },
};

type HttpReply = { ok: boolean; status: number; body: unknown };

function fakeHttp(reply: HttpReply) {
  const requests: Array<{ url: string; headers: Record<string, string> }> = [];
  const http = (url: string, init: { headers: Record<string, string> }) => {
    requests.push({ url, headers: init.headers });
    return Promise.resolve({ ok: reply.ok, status: reply.status, json: () => Promise.resolve(reply.body) });
  };
  return { http, requests };
}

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
    const versions = JSON.stringify({ id: "v-new", annotations: { "workers/tag": "merge-sha" } });
    const { target, calls } = makeTarget([{ stdout: "Current Version ID: 11111111-2222-3333-4444-555555555555" }, { stdout: status }, { stdout: versions }]);

    const promoted = await target.promote("merge-sha");

    expect(promoted).toEqual({ versionId: "v-new", commit: "merge-sha" });
    expect(calls[0]?.args).toEqual(["pnpm", "exec", "opennextjs-cloudflare", "deploy", "--tag", "merge-sha"]);
    expect(calls.some((call) => call.args.includes("build"))).toBe(false);
    expect(Object.keys(target).sort()).toEqual(
      [
        "activate",
        "activeDeployment",
        "applyMigrations",
        "deployPreview",
        "listPendingMigrations",
        "previewUrlsEnabled",
        "promote",
        "recordRewindPoint",
        "uploadCandidate",
        "whoami",
      ].sort(),
    );
  });

  it("운영 활성 판의 꼬리표는 최근 목록이 아니라 그 버전 하나를 직접 읽는다", async () => {
    const status = JSON.stringify({ versions: [{ version_id: "v-live", percentage: 100 }] });
    const view = JSON.stringify({ id: "v-live", annotations: { "workers/tag": "live-sha" }, metadata: {} });
    const { target, calls } = makeTarget([{ stdout: status }, { stdout: view }]);

    expect(await target.activeDeployment()).toEqual({ versionId: "v-live", commit: "live-sha" });
    expect(calls[1]?.args).toEqual(["pnpm", "exec", "wrangler", "versions", "view", "v-live", "--json"]);
    expect(calls.some((call) => call.args.includes("list"))).toBe(false);
  });

  it("운영 활성 판을 읽지 못하거나 다른 버전이 오거나 꼬리표가 없으면 커밋은 null 이다", async () => {
    const status = JSON.stringify({ versions: [{ version_id: "v-live", percentage: 100 }] });
    for (const view of [
      { code: 1, stderr: "not found" },
      { stdout: JSON.stringify({ id: "v-other", annotations: { "workers/tag": "x" } }) },
      { stdout: JSON.stringify({ id: "v-live", annotations: {} }) },
    ]) {
      const { target } = makeTarget([{ stdout: status }, view]);
      expect(await target.activeDeployment()).toEqual({ versionId: "v-live", commit: null });
    }
  });

  it("트래픽 없는 운영 버전은 빌드 없이 opennext upload 로 커밋 꼬리표를 달아 올린다", async () => {
    const { target, calls } = makeTarget([
      { stdout: "Uploaded crossfate (3.1 sec)\nWorker Version ID: 11111111-2222-3333-4444-555555555555\n" },
    ]);

    expect(await target.uploadCandidate("merge-sha")).toEqual({ versionId: "11111111-2222-3333-4444-555555555555" });
    expect(calls[0]?.args).toEqual(["pnpm", "exec", "opennextjs-cloudflare", "upload", "--tag", "merge-sha"]);
    expect(calls.some((call) => call.args.includes("deploy") || call.args.includes("build") || call.args.includes("--env"))).toBe(false);
  });

  it("트래픽 없는 운영 버전 id 를 못 읽거나 미리보기 주소가 찍히거나 명령이 실패하면 throw 한다", async () => {
    await expect(makeTarget([{ stdout: "Uploaded crossfate" }]).target.uploadCandidate("c")).rejects.toThrow("버전 id");
    const withPreview = "Worker Version ID: 11111111-2222-3333-4444-555555555555\nVersion Preview URL: https://11111111-crossfate.x.workers.dev\n";
    await expect(makeTarget([{ stdout: withPreview }]).target.uploadCandidate("c")).rejects.toThrow("미리보기 주소");
    await expect(makeTarget([{ code: 1, stderr: "denied" }]).target.uploadCandidate("c")).rejects.toThrow("denied");
  });

  it("버전 미리보기 설정은 운영 Worker 를 토큰으로 읽고 previews_enabled 를 돌려준다", async () => {
    for (const previews of [true, false]) {
      const { http, requests } = fakeHttp({
        ok: true,
        status: 200,
        body: { success: true, result: { subdomain: { enabled: true, previews_enabled: previews } } },
      });
      const target = createCloudflareReleaseTarget({
        runner: fakeRunner([]).runner,
        config: CONFIG,
        env: { CLOUDFLARE_API_TOKEN: "tok", CLOUDFLARE_ACCOUNT_ID: "acct" },
        cwd: "/web",
        http,
      });

      expect(await target.previewUrlsEnabled()).toBe(previews);
      expect(requests[0]?.url).toBe("https://api.cloudflare.com/client/v4/accounts/acct/workers/workers/crossfate");
      expect(requests[0]?.headers.Authorization).toBe("Bearer tok");
    }
  });

  it("버전 미리보기 설정을 읽지 못하면 throw 하고 토큰을 오류에 싣지 않는다", async () => {
    const bad = [
      { env: { CLOUDFLARE_ACCOUNT_ID: "acct" }, reply: { ok: true, status: 200, body: {} } },
      { env: { CLOUDFLARE_API_TOKEN: "tok-secret", CLOUDFLARE_ACCOUNT_ID: "acct" }, reply: { ok: false, status: 403, body: { success: false } } },
      { env: { CLOUDFLARE_API_TOKEN: "tok-secret", CLOUDFLARE_ACCOUNT_ID: "acct" }, reply: { ok: true, status: 200, body: { success: true, result: {} } } },
      // previews_enabled 칸이 없거나 참거짓이 아니면 꺼짐으로 읽지 않고 멈춘다.
      {
        env: { CLOUDFLARE_API_TOKEN: "tok-secret", CLOUDFLARE_ACCOUNT_ID: "acct" },
        reply: { ok: true, status: 200, body: { success: true, result: { subdomain: { enabled: true } } } },
      },
      {
        env: { CLOUDFLARE_API_TOKEN: "tok-secret", CLOUDFLARE_ACCOUNT_ID: "acct" },
        reply: { ok: true, status: 200, body: { success: true, result: { subdomain: { enabled: true, previews_enabled: "false" } } } },
      },
    ];
    for (const item of bad) {
      const target = createCloudflareReleaseTarget({
        runner: fakeRunner([]).runner,
        config: CONFIG,
        env: item.env,
        cwd: "/web",
        http: fakeHttp(item.reply).http,
      });
      const message = await target.previewUrlsEnabled().then(
        () => "읽었다",
        (error: unknown) => (error instanceof Error ? error.message : String(error)),
      );
      expect(message).toContain("버전 미리보기");
      expect(message).not.toContain("tok-secret");
    }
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

  it("비밀값이 바뀌어 거절되면 되돌릴 때만 wrangler rollback 으로 한 번 더 한다", async () => {
    const refused = { code: 1, stderr: "Secret changed since this version was deployed [code: 10220]" };
    const rolled = makeTarget([refused, { code: 0 }]);
    await rolled.target.activate("v-prev", { rollback: true });
    expect(rolled.calls.map((call) => call.args.slice(3))).toEqual([
      ["versions", "deploy", "v-prev@100%", "--yes"],
      ["rollback", "v-prev", "--message", "release: 감시 실패로 되돌림 (비밀값이 바뀐 뒤)", "--yes"],
    ]);

    const candidate = makeTarget([refused]);
    await expect(candidate.target.activate("v-next")).rejects.toThrow("10220");
    expect(candidate.calls.some((call) => call.args.includes("rollback"))).toBe(false);
  });

  it("다른 까닭으로 거절되면 되돌릴 때도 wrangler rollback 을 부르지 않는다", async () => {
    const { target, calls } = makeTarget([{ code: 1, stderr: "fetch failed" }]);
    await expect(target.activate("v-prev", { rollback: true })).rejects.toThrow("fetch failed");
    expect(calls).toHaveLength(3);
    expect(calls.some((call) => call.args.includes("rollback"))).toBe(false);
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
