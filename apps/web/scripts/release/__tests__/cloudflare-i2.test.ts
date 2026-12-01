import { describe, expect, it } from "vitest";

import { createCloudflareReleaseTarget, permissionsFromPolicies } from "../cloudflare-target.ts";
import type { CommandRunner } from "../cloudflare-target.ts";
import type { ReleaseConfig } from "../types.ts";

/**
 * Cloudflare 어댑터의 권한 확인과 배포 목록 (ADR-0058 2.6·2.7).
 * 바깥 세계는 고정 응답을 돌려주는 `fetch`·`CommandRunner` 대역이다. 원격에 닿지 않는다.
 */

const TOKEN = "cf-token-i2-SECRET-0123456789";
const ACCOUNT = "acct-i2";
const CONFIG: ReleaseConfig = {
  productionOrigin: "https://crossfate.app",
  previewOrigin: "https://crossfate-preview.example.workers.dev",
  previewEnv: "preview",
  productionWorker: "crossfate",
  d1: { production: "prod-db-i2-only", preview: "preview-db-i2" },
};
const ENV = { CLOUDFLARE_API_TOKEN: TOKEN, CLOUDFLARE_ACCOUNT_ID: ACCOUNT };
const API = "https://api.cloudflare.com/client/v4";

const ACCOUNT_RESOURCE = { [`com.cloudflare.api.account.${ACCOUNT}`]: "*" };
const WORKERS = { id: "g-workers", name: "Workers Scripts Write" };
const D1 = { id: "g-d1", name: "D1 Write" };

const POLICY_BOTH = [{ id: "p1", effect: "allow", resources: ACCOUNT_RESOURCE, permission_groups: [WORKERS, D1] }];
const POLICY_WORKERS_ONLY = [{ id: "p2", effect: "allow", resources: ACCOUNT_RESOURCE, permission_groups: [WORKERS] }];
const POLICY_OTHER_ACCOUNT = [
  { id: "p3", effect: "allow", resources: { "com.cloudflare.api.account.acct-other": "*" }, permission_groups: [WORKERS, D1] },
];
const POLICY_MALFORMED = "policies";

interface Request {
  url: string;
  method: string;
  headers: Record<string, string>;
  body: string | null;
}

type Reply = { status: number; body?: unknown } | "throw";

/** 주소·메서드로 응답을 고르는 `fetch` 대역이다. 받은 요청을 모두 적는다. */
function fakeFetch(route: (url: string, method: string) => Reply) {
  const requests: Request[] = [];
  const impl = (input: unknown, init?: { method?: string; headers?: Record<string, string>; body?: unknown }) => {
    const url = String(input);
    const method = init?.method ?? "GET";
    requests.push({ url, method, headers: { ...(init?.headers ?? {}) }, body: typeof init?.body === "string" ? init.body : null });
    const reply = route(url, method);
    if (reply === "throw") return Promise.reject(new Error(`network down ${TOKEN}`));
    return Promise.resolve(new Response(JSON.stringify(reply.body ?? null), { status: reply.status }));
  };
  return { fetch: impl as unknown as typeof fetch, requests };
}

interface Call {
  args: readonly string[];
  env: Readonly<Record<string, string | undefined>>;
}

function fakeRunner(reply: (args: readonly string[]) => { code?: number; stdout?: string; stderr?: string }) {
  const calls: Call[] = [];
  const runner: CommandRunner = {
    run(_command, args, options) {
      calls.push({ args, env: options.env });
      const out = reply(args);
      return Promise.resolve({ code: out.code ?? 0, stdout: out.stdout ?? "", stderr: out.stderr ?? "" });
    },
  };
  return { runner, calls };
}

const ok = (result: unknown): Reply => ({ status: 200, body: { success: true, errors: [], result } });
const denied: Reply = { status: 403, body: { success: false, errors: [{ code: 9109, message: "Unauthorized to access requested resource" }] } };

function expectSafe(requests: Request[], calls: Call[], result: unknown): void {
  for (const request of requests) {
    expect(request.url).not.toContain(CONFIG.d1.production);
    expect(request.url).not.toContain(TOKEN);
    expect(request.body ?? "").not.toContain(TOKEN);
    expect(request.headers.Authorization).toBe(`Bearer ${TOKEN}`);
  }
  for (const call of calls) {
    for (const arg of call.args) {
      expect(arg).not.toContain(CONFIG.d1.production);
      expect(arg).not.toContain(TOKEN);
    }
  }
  expect(JSON.stringify(result)).not.toContain(TOKEN);
}

describe("permissionsFromPolicies", () => {
  it("네 정책에서 차례로 둘 다·한쪽만·다른 계정·틀린 형식을 읽는다", () => {
    expect(permissionsFromPolicies(POLICY_BOTH, ACCOUNT)).toEqual({ workersWrite: true, d1Write: true });
    expect(permissionsFromPolicies(POLICY_WORKERS_ONLY, ACCOUNT)).toEqual({ workersWrite: true, d1Write: false });
    expect(permissionsFromPolicies(POLICY_OTHER_ACCOUNT, ACCOUNT)).toEqual({ workersWrite: false, d1Write: false });
    expect(permissionsFromPolicies(POLICY_MALFORMED, ACCOUNT)).toEqual({ workersWrite: false, d1Write: false });
  });

  it("거부 정책이 같은 권한을 막으면 거짓이고 정책 항목이 틀린 꼴이면 건너뛴다", () => {
    const deny = [...POLICY_BOTH, { id: "p4", effect: "deny", resources: ACCOUNT_RESOURCE, permission_groups: [D1] }];
    expect(permissionsFromPolicies(deny, ACCOUNT)).toEqual({ workersWrite: true, d1Write: false });
    expect(permissionsFromPolicies([null, 3, { effect: "allow" }, ...POLICY_WORKERS_ONLY], ACCOUNT)).toEqual({ workersWrite: true, d1Write: false });
    expect(permissionsFromPolicies(POLICY_BOTH, "")).toEqual({ workersWrite: false, d1Write: false });
  });
});

describe("checkPermissions", () => {
  it("토큰 정책을 읽으면 token_policy 로 판정하고 행동 확인을 하지 않는다", async () => {
    const { fetch, requests } = fakeFetch((url) => {
      if (url === `${API}/user/tokens/verify`) return ok({ id: "tok-1", status: "active" });
      if (url === `${API}/user/tokens/tok-1`) return ok({ id: "tok-1", policies: POLICY_BOTH });
      return { status: 404 };
    });
    const { runner, calls } = fakeRunner(() => ({ code: 0 }));
    const target = createCloudflareReleaseTarget({ runner, fetch, config: CONFIG, env: ENV, cwd: "/web" });

    const result = await target.checkPermissions();

    expect(result).toEqual({ workersWrite: true, d1Write: true, method: "token_policy" });
    expect(calls).toHaveLength(0);
    expect(requests.every((request) => request.method === "GET")).toBe(true);
    expectSafe(requests, calls, result);
  });

  it("계정 소유 토큰이면 계정 경로의 두 호출로 정책을 읽는다", async () => {
    const { fetch, requests } = fakeFetch((url) => {
      if (url === `${API}/user/tokens/verify`) return { status: 401, body: { success: false } };
      if (url === `${API}/accounts/${ACCOUNT}/tokens/verify`) return ok({ id: "tok-acct", status: "active" });
      if (url === `${API}/accounts/${ACCOUNT}/tokens/tok-acct`) return ok({ id: "tok-acct", policies: POLICY_WORKERS_ONLY });
      return { status: 404 };
    });
    const { runner, calls } = fakeRunner(() => ({ code: 0 }));
    const target = createCloudflareReleaseTarget({ runner, fetch, config: CONFIG, env: ENV, cwd: "/web" });

    const result = await target.checkPermissions();

    expect(result).toEqual({ workersWrite: true, d1Write: false, method: "token_policy" });
    expectSafe(requests, calls, result);
  });

  it("정책 조회가 403 이면 미리보기 자원에만 행동 확인을 해 probe 로 판정한다", async () => {
    const settings = { logpush: false, tags: ["preview"] };
    const { fetch, requests } = fakeFetch((url, method) => {
      if (url === `${API}/user/tokens/verify`) return ok({ id: "tok-1", status: "active" });
      if (url === `${API}/user/tokens/tok-1`) return denied;
      if (url === `${API}/accounts/${ACCOUNT}/workers/scripts/crossfate-preview/script-settings`) {
        return method === "GET" ? ok(settings) : ok(settings);
      }
      return { status: 404 };
    });
    const { runner, calls } = fakeRunner(() => ({ code: 0, stdout: "Executed 3 commands" }));
    const target = createCloudflareReleaseTarget({ runner, fetch, config: CONFIG, env: ENV, cwd: "/web" });

    const result = await target.checkPermissions();

    expect(result).toEqual({ workersWrite: true, d1Write: true, method: "probe" });
    // D1 은 미리보기 D1 에 `_release_doctor` 한 줄을 쓰고 지운다.
    expect(calls).toHaveLength(1);
    const args = calls[0]!.args;
    expect(args).toEqual(expect.arrayContaining(["d1", "execute", CONFIG.d1.preview, "--env", "preview", "--remote"]));
    expect(args.join(" ")).toContain("_release_doctor");
    expect(args.join(" ")).toMatch(/delete from _release_doctor/i);
    // Workers 는 미리보기 Worker 설정을 읽은 값 그대로 다시 쓴다. 운영 Worker 주소로 가지 않는다.
    const write = requests.find((request) => request.method === "PATCH");
    expect(write?.url).toBe(`${API}/accounts/${ACCOUNT}/workers/scripts/crossfate-preview/script-settings`);
    expect(JSON.parse(write?.body ?? "null")).toEqual(settings);
    for (const request of requests) expect(request.url).not.toMatch(/scripts\/crossfate\//);
    expectSafe(requests, calls, result);
  });

  it("행동 확인이 권한 거부를 받으면 probe 로 거짓을 판정한다", async () => {
    const { fetch, requests } = fakeFetch((url, method) => {
      if (url.endsWith("/tokens/verify")) return ok({ id: "tok-1", status: "active" });
      if (url.endsWith("/tokens/tok-1")) return denied;
      if (url.endsWith("/script-settings") && method === "GET") return ok({ logpush: false });
      if (url.endsWith("/script-settings")) return denied;
      return { status: 404 };
    });
    const { runner, calls } = fakeRunner(() => ({ code: 1, stderr: "✘ [ERROR] Authentication error [code: 10000]" }));
    const target = createCloudflareReleaseTarget({ runner, fetch, config: CONFIG, env: ENV, cwd: "/web" });

    const result = await target.checkPermissions();

    expect(result).toEqual({ workersWrite: false, d1Write: false, method: "probe" });
    expectSafe(requests, calls, result);
  });

  it("모두 실패하면 unknown 에 둘 다 거짓이고 throw 하지 않는다", async () => {
    const { fetch, requests } = fakeFetch((url) => (url.endsWith("/script-settings") ? { status: 500 } : "throw"));
    const { runner, calls } = fakeRunner(() => ({ code: 1, stderr: `fetch failed ${TOKEN}` }));
    const target = createCloudflareReleaseTarget({ runner, fetch, config: CONFIG, env: ENV, cwd: "/web" });

    const result = await target.checkPermissions();

    expect(result).toEqual({ workersWrite: false, d1Write: false, method: "unknown" });
    expectSafe(requests, calls, result);
  });

  it("토큰이나 계정 id 가 없으면 아무것도 부르지 않고 unknown 이다", async () => {
    for (const env of [{ CLOUDFLARE_ACCOUNT_ID: ACCOUNT }, { CLOUDFLARE_API_TOKEN: TOKEN }]) {
      const { fetch, requests } = fakeFetch(() => ok({}));
      const { runner, calls } = fakeRunner(() => ({ code: 0 }));
      const target = createCloudflareReleaseTarget({ runner, fetch, config: CONFIG, env, cwd: "/web" });
      expect(await target.checkPermissions()).toEqual({ workersWrite: false, d1Write: false, method: "unknown" });
      expect(requests).toHaveLength(0);
      expect(calls).toHaveLength(0);
    }
  });

  it("미리보기 D1 이름이 운영 D1 과 같으면 D1 행동 확인을 하지 않는다", async () => {
    const same: ReleaseConfig = { ...CONFIG, d1: { production: "prod-db-i2-only", preview: "prod-db-i2-only" } };
    const { fetch } = fakeFetch((url) => (url.endsWith("/tokens/tok-1") ? denied : url.endsWith("/verify") ? ok({ id: "tok-1" }) : ok({})));
    const { runner, calls } = fakeRunner(() => ({ code: 0 }));
    const target = createCloudflareReleaseTarget({ runner, fetch, config: same, env: ENV, cwd: "/web" });

    const result = await target.checkPermissions();

    expect(calls).toHaveLength(0);
    expect(result.d1Write).toBe(false);
  });
});

const DEPLOYMENTS_JSON = [
  " ⛅️ wrangler 4.139.0",
  JSON.stringify(
    [
      { id: "d-1", created_on: "2026-11-20T01:00:00.000000Z", versions: [{ version_id: "v-1", percentage: 100 }] },
      { id: "d-2", created_on: "2026-11-25T02:00:00.000000Z", versions: [{ version_id: "v-2", percentage: 100 }] },
      {
        id: "d-3",
        created_on: "2026-11-30T03:00:00.000000Z",
        versions: [
          { version_id: "v-3a", percentage: 10 },
          { version_id: "v-3", percentage: 90 },
        ],
      },
    ],
    null,
    2,
  ),
].join("\n");

const TAGS: Record<string, string | null> = { "v-1": "sha-1", "v-2": null, "v-3": "sha-3" };

describe("deploymentHistory", () => {
  it("배포 목록을 최근 것부터 버전 id·꼬리표·만든 시각으로 준다", async () => {
    const { runner, calls } = fakeRunner((args) => {
      if (args.includes("deployments") && args.includes("list")) return { stdout: DEPLOYMENTS_JSON };
      const id = args[args.indexOf("view") + 1] ?? "";
      const tag = TAGS[id];
      return { stdout: JSON.stringify({ id, annotations: tag === null || tag === undefined ? {} : { "workers/tag": tag } }) };
    });
    const { fetch } = fakeFetch(() => ({ status: 404 }));
    const target = createCloudflareReleaseTarget({ runner, fetch, config: CONFIG, env: ENV, cwd: "/web" });

    const history = await target.deploymentHistory();

    expect(history).toEqual([
      { versionId: "v-3", commit: "sha-3", createdAt: "2026-11-30T03:00:00.000000Z" },
      { versionId: "v-2", commit: null, createdAt: "2026-11-25T02:00:00.000000Z" },
      { versionId: "v-1", commit: "sha-1", createdAt: "2026-11-20T01:00:00.000000Z" },
    ]);
    expect(calls[0]!.args).toEqual(expect.arrayContaining(["deployments", "list", "--json"]));
    // 운영 Worker 의 목록이다. 미리보기 env 를 붙이지 않는다.
    expect(calls[0]!.args).not.toContain("--env");
    expectSafe([], calls, history);
  });

  it("출력 순서와 상관없이 만든 시각으로 정렬하고 시각이 없으면 맨 뒤, 같은 시각이면 뒤에 온 것이 먼저다", async () => {
    const shuffled = JSON.stringify([
      { id: "d-b", created_on: "2026-11-25T00:00:00Z", versions: [{ version_id: "v-b", percentage: 100 }] },
      { id: "d-none", versions: [{ version_id: "v-none", percentage: 100 }] },
      { id: "d-c", created_on: "2026-11-30T00:00:00Z", versions: [{ version_id: "v-c1", percentage: 100 }] },
      { id: "d-a", created_on: "2026-11-20T00:00:00Z", versions: [{ version_id: "v-a", percentage: 100 }] },
      { id: "d-c2", created_on: "2026-11-30T00:00:00Z", versions: [{ version_id: "v-c2", percentage: 100 }] },
    ]);
    const { runner } = fakeRunner((args) => (args.includes("list") ? { stdout: shuffled } : { code: 1 }));
    const target = createCloudflareReleaseTarget({ runner, fetch: fakeFetch(() => ({ status: 404 })).fetch, config: CONFIG, env: ENV, cwd: "/web" });

    const history = await target.deploymentHistory();

    expect(history.map((item) => item.versionId)).toEqual(["v-c2", "v-c1", "v-b", "v-a", "v-none"]);
    expect(history.at(-1)).toEqual({ versionId: "v-none", commit: null, createdAt: "" });
  });

  it("{ deployments } 로 감싼 출력도 읽는다", async () => {
    const wrapped = JSON.stringify({ deployments: [{ id: "d-9", created_on: "2026-11-30T03:00:00Z", versions: [{ version_id: "v-9", percentage: 100 }] }] });
    const { runner } = fakeRunner((args) => (args.includes("list") ? { stdout: wrapped } : { stdout: JSON.stringify({ id: "v-9", annotations: { "workers/tag": "sha-9" } }) }));
    const target = createCloudflareReleaseTarget({ runner, fetch: fakeFetch(() => ({ status: 404 })).fetch, config: CONFIG, env: ENV, cwd: "/web" });

    expect(await target.deploymentHistory()).toEqual([{ versionId: "v-9", commit: "sha-9", createdAt: "2026-11-30T03:00:00Z" }]);
  });

  it("읽지 못하는 출력이거나 명령이 실패하면 빈 목록이고 throw 하지 않는다", async () => {
    const outputs = [
      { code: 0, stdout: "No deployments found" },
      { code: 0, stdout: "[{\"broken\": " },
      { code: 0, stdout: JSON.stringify([{ id: "d-1", versions: "x" }]) },
      { code: 1, stderr: "✘ [ERROR] Authentication error" },
    ];
    for (const output of outputs) {
      const { runner } = fakeRunner(() => output);
      const target = createCloudflareReleaseTarget({ runner, fetch: fakeFetch(() => ({ status: 404 })).fetch, config: CONFIG, env: ENV, cwd: "/web" });
      expect(await target.deploymentHistory()).toEqual([]);
    }
    const throwing: CommandRunner = { run: () => Promise.reject(new Error("spawn failed")) };
    const target = createCloudflareReleaseTarget({ runner: throwing, fetch: fakeFetch(() => ({ status: 404 })).fetch, config: CONFIG, env: ENV, cwd: "/web" });
    expect(await target.deploymentHistory()).toEqual([]);
  });
});
