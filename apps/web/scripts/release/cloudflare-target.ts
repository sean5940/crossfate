/**
 * wrangler 로 `ReleaseTarget` 을 구현하는 어댑터 (ADR-0043 2.5·2.6·2.9).
 *
 * 원격 명령은 주입받은 `CommandRunner` 로만 부른다. 시험은 고정 출력을 돌려주는 대역을 넣는다.
 * 이 target 은 되감기 메서드를 갖지 않는다. 운영 D1 은 북마크만 읽는다.
 * 운영자가 Node 로 직접 읽는 파일이다. 상대 import 에 `.ts` 확장자를 붙이고 지워도 남는 문법만 쓴다.
 */

import type { DeploymentInfo, ReleaseConfig, ReleaseStage, ReleaseTarget } from "./types.ts";

export interface CommandRunner {
  run(
    command: string,
    args: readonly string[],
    options: { cwd: string; env: Readonly<Record<string, string | undefined>> },
  ): Promise<{ code: number; stdout: string; stderr: string }>;
}

/** 바깥 HTTP 요청 하나. 시험은 대역을 넣는다. 기본은 전역 `fetch` 다. */
export type HttpGet = (
  url: string,
  init: { headers: Record<string, string> },
) => Promise<{ ok: boolean; status: number; json(): Promise<unknown> }>;

const MIGRATION_FILE = /\b\d{4}_[A-Za-z0-9_-]+\.sql\b/g;
const VERSION_ID = /Current Version ID:\s*([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})/i;
/** `wrangler versions upload`(opennext `upload` 이 부른다)가 찍는 줄이다(wrangler 4.139 `versionsUpload`). */
const UPLOADED_VERSION_ID = /Worker Version ID:\s*([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})/i;
/** 운영 Worker 의 버전 미리보기가 켜져 있을 때만 wrangler 가 찍는 줄이다. */
const VERSION_PREVIEW_URL = /Version Preview URL:/i;
const CLOUDFLARE_API = "https://api.cloudflare.com/client/v4";
/** 권한 확인 API 요청 하나의 시간 제한이다. */
const API_TIMEOUT_MS = 10_000;

/**
 * `wrangler d1 migrations list` 출력에서 아직 적용하지 않은 이관 파일 이름을 번호 순으로 뽑는다.
 * 표 테두리·머리글·안내 문장은 무시한다. 「No migrations to apply」 면 빈 목록이다.
 */
export function parsePendingMigrations(stdout: string): string[] {
  const names = new Set<string>();
  for (const match of stdout.matchAll(MIGRATION_FILE)) names.add(match[0]);
  return [...names].sort();
}

/** 앞뒤에 로그 줄이 낀 출력에서 JSON 객체나 배열 하나를 꺼낸다. 없으면 null 이다. */
function extractJson(stdout: string): unknown {
  const starts = [stdout.indexOf("{"), stdout.indexOf("[")].filter((index) => index >= 0);
  if (starts.length === 0) return null;
  const start = Math.min(...starts);
  const end = Math.max(stdout.lastIndexOf("}"), stdout.lastIndexOf("]"));
  if (end <= start) return null;
  try {
    return JSON.parse(stdout.slice(start, end + 1));
  } catch {
    return null;
  }
}

/** `wrangler d1 time-travel info --json` 출력에서 북마크를 읽는다. 북마크가 없으면 throw 한다. */
export function parseBookmark(stdout: string): string {
  const parsed = extractJson(stdout);
  if (parsed !== null && typeof parsed === "object" && !Array.isArray(parsed)) {
    const bookmark = (parsed as { bookmark?: unknown }).bookmark;
    if (typeof bookmark === "string" && bookmark.trim() !== "") return bookmark.trim();
  }
  const text = /current bookmark is '([^']+)'/i.exec(stdout);
  if (text?.[1] !== undefined) return text[1];
  throw new Error("Time Travel 북마크를 읽지 못했다");
}

interface ActiveVersion {
  versionId: string;
  percentage: number;
  /** 배포의 `created_on` 이다. 칸이 없으면 빈 글이다. */
  createdAt: string;
}

/** `wrangler deployments status --json` 에서 트래픽을 가장 많이 받는 버전 id 와 배포 시각을 읽는다. */
function parseActiveVersion(stdout: string): ActiveVersion {
  const parsed = extractJson(stdout);
  if (parsed !== null && typeof parsed === "object" && !Array.isArray(parsed)) {
    const { versions, created_on: createdOn } = parsed as { versions?: unknown; created_on?: unknown };
    const createdAt = typeof createdOn === "string" ? createdOn : "";
    if (Array.isArray(versions)) {
      let best: ActiveVersion | null = null;
      for (const item of versions) {
        if (item === null || typeof item !== "object") continue;
        const record = item as { version_id?: unknown; percentage?: unknown };
        if (typeof record.version_id !== "string") continue;
        const percentage = typeof record.percentage === "number" ? record.percentage : 0;
        if (best === null || percentage > best.percentage) best = { versionId: record.version_id, percentage, createdAt };
      }
      if (best !== null) return best;
    }
  }
  throw new Error("운영 활성 배포를 읽지 못했다");
}

/**
 * 권한 그룹 이름이다(ADR-0058 2.6 가정 이름). Cloudflare 문서로 확인하지 못했다(TASK-0a 확인 (나)).
 * 이름이 다르면 정책 판정이 거짓으로 떨어져 사전 점검이 멈춘다(모자라면 시작하지 않는 쪽).
 */
export const PERMISSION_GROUP_NAMES = { workersWrite: "Workers Scripts Write", d1Write: "D1 Write" } as const;

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

/** 정책의 자원 표가 이 계정 전체(또는 모든 계정)를 가리키는가. 계정 아래 zone 같은 좁은 자원은 세지 않는다. */
function coversAccount(resources: unknown, accountId: string): boolean {
  if (!isRecord(resources)) return false;
  for (const [key, value] of Object.entries(resources)) {
    if (key !== `com.cloudflare.api.account.${accountId}` && key !== "com.cloudflare.api.account.*") continue;
    if (value === "*") return true;
  }
  return false;
}

/**
 * 권한 정책에서 계정의 Workers 쓰기·D1 쓰기 권한을 읽는다(ADR-0058 2.6).
 * 허용 정책이 이 계정 자원에 그 권한 그룹을 붙였으면 참이고 거부 정책이 같은 것을 막으면 거짓이다.
 * 배열이 아니거나 항목 꼴이 틀리면 그 항목을 세지 않는다.
 */
export function permissionsFromPolicies(policies: unknown, accountId: string): { workersWrite: boolean; d1Write: boolean } {
  const result = { workersWrite: false, d1Write: false };
  if (!Array.isArray(policies) || accountId === "") return result;
  const allowed = new Set<string>();
  const denied = new Set<string>();
  for (const policy of policies) {
    if (!isRecord(policy) || !Array.isArray(policy.permission_groups)) continue;
    if (!coversAccount(policy.resources, accountId)) continue;
    const bucket = policy.effect === "allow" ? allowed : policy.effect === "deny" ? denied : null;
    if (bucket === null) continue;
    for (const group of policy.permission_groups) {
      if (isRecord(group) && typeof group.name === "string") bucket.add(group.name);
    }
  }
  const has = (name: string) => allowed.has(name) && !denied.has(name);
  return { workersWrite: has(PERMISSION_GROUP_NAMES.workersWrite), d1Write: has(PERMISSION_GROUP_NAMES.d1Write) };
}

/** `wrangler deployments list --json` 의 한 줄이다. */
interface ListedDeployment {
  versionId: string;
  createdAt: string;
}

/**
 * `wrangler deployments list --json` 출력에서 배포마다 트래픽을 가장 많이 받는 버전과 만든 시각을 읽어
 * 최근 것부터 담는다. 출력은 배열이거나 `{ deployments: [...] }` 다(TASK-0a 확인 (다)). 읽지 못하면 빈 목록이다.
 */
function parseDeploymentList(stdout: string): ListedDeployment[] {
  const parsed = extractJson(stdout);
  const items = Array.isArray(parsed) ? parsed : isRecord(parsed) && Array.isArray(parsed.deployments) ? parsed.deployments : null;
  if (items === null) return [];
  const listed: Array<ListedDeployment & { at: number }> = [];
  for (const item of items) {
    if (!isRecord(item) || !Array.isArray(item.versions)) continue;
    let best: { versionId: string; percentage: number } | null = null;
    for (const version of item.versions) {
      if (!isRecord(version) || typeof version.version_id !== "string") continue;
      const percentage = typeof version.percentage === "number" ? version.percentage : 0;
      if (best === null || percentage > best.percentage) best = { versionId: version.version_id, percentage };
    }
    if (best === null) continue;
    const createdAt = typeof item.created_on === "string" ? item.created_on : "";
    const at = Date.parse(createdAt);
    listed.push({ versionId: best.versionId, createdAt: Number.isNaN(at) ? "" : createdAt, at: Number.isNaN(at) ? 0 : at });
  }
  // wrangler 는 오래된 것부터 낸다. 같은 시각이면 뒤에 온 것을 더 최근으로 본다.
  return listed
    .map((entry, index) => ({ entry, index }))
    .sort((a, b) => b.entry.at - a.entry.at || b.index - a.index)
    .map(({ entry }) => ({ versionId: entry.versionId, createdAt: entry.createdAt }));
}

/** 행동 확인 한 갈래의 결과다. `unknown` 은 판정이 서지 않았다는 뜻이다. */
type ProbeOutcome = "yes" | "no" | "unknown";

/** wrangler 가 권한·인증 거부로 실패했다고 읽히는 출력이다. */
const DENIED_OUTPUT = /\b(?:code:\s*10000|10000|403|unauthori[sz]ed|not authorized|authentication error|forbidden)\b/i;

/** 미리보기 D1 에 표 한 줄을 쓰고 지운다. 운영 D1 에 닿지 않는다(ADR-0058 2.6). */
const D1_PROBE_SQL =
  "create table if not exists _release_doctor (at text); insert into _release_doctor (at) values ('probe'); delete from _release_doctor;";

/**
 * `wrangler versions view <id> --json` 에서 그 버전의 꼬리표를 읽는다. 다른 버전이 오거나 없으면 null 이다.
 * `versions list` 는 최근 10개만 보여 준다(wrangler 4.139). 관문 길은 후보를 자주 올려 활성 판이 그 밖으로 밀리므로 하나를 직접 읽는다.
 */
function parseVersionTag(stdout: string, versionId: string): string | null {
  const parsed = extractJson(stdout);
  if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) return null;
  const record = parsed as { id?: unknown; annotations?: unknown };
  if (record.id !== versionId) return null;
  if (record.annotations === null || typeof record.annotations !== "object") return null;
  const tag = (record.annotations as Record<string, unknown>)["workers/tag"];
  return typeof tag === "string" && tag !== "" ? tag : null;
}

function lastMessage(result: { stdout: string; stderr: string }): string {
  const lines = `${result.stderr}\n${result.stdout}`
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line !== "");
  return lines.length > 0 ? lines[lines.length - 1]! : "원인을 알 수 없다";
}

/** 오류 상자 테두리(│ ╰ ─ 따위)뿐인 줄은 뜻이 없어 뺀다. */
const BORDER_ONLY = /^[\s│┃║╭╮╰╯┌┐└┘─━═]*$/u;

/**
 * 출력 끝에서 뜻이 있는 줄을 최대 `count` 줄 모아 한 줄로 돌려준다.
 * 마지막 한 줄만 남기면 wrangler 오류 상자의 닫는 테두리(`│`)가 남아 원인이 사라진다(2026-11-21 코드 되돌림 실패).
 * 되돌림 실패처럼 원인이 꼭 남아야 하는 곳에서만 쓴다. 나머지는 `lastMessage` 가 한 줄로 낸다.
 */
function tailMessage(result: { stdout: string; stderr: string }, count = 4): string {
  const lines = `${result.stderr}\n${result.stdout}`
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => !BORDER_ONLY.test(line));
  return lines.length > 0 ? lines.slice(-count).join(" / ") : "원인을 알 수 없다";
}

export function createCloudflareReleaseTarget(options: {
  runner: CommandRunner;
  config: ReleaseConfig;
  env: Readonly<Record<string, string | undefined>>;
  cwd: string;
  http?: HttpGet;
  /** 권한 정책 조회와 행동 확인 API 를 부를 fetch 다(ADR-0058 6절). 기본은 전역 `fetch` 다. */
  fetch?: typeof fetch;
}): ReleaseTarget {
  const { runner, config, env, cwd } = options;
  const http: HttpGet = options.http ?? ((url, init) => fetch(url, init));
  const fetchApi: typeof fetch = options.fetch ?? ((input, init) => fetch(input, init));

  /**
   * Cloudflare API 를 토큰으로 부른다. 토큰은 `Authorization` 헤더에만 싣는다. throw 하지 않는다.
   * 네트워크가 실패하면 `status` 0 이다. 본문이 JSON 이 아니면 null 이다.
   */
  async function callApi(token: string, path: string, method = "GET", body?: unknown): Promise<{ status: number; body: Record<string, unknown> | null }> {
    try {
      const headers: Record<string, string> = { Authorization: `Bearer ${token}` };
      if (body !== undefined) headers["Content-Type"] = "application/json";
      const response = await fetchApi(`${CLOUDFLARE_API}${path}`, {
        method,
        headers,
        // 응답이 걸려도 사전 점검이 멈춰 있지 않게 한다. 만료는 아래 catch 가 판정 없음으로 받는다.
        signal: AbortSignal.timeout(API_TIMEOUT_MS),
        ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
      });
      const parsed: unknown = await response.json().catch(() => null);
      return { status: response.status, body: isRecord(parsed) ? parsed : null };
    } catch {
      return { status: 0, body: null };
    }
  }

  const succeeded = (reply: { status: number; body: Record<string, unknown> | null }) =>
    reply.status >= 200 && reply.status < 300 && reply.body?.success === true;

  /**
   * 토큰 정책을 읽는다. 사용자 토큰 경로를 먼저 보고 안 되면 계정 소유 토큰 경로를 본다(ADR-0058 2.6).
   * 정책을 읽었으면 그 배열을, 못 읽었으면 null 을 준다.
   */
  async function readTokenPolicies(token: string, account: string): Promise<unknown[] | null> {
    for (const base of ["/user/tokens", `/accounts/${account}/tokens`]) {
      const verify = await callApi(token, `${base}/verify`);
      const id = succeeded(verify) && isRecord(verify.body?.result) ? verify.body.result.id : undefined;
      if (typeof id !== "string" || id === "") continue;
      const detail = await callApi(token, `${base}/${encodeURIComponent(id)}`);
      const policies = succeeded(detail) && isRecord(detail.body?.result) ? detail.body.result.policies : undefined;
      // 403 등으로 정책을 못 읽으면 행동 확인으로 내려간다. 다른 경로의 같은 토큰을 다시 찾지 않는다.
      return Array.isArray(policies) ? policies : null;
    }
    return null;
  }

  /** 미리보기 Worker 의 설정을 읽은 값 그대로 다시 쓴다. 배포를 만들지 않는다(ADR-0058 2.6). */
  async function probeWorkersWrite(token: string, account: string): Promise<ProbeOutcome> {
    const path = `/accounts/${account}/workers/scripts/${encodeURIComponent(`${config.productionWorker}-${config.previewEnv}`)}/script-settings`;
    const read = await callApi(token, path);
    if (read.status === 401 || read.status === 403) return "no";
    if (!succeeded(read) || !isRecord(read.body?.result)) return "unknown";
    const write = await callApi(token, path, "PATCH", read.body.result);
    if (write.status === 401 || write.status === 403) return "no";
    return succeeded(write) ? "yes" : "unknown";
  }

  /** 미리보기 D1 에 `_release_doctor` 표 한 줄을 쓰고 지운다. 운영 D1 이름과 같으면 부르지 않는다. */
  async function probeD1Write(): Promise<ProbeOutcome> {
    if (config.d1.preview === "" || config.d1.preview === config.d1.production) return "unknown";
    try {
      const result = await wrangler(
        ["d1", "execute", config.d1.preview, "--env", config.previewEnv, "--remote", "--command", D1_PROBE_SQL],
        { CI: "true" },
      );
      if (result.code === 0) return "yes";
      return DENIED_OUTPUT.test(`${result.stderr}\n${result.stdout}`) ? "no" : "unknown";
    } catch {
      return "unknown";
    }
  }

  const wrangler = (args: readonly string[], extraEnv: Record<string, string> = {}) =>
    runner.run("corepack", ["pnpm", "exec", "wrangler", ...args], { cwd, env: { ...env, ...extraEnv } });

  const opennext = (args: readonly string[]) =>
    runner.run("corepack", ["pnpm", "exec", "opennextjs-cloudflare", ...args], { cwd, env });

  const d1Args = (stage: ReleaseStage): string[] =>
    stage === "preview" ? [config.d1.preview, "--env", config.previewEnv, "--remote"] : [config.d1.production, "--remote"];

  async function readVersionTag(versionId: string): Promise<string | null> {
    const view = await wrangler(["versions", "view", versionId, "--json"]);
    if (view.code !== 0) return null;
    return parseVersionTag(view.stdout, versionId);
  }

  async function activeDeployment(): Promise<DeploymentInfo> {
    const status = await wrangler(["deployments", "status", "--json"]);
    if (status.code !== 0) throw new Error(`운영 활성 배포를 읽지 못했다: ${lastMessage(status)}`);
    const active = parseActiveVersion(status.stdout);
    return { versionId: active.versionId, commit: await readVersionTag(active.versionId), createdAt: active.createdAt };
  }

  return {
    async checkPermissions() {
      // 판정이 서지 않으면 둘 다 거짓이다(모자라면 시작하지 않는 쪽). throw 하지 않는다.
      const unknown = { workersWrite: false, d1Write: false, method: "unknown" as const };
      try {
        const token = env.CLOUDFLARE_API_TOKEN;
        const account = env.CLOUDFLARE_ACCOUNT_ID;
        if (token === undefined || token === "" || account === undefined || account === "") return unknown;
        const policies = await readTokenPolicies(token, account);
        if (policies !== null) return { ...permissionsFromPolicies(policies, account), method: "token_policy" as const };
        const workers = await probeWorkersWrite(token, account);
        const d1 = await probeD1Write();
        if (workers === "unknown" && d1 === "unknown") return unknown;
        return { workersWrite: workers === "yes", d1Write: d1 === "yes", method: "probe" as const };
      } catch {
        return unknown;
      }
    },

    async deploymentHistory() {
      // 읽지 못하면 빈 목록이다. 되돌릴 판이 없으면 차례가 `rollback_failed` 로 끝낸다(ADR-0058 2.7).
      try {
        const list = await wrangler(["deployments", "list", "--json"]);
        if (list.code !== 0) return [];
        const history: DeploymentInfo[] = [];
        for (const item of parseDeploymentList(list.stdout)) {
          history.push({ versionId: item.versionId, commit: await readVersionTag(item.versionId), createdAt: item.createdAt });
        }
        return history;
      } catch {
        return [];
      }
    },

    async whoami() {
      try {
        const result = await wrangler(["whoami"]);
        return result.code === 0 && !/not authenticated/i.test(`${result.stdout}\n${result.stderr}`);
      } catch {
        return false;
      }
    },

    async deployPreview(commit) {
      const result = await opennext(["deploy", "--env", config.previewEnv, "--tag", commit]);
      if (result.code !== 0) throw new Error(`미리보기 배포 실패: ${lastMessage(result)}`);
      const versionId = VERSION_ID.exec(`${result.stdout}\n${result.stderr}`)?.[1] ?? "";
      return { versionId, url: config.previewOrigin };
    },

    async listPendingMigrations(stage) {
      const result = await wrangler(["d1", "migrations", "list", ...d1Args(stage)]);
      if (result.code !== 0) throw new Error(`적용 안 된 이관을 읽지 못했다: ${lastMessage(result)}`);
      return parsePendingMigrations(result.stdout);
    },

    async applyMigrations(stage) {
      try {
        const result = await wrangler(["d1", "migrations", "apply", ...d1Args(stage)], { CI: "true" });
        if (result.code === 0) return { ok: true, error: null };
        return { ok: false, error: lastMessage(result) };
      } catch (error) {
        return { ok: false, error: error instanceof Error ? error.message : String(error) };
      }
    },

    async recordRewindPoint() {
      const result = await wrangler(["d1", "time-travel", "info", config.d1.production, "--json"]);
      if (result.code !== 0) throw new Error(`Time Travel 북마크를 읽지 못했다: ${lastMessage(result)}`);
      return parseBookmark(result.stdout);
    },

    activeDeployment,

    async promote(commit) {
      // 다시 빌드하지 않는다. `cf:deploy` 가 아니라 빌드 없는 deploy 를 부른다.
      const result = await opennext(["deploy", "--tag", commit]);
      if (result.code !== 0) throw new Error(`운영 반영 실패: ${lastMessage(result)}`);
      return activeDeployment();
    },

    async activate(versionId) {
      // 되돌림은 한 번 실패하면 운영이 깨진 판에 남으므로 세 번까지 다시 해 본다.
      // 입력이 막힌 비대화형 실행이라 `CI=true` 를 준다(이관 적용과 같다).
      const attempts = 3;
      const failures: string[] = [];
      for (let attempt = 1; attempt <= attempts; attempt += 1) {
        try {
          const result = await wrangler(["versions", "deploy", `${versionId}@100%`, "--yes"], { CI: "true" });
          if (result.code === 0) return;
          failures.push(`${attempt}회 종료 코드 ${result.code}: ${tailMessage(result)}`);
        } catch (error) {
          failures.push(`${attempt}회 ${error instanceof Error ? error.message : String(error)}`);
        }
      }
      throw new Error(`코드 되돌림 실패: ${failures.join(" ; ")}`);
    },

    async uploadCandidate(commit) {
      // 다시 빌드하지 않는다. opennext `upload` 은 `wrangler versions upload` 로 트래픽 없는 버전만 만든다.
      // `--env` 를 주지 않아 운영 Worker 에 올라간다. 트래픽·cron·routes 는 `versions deploy`·`deploy` 만 바꾼다.
      const result = await opennext(["upload", "--tag", commit]);
      if (result.code !== 0) throw new Error(`트래픽 없는 운영 버전 올리기 실패: ${lastMessage(result)}`);
      const output = `${result.stdout}\n${result.stderr}`;
      if (VERSION_PREVIEW_URL.test(output)) {
        throw new Error("운영 Worker 의 버전 미리보기 주소가 켜져 있어 올린 버전이 공개 주소를 받았다. 승인에 쓰지 않는다");
      }
      const versionId = UPLOADED_VERSION_ID.exec(output)?.[1];
      if (versionId === undefined) throw new Error("트래픽 없는 운영 버전 id 를 출력에서 읽지 못했다");
      return { versionId };
    },

    async previewUrlsEnabled() {
      // wrangler 4.139 가 버전을 올린 뒤 같은 값을 읽는 API 다(`getWorkerSubdomain`). 읽기만 한다.
      const token = env.CLOUDFLARE_API_TOKEN;
      const account = env.CLOUDFLARE_ACCOUNT_ID;
      if (token === undefined || token === "" || account === undefined || account === "") {
        throw new Error("CLOUDFLARE_API_TOKEN·CLOUDFLARE_ACCOUNT_ID 가 없어 버전 미리보기 설정을 읽지 못했다");
      }
      const url = `${CLOUDFLARE_API}/accounts/${account}/workers/workers/${config.productionWorker}`;
      const response = await http(url, { headers: { Authorization: `Bearer ${token}` } });
      const body = (await response.json().catch(() => null)) as {
        success?: unknown;
        result?: { subdomain?: { previews_enabled?: unknown } | null } | null;
      } | null;
      const subdomain = body?.result?.subdomain;
      if (!response.ok || body?.success !== true || subdomain === null || typeof subdomain !== "object") {
        throw new Error(`버전 미리보기 설정을 읽지 못했다: 응답 ${response.status}`);
      }
      // wrangler 는 칸이 없으면 꺼짐으로 읽지만 여기서는 모르면 멈춘다. 켜진 채로 후보를 올리지 않는다.
      if (typeof subdomain.previews_enabled !== "boolean") {
        throw new Error("버전 미리보기 설정을 읽지 못했다: previews_enabled 칸이 없거나 참거짓이 아니다");
      }
      return subdomain.previews_enabled;
    },
  };
}
