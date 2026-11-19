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

const MIGRATION_FILE = /\b\d{4}_[A-Za-z0-9_-]+\.sql\b/g;
const VERSION_ID = /Current Version ID:\s*([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})/i;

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
}

/** `wrangler deployments status --json` 에서 트래픽을 가장 많이 받는 버전 id 를 읽는다. */
function parseActiveVersion(stdout: string): ActiveVersion {
  const parsed = extractJson(stdout);
  if (parsed !== null && typeof parsed === "object" && !Array.isArray(parsed)) {
    const versions = (parsed as { versions?: unknown }).versions;
    if (Array.isArray(versions)) {
      let best: ActiveVersion | null = null;
      for (const item of versions) {
        if (item === null || typeof item !== "object") continue;
        const record = item as { version_id?: unknown; percentage?: unknown };
        if (typeof record.version_id !== "string") continue;
        const percentage = typeof record.percentage === "number" ? record.percentage : 0;
        if (best === null || percentage > best.percentage) best = { versionId: record.version_id, percentage };
      }
      if (best !== null) return best;
    }
  }
  throw new Error("운영 활성 배포를 읽지 못했다");
}

/** `wrangler versions list --json` 에서 버전 하나의 꼬리표를 읽는다. 없으면 null 이다. */
function parseVersionTag(stdout: string, versionId: string): string | null {
  const parsed = extractJson(stdout);
  if (!Array.isArray(parsed)) return null;
  for (const item of parsed) {
    if (item === null || typeof item !== "object") continue;
    const record = item as { id?: unknown; annotations?: unknown };
    if (record.id !== versionId) continue;
    if (record.annotations === null || typeof record.annotations !== "object") return null;
    const tag = (record.annotations as Record<string, unknown>)["workers/tag"];
    return typeof tag === "string" && tag !== "" ? tag : null;
  }
  return null;
}

function lastMessage(result: { stdout: string; stderr: string }): string {
  const lines = `${result.stderr}\n${result.stdout}`
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line !== "");
  return lines.length > 0 ? lines[lines.length - 1]! : "원인을 알 수 없다";
}

export function createCloudflareReleaseTarget(options: {
  runner: CommandRunner;
  config: ReleaseConfig;
  env: Readonly<Record<string, string | undefined>>;
  cwd: string;
}): ReleaseTarget {
  const { runner, config, env, cwd } = options;

  const wrangler = (args: readonly string[], extraEnv: Record<string, string> = {}) =>
    runner.run("corepack", ["pnpm", "exec", "wrangler", ...args], { cwd, env: { ...env, ...extraEnv } });

  const opennext = (args: readonly string[]) =>
    runner.run("corepack", ["pnpm", "exec", "opennextjs-cloudflare", ...args], { cwd, env });

  const d1Args = (stage: ReleaseStage): string[] =>
    stage === "preview" ? [config.d1.preview, "--env", config.previewEnv, "--remote"] : [config.d1.production, "--remote"];

  async function readVersionTag(versionId: string): Promise<string | null> {
    const list = await wrangler(["versions", "list", "--json"]);
    if (list.code !== 0) return null;
    return parseVersionTag(list.stdout, versionId);
  }

  async function activeDeployment(): Promise<DeploymentInfo> {
    const status = await wrangler(["deployments", "status", "--json"]);
    if (status.code !== 0) throw new Error(`운영 활성 배포를 읽지 못했다: ${lastMessage(status)}`);
    const active = parseActiveVersion(status.stdout);
    return { versionId: active.versionId, commit: await readVersionTag(active.versionId) };
  }

  return {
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
      const result = await wrangler(["versions", "deploy", `${versionId}@100%`, "--yes"]);
      if (result.code !== 0) throw new Error(`코드 되돌림 실패: ${lastMessage(result)}`);
    },
  };
}
