/**
 * epic-20261220 브라우저 갈래 시험이 띄우는 운영 빌드다. node 환경 시험에서만 부른다.
 *
 * three-js-bucket 의 `startProductionWeb()` 은 측정 ID 를 빼고 빌드한다. 그 빌드에서는 동의해도 gtag 가 실리지 않아
 * 이벤트를 볼 수 없다. 그래서 이 파일은 시험용 가짜 측정 ID(`G-TEST1234`)를 넣은 빌드를 따로 만든다(테스트 계획 1절).
 * 운영 GA4 에는 닿지 않는다. 브라우저 쪽은 `kit.ts` 의 `newContext` 가 127.0.0.1 밖 요청을 모두 끊는다.
 *
 * - 빌드 자리는 임시 디렉터리의 git worktree 하나다(저장소 경로마다 하나). 지금 HEAD 로 맞추고
 *   `apps/web`·`packages` 의 커밋 안 한 변경과 새 파일을 옮긴 뒤 빌드한다. 내용이 같으면 다시 빌드하지 않는다(표지 파일).
 *   공유 빌드(`apps/web/.next`)를 덮지 않으려고 자리를 나눴다. 다른 저장소 경로가 만든 묵은 자리는 `build-copies.ts` 가 지운다.
 * - 서버는 시험 파일마다 하나다. `next start` 를 시험 파일 몫 작업 디렉터리(빌드 자리를 가리키는 링크 묶음)에서 띄운다.
 *   파일 저장소는 서버 작업 디렉터리의 `.data` 를 쓰므로(`DATA_DIR`) 시험 파일끼리 저장소가 섞이지 않는다.
 *   D1 바인딩이 없는 `next start` 는 파일 저장소를 쓴다. 테스트 계획의 「시험용 D1」 자리를 이 저장소가 맡는다.
 */

import { execFile, spawn, type ChildProcess } from "node:child_process";
import { createHash } from "node:crypto";
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { lockOwnerDead, markInUse, pruneCopies, touchCopy } from "./build-copies";

/** 시험용 가짜 측정 ID 다. 운영 값이 아니다. */
export const TEST_MEASUREMENT_ID = "G-TEST1234";
/**
 * 빌드에 박는 사이트 주소다. 없으면 결과 화면이 `NEXT_PUBLIC_SITE_URL 이 없습니다` 로 500 이 된다.
 * 풀리지 않는 `.test` 이름이라 서버가 이 주소로 나가도 외부에 닿지 않는다.
 */
export const TEST_SITE_URL = "https://crossfate.test";

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../../..");
const SERVER_READY_MS = 180_000;
const BUILD_LOCK_WAIT_MS = 1_800_000;
const STAMP_FILE = ".epic-20261220-build-stamp";
const COPY_PREFIX = "epic-20261220-web-";
const lockName = (key: string) => `epic-20261220-build-${key}`;
const STRIPPED_ENV = ["GA4_MEASUREMENT_ID", "NEXT_PUBLIC_GA4_MEASUREMENT_ID", "GLOBAL_LAUNCH", "ENABLED_LOCALES", "TZ", "OMIKUJI_NESTED_RUN"];
const BUILD_PATHS = ["apps/web", "packages", "pnpm-lock.yaml", "package.json", "pnpm-workspace.yaml"];

function childEnv(): NodeJS.ProcessEnv {
  const env: NodeJS.ProcessEnv = { ...process.env, NEXT_TELEMETRY_DISABLED: "1" };
  for (const name of STRIPPED_ENV) delete env[name];
  env.GA4_MEASUREMENT_ID = TEST_MEASUREMENT_ID;
  env.NEXT_PUBLIC_SITE_URL = TEST_SITE_URL;
  return env;
}

function run(cmd: string, args: readonly string[], cwd: string, timeoutMs: number): Promise<string> {
  return new Promise((resolvePromise, reject) => {
    execFile(cmd, [...args], { cwd, env: childEnv(), maxBuffer: 256 * 1024 * 1024, timeout: timeoutMs }, (error, stdout, stderr) => {
      if (error !== null) {
        const tail = `${stdout}\n${stderr}`.trim().split("\n").slice(-30).join("\n");
        reject(new Error(`${cmd} ${args.join(" ")} 실패(${cwd}): ${error.message}\n${tail}`));
        return;
      }
      resolvePromise(stdout);
    });
  });
}

const sleep = (ms: number) => new Promise((resolvePromise) => setTimeout(resolvePromise, ms));

async function withLock<T>(name: string, work: () => Promise<T>): Promise<T> {
  const lock = join(tmpdir(), `${name}.lock`);
  const owner = join(lock, "pid");
  const deadline = Date.now() + BUILD_LOCK_WAIT_MS;
  for (;;) {
    try {
      mkdirSync(lock);
      writeFileSync(owner, String(process.pid));
      break;
    } catch {
      if (lockOwnerDead(lock)) {
        rmSync(lock, { recursive: true, force: true });
        continue;
      }
      if (Date.now() > deadline) throw new Error(`빌드 잠금을 ${BUILD_LOCK_WAIT_MS}ms 안에 얻지 못했다: ${lock}`);
      await sleep(1000);
    }
  }
  try {
    return await work();
  } finally {
    rmSync(lock, { recursive: true, force: true });
  }
}

interface TreeState {
  head: string;
  patch: string;
  untracked: string[];
  stamp: string;
}

async function treeState(): Promise<TreeState> {
  const head = (await run("git", ["rev-parse", "HEAD"], REPO_ROOT, 60_000)).trim();
  const patch = await run("git", ["diff", "HEAD", "--binary", "--", ...BUILD_PATHS], REPO_ROOT, 120_000);
  const untracked = (await run("git", ["ls-files", "--others", "--exclude-standard", "--", ...BUILD_PATHS], REPO_ROOT, 60_000))
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
  const hash = createHash("sha1").update(`${head}\n${TEST_MEASUREMENT_ID}\n${TEST_SITE_URL}\n`).update(patch);
  for (const file of untracked) hash.update(`\n${file}\n`).update(readFileSync(join(REPO_ROOT, file)));
  return { head, patch, untracked, stamp: hash.digest("hex") };
}

/**
 * 빌드 자리를 지금 트리와 같게 맞추고 빌드한 뒤 오래 안 쓴 다른 자리를 지운다.
 * 빌드 자리 경로와 다 쓴 뒤 부를 함수를 낸다.
 */
async function buildMeasured(): Promise<{ root: string; release(): void }> {
  const key = createHash("sha1").update(REPO_ROOT).digest("hex").slice(0, 12);
  const dir = join(tmpdir(), `${COPY_PREFIX}${key}`);
  const release = markInUse(dir);
  try {
    await buildInto(dir, key);
    touchCopy(dir);
    pruneCopies(dir, COPY_PREFIX, (other) => join(tmpdir(), `${lockName(other)}.lock`));
  } catch (error) {
    release();
    throw error;
  }
  return { root: dir, release };
}

async function buildInto(dir: string, key: string): Promise<void> {
  await withLock(lockName(key), async () => {
    const state = await treeState();
    const stampPath = join(dir, "apps", "web", ".next", STAMP_FILE);
    if (existsSync(stampPath) && readFileSync(stampPath, "utf8") === state.stamp) return;
    if (!existsSync(join(dir, "package.json"))) {
      await run("git", ["worktree", "prune"], REPO_ROOT, 60_000).catch(() => "");
      await run("git", ["worktree", "add", "--detach", "--force", dir, state.head], REPO_ROOT, 300_000);
    } else {
      await run("git", ["checkout", "--detach", "--force", state.head], dir, 300_000);
      await run("git", ["clean", "-fd", "--", "apps", "packages"], dir, 120_000);
    }
    if (state.patch.length > 0) {
      const patchFile = join(dir, "..", `epic-20261220-web-${key}.patch`);
      writeFileSync(patchFile, state.patch);
      await run("git", ["apply", "--binary", patchFile], dir, 120_000);
      rmSync(patchFile, { force: true });
    }
    for (const file of state.untracked) {
      mkdirSync(dirname(join(dir, file)), { recursive: true });
      copyFileSync(join(REPO_ROOT, file), join(dir, file));
    }
    await run("corepack", ["pnpm", "install", "--frozen-lockfile", "--prefer-offline"], dir, 900_000);
    await run("corepack", ["pnpm", "--filter", "@crossfate/web", "build"], dir, 1_500_000);
    writeFileSync(stampPath, state.stamp);
  });
}

function freePort(): Promise<number> {
  return new Promise((resolvePromise, reject) => {
    const probe = createServer();
    probe.once("error", reject);
    probe.listen(0, "127.0.0.1", () => {
      const address = probe.address();
      const port = typeof address === "object" && address !== null ? address.port : 0;
      probe.close(() => (port > 0 ? resolvePromise(port) : reject(new Error("빈 포트를 찾지 못했다"))));
    });
  });
}

function stopChild(child: ChildProcess, signal: NodeJS.Signals = "SIGTERM"): void {
  if (child.pid === undefined || child.exitCode !== null || child.signalCode !== null) return;
  try {
    process.kill(-child.pid, signal);
  } catch {
    child.kill(signal);
  }
}

const liveChildren = new Set<ChildProcess>();
for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"] as const) {
  process.once(signal, () => {
    for (const child of liveChildren) stopChild(child, "SIGKILL");
    process.kill(process.pid, signal);
  });
}

export interface MeasuredWeb {
  baseUrl: string;
  /** 빌드 자리의 `apps/web` 이다. 정적 자산(`public/`)과 빌드 산출물(`.next/`)을 읽을 때 쓴다. */
  webRoot: string;
  /** 서버 파일 저장소 디렉터리다(`DATA_DIR`). */
  dataDir: string;
  /** 서버 표준 출력과 오류 출력이다. 단언이 실패할 때 설명에 붙인다. */
  logs(): string;
  stop(): Promise<void>;
}

/** 가짜 측정 ID 를 넣은 운영 빌드를 띄운다. 시험 파일마다 한 번 부른다. */
export async function startMeasuredWeb(): Promise<MeasuredWeb> {
  const { root, release } = await buildMeasured();
  const webRoot = join(root, "apps", "web");
  // 서버 작업 디렉터리는 빌드 자리 `apps/web` 의 항목을 하나씩 가리키는 링크 묶음이다. `.data` 만 빼서 시험 파일 몫으로 둔다.
  // `next start <dir>` 로 작업 디렉터리만 바꾸면 next.config.ts 의 상대 import 가 풀리지 않았다.
  const workDir = mkdtempSync(join(tmpdir(), "epic-20261220-srv-"));
  for (const entry of readdirSync(webRoot)) {
    if (entry === ".data") continue;
    symlinkSync(join(webRoot, entry), join(workDir, entry));
  }
  const dataDir = join(workDir, ".data");
  mkdirSync(dataDir, { recursive: true });
  const nextBin = join(webRoot, "node_modules", "next", "dist", "bin", "next");
  const port = await freePort();
  const baseUrl = `http://127.0.0.1:${port}`;
  const child = spawn(process.execPath, [nextBin, "start", "--port", String(port), "--hostname", "127.0.0.1"], {
    cwd: workDir,
    detached: true,
    stdio: ["ignore", "pipe", "pipe"],
    env: childEnv(),
  });
  liveChildren.add(child);
  const onExit = () => stopChild(child, "SIGKILL");
  process.once("exit", onExit);
  const output: string[] = [];
  child.stdout?.on("data", (chunk: Buffer) => output.push(chunk.toString()));
  child.stderr?.on("data", (chunk: Buffer) => output.push(chunk.toString()));
  const logs = () => output.join("").slice(-6000);
  const stop = async () => {
    stopChild(child);
    for (let i = 0; i < 50 && child.exitCode === null && child.signalCode === null; i += 1) await sleep(100);
    stopChild(child, "SIGKILL");
    for (let i = 0; i < 20 && child.exitCode === null && child.signalCode === null; i += 1) await sleep(100);
    process.removeListener("exit", onExit);
    liveChildren.delete(child);
    rmSync(workDir, { recursive: true, force: true });
    release();
  };
  const deadline = Date.now() + SERVER_READY_MS;
  while (Date.now() < deadline) {
    if (child.exitCode !== null || child.signalCode !== null) {
      throw new Error(`next start 가 끝났다(종료 ${child.exitCode ?? child.signalCode}): ${logs()}`);
    }
    try {
      const response = await fetch(`${baseUrl}/ko`, { redirect: "manual" });
      if (response.status < 500) return { baseUrl, webRoot, dataDir, logs, stop };
    } catch {
      // 아직 포트를 열지 않았다.
    }
    await sleep(500);
  }
  await stop();
  throw new Error(`next start 가 ${SERVER_READY_MS}ms 안에 뜨지 않았다: ${logs()}`);
}
