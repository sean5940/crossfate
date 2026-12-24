/**
 * three-js-bucket 브라우저 갈래(TC-002·003·005) 시험 도움 모듈이다(ADR-0057 6절 시그니처 그대로). 파일 이름이 시험 꼴이 아니라 vitest 가 시험으로 줍지 않는다.
 * 원통 산통 장면 시험은 ADR-0069 2.9 에 따라 지웠고 이 모듈만 epic-20261220 브라우저 시험이 이어 쓴다. 판 배정 인자(`arm`)는 판 배정이 걷혀 뺐다.
 * node 환경 시험에서만 부른다.
 *
 * - `startProductionWeb()`: 운영과 같은 `next build` 결과를 빈 포트의 `next start` 로 띄운다. `ref` 가 있으면 임시 git worktree 에서
 *   `install --frozen-lockfile --prefer-offline` → `corepack pnpm --filter @crossfate/web build` → `next start` 순서다.
 *   `GA4_MEASUREMENT_ID`·`GLOBAL_LAUNCH`·`ENABLED_LOCALES`·`TZ` 는 자식 환경에서 뺀다(테스트 계획 4절).
 *   같은 트리를 여러 시험 파일이 함께 빌드하면 `.next` 가 서로 덮인다. 그래서 트리마다 잠금 디렉터리로 차례를 세우고
 *   커밋과 작업 트리 상태가 같으면 다시 빌드하지 않는다(빌드 표지 파일).
 * - `startIsolatedWeb({ env, ref?, stretch? })`: 환경 변수를 더 넘긴 빌드와 글 늘림 빌드를 임시 자리에 지어 띄운다.
 * - `initialScriptUrls(html, baseUrl)`: HTML 의 `<script src>` 전부를 절대 주소로 낸다.
 * - `THREE_MARKERS`·`threeMarkersIn(jsText)`: three 축소본에 남는 문자열과 그 검색이다.
 * - `launchChromium(opts)`: Playwright Chromium 을 띄운다. WebGL 을 켜면 swiftshader 를 쓰고 끄면 WebGL·3D API 를 끈다.
 *   `reducedMotion`·`offline` 은 Chromium 실행 인자와 새 맥락 기본값으로 함께 건다.
 * - `measureMobileLcp(baseUrl, path, opts)`: 모바일 실험실 조건에서 매 회 새 맥락으로 열어 마지막 LCP 시각을 잰다. 값을 버리는 데우기 1회를 먼저 돈다.
 */

import { execFile, spawn, type ChildProcess } from "node:child_process";
import { createHash } from "node:crypto";
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import type { Browser, BrowserContextOptions } from "playwright";

import { markInUse, pruneCopies, touchCopy } from "../epic-20261220/support/build-copies";

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const SERVER_READY_MS = 180_000;
/** 먼저 잠근 쪽의 설치(900초)와 빌드(1,200초) 한도를 더한 것보다 길게 기다린다. 시험의 준비 한도가 더 짧으면 그쪽이 먼저 끝난다. */
const BUILD_LOCK_WAIT_MS = 2_700_000;
const STAMP_FILE = ".three-js-bucket-build-stamp";
const ISOLATED_PREFIX = "three-js-bucket-env-";
/** 한 트리가 환경마다 자리를 따로 써서 `epic-20261220` 보다 많이 남긴다. 자리 하나가 1.3GB 를 넘는다. */
const SPARE_ISOLATED = 3;
/** 자식 환경에서 빼는 이름이다(테스트 계획 4절). */
const STRIPPED_ENV = ["GA4_MEASUREMENT_ID", "NEXT_PUBLIC_GA4_MEASUREMENT_ID", "GLOBAL_LAUNCH", "ENABLED_LOCALES", "TZ", "OMIKUJI_NESTED_RUN"];

export const THREE_MARKERS = ["THREE.WebGLRenderer", "#include <common>"] as const;

/** `jsText` 에 든 three 표지를 `THREE_MARKERS` 차례로 낸다. */
export function threeMarkersIn(jsText: string): string[] {
  return THREE_MARKERS.filter((marker) => jsText.includes(marker));
}

/** HTML 의 `<script src="…">` 를 `baseUrl` 기준 절대 주소로 모두 낸다. */
export function initialScriptUrls(html: string, baseUrl: string): string[] {
  const urls: string[] = [];
  const pattern = /<script\b[^>]*?\ssrc=(?:"([^"]+)"|'([^']+)')/gi;
  for (let match = pattern.exec(html); match !== null; match = pattern.exec(html)) {
    const src = match[1] ?? match[2];
    if (src !== undefined) urls.push(new URL(src.replace(/&amp;/g, "&"), baseUrl).href);
  }
  return urls;
}

type ExtraEnv = Readonly<Record<string, string>>;

function childEnv(extra: ExtraEnv = {}): NodeJS.ProcessEnv {
  const env: NodeJS.ProcessEnv = { ...process.env, NEXT_TELEMETRY_DISABLED: "1" };
  for (const name of STRIPPED_ENV) delete env[name];
  return { ...env, ...extra };
}

function run(cmd: string, args: readonly string[], cwd: string, timeoutMs: number, extra: ExtraEnv = {}): Promise<string> {
  return new Promise((resolvePromise, reject) => {
    execFile(cmd, [...args], { cwd, env: childEnv(extra), maxBuffer: 256 * 1024 * 1024, timeout: timeoutMs }, (error, stdout, stderr) => {
      if (error !== null) {
        const tail = `${stdout}\n${stderr}`.trim().split("\n").slice(-20).join("\n");
        reject(new Error(`${cmd} ${args.join(" ")} 실패(${cwd}): ${error.message}\n${tail}`));
        return;
      }
      resolvePromise(stdout);
    });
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

const sleep = (ms: number) => new Promise((resolvePromise) => setTimeout(resolvePromise, ms));

/** 잠금 안 pid 파일의 프로세스가 없으면 참이다. pid 파일을 아직 못 쓴 잠금은 살아 있는 것으로 본다. */
function lockOwnerDead(owner: string): boolean {
  if (!existsSync(owner)) return false;
  const pid = Number(readFileSync(owner, "utf8").trim());
  if (!Number.isInteger(pid) || pid <= 0) return false;
  try {
    process.kill(pid, 0);
    return false;
  } catch (error) {
    return (error as NodeJS.ErrnoException).code === "ESRCH";
  }
}

function treeLockPath(root: string): string {
  return join(tmpdir(), `three-js-bucket-build-${createHash("sha1").update(root).digest("hex").slice(0, 16)}.lock`);
}

/** 트리 하나에 한 빌드만 돌게 잠근다. 다른 vitest 작업자 프로세스도 같은 디렉터리를 본다. */
async function withTreeLock<T>(root: string, work: () => Promise<T>): Promise<T> {
  const lock = treeLockPath(root);
  const deadline = Date.now() + BUILD_LOCK_WAIT_MS;
  const owner = join(lock, "pid");
  for (;;) {
    try {
      mkdirSync(lock);
      writeFileSync(owner, String(process.pid));
      break;
    } catch (error) {
      // 이미 있는 잠금만 기다린다. 권한이나 디스크 문제는 기다려도 풀리지 않는다.
      if ((error as NodeJS.ErrnoException).code !== "EEXIST") throw error;
      // 잠금을 쥔 프로세스가 죽었으면(시험 시간 초과·강제 종료) 잠금을 걷는다.
      if (lockOwnerDead(owner)) {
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

/** 커밋과 작업 트리 상태(앱·패키지·잠금 파일)가 같으면 같은 빌드로 본다. */
async function treeStamp(root: string): Promise<string> {
  const head = (await run("git", ["rev-parse", "HEAD"], root, 60_000)).trim();
  const status = await run("git", ["status", "--porcelain", "--", "apps/web", "packages", "pnpm-lock.yaml"], root, 60_000);
  return createHash("sha1").update(`${head}\n${status}`).digest("hex");
}

async function buildOnce(root: string, install: boolean): Promise<void> {
  await withTreeLock(root, async () => {
    const stampPath = join(root, "apps", "web", ".next", STAMP_FILE);
    const stamp = await treeStamp(root);
    if (existsSync(stampPath) && readFileSync(stampPath, "utf8") === stamp) return;
    if (install) await run("corepack", ["pnpm", "install", "--frozen-lockfile", "--prefer-offline"], root, 900_000);
    await run("corepack", ["pnpm", "--filter", "@crossfate/web", "build"], root, 1_200_000);
    writeFileSync(stampPath, stamp);
  });
}

async function refWorktree(ref: string): Promise<string> {
  const sha = (await run("git", ["rev-parse", "--verify", `${ref}^{commit}`], REPO_ROOT, 60_000)).trim();
  const dir = join(tmpdir(), `three-js-bucket-ref-${sha}`);
  await withTreeLock(dir, async () => {
    if (existsSync(join(dir, "package.json"))) return;
    await run("git", ["worktree", "prune"], REPO_ROOT, 60_000).catch(() => "");
    await run("git", ["worktree", "add", "--detach", "--force", dir, sha], REPO_ROOT, 300_000);
  });
  return dir;
}

function stopChild(child: ChildProcess, signal: NodeJS.Signals = "SIGTERM"): void {
  if (child.pid === undefined || child.exitCode !== null || child.signalCode !== null) return;
  try {
    process.kill(-child.pid, signal);
  } catch {
    child.kill(signal);
  }
}

/** 이 프로세스가 띄운 `next start` 들이다. 신호로 끝날 때도 걷는다. */
const liveChildren = new Set<ChildProcess>();
for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"] as const) {
  process.once(signal, () => {
    for (const child of liveChildren) stopChild(child, "SIGKILL");
    process.kill(process.pid, signal);
  });
}

/** 환경이나 산출 디렉터리가 다른 빌드의 자리다. */
interface IsolatedBuild {
  root: string;
  env: ExtraEnv;
  /** 다 쓴 뒤 부른다. 부르기 전에는 다른 실행이 이 자리를 지우지 않는다. */
  release(): void;
}

const BUILD_PATHS = ["apps/web", "packages", "pnpm-lock.yaml", "package.json", "pnpm-workspace.yaml"];

/**
 * 환경이 다른 빌드를 공유 `.next` 와 겹치지 않는 임시 worktree 에 만든다.
 * `ref` 가 없으면 지금 HEAD 에 커밋 안 한 변경과 새 파일을 옮겨 얹는다. 내용과 환경이 같으면 다시 빌드하지 않는다.
 * 글 늘림 빌드는 같은 자리의 `.next-stretch` 에 쌓여 두 판이 서로 덮지 않는다.
 * 임시 worktree(`three-js-bucket-env-…`)는 다음 실행이 설치와 빌드를 건너뛰도록 남긴다. 오래 안 쓴 것은 `startIsolatedWeb` 이 지운다.
 */
async function buildIsolated(opts: { ref?: string; env: ExtraEnv; stretch: boolean }): Promise<IsolatedBuild> {
  const sha = (await run("git", ["rev-parse", "--verify", `${opts.ref ?? "HEAD"}^{commit}`], REPO_ROOT, 60_000)).trim();
  const patch = opts.ref === undefined ? await run("git", ["diff", "HEAD", "--binary", "--", ...BUILD_PATHS], REPO_ROOT, 120_000) : "";
  const untracked =
    opts.ref === undefined
      ? (await run("git", ["ls-files", "--others", "--exclude-standard", "--", ...BUILD_PATHS], REPO_ROOT, 60_000))
          .split("\n")
          .map((line) => line.trim())
          .filter((line) => line.length > 0)
      : [];
  const envText = JSON.stringify(Object.entries(opts.env).sort(([a], [b]) => (a < b ? -1 : 1)));
  const place = createHash("sha1").update(`${REPO_ROOT}\n${opts.ref === undefined ? "work" : sha}\n${envText}`).digest("hex").slice(0, 16);
  const hash = createHash("sha1").update(`${sha}\n${envText}\n`).update(patch);
  for (const file of untracked) hash.update(`\n${file}\n`).update(readFileSync(join(REPO_ROOT, file)));
  const stamp = hash.digest("hex");
  const root = join(tmpdir(), `${ISOLATED_PREFIX}${place}`);
  const release = markInUse(root);
  const env: ExtraEnv = opts.stretch ? { ...opts.env, CF_TEXT_STRETCH: "1.5" } : opts.env;
  try {
    await withTreeLock(root, async () => {
      const treeStampPath = `${root}.tree-stamp`;
      const stampPath = join(root, "apps", "web", opts.stretch ? ".next-stretch" : ".next", STAMP_FILE);
      const sameTree = existsSync(treeStampPath) && readFileSync(treeStampPath, "utf8") === stamp && existsSync(join(root, "package.json"));
      if (sameTree && existsSync(stampPath) && readFileSync(stampPath, "utf8") === stamp) return;
      if (!sameTree) {
        // 옮기다 끊기면 반쯤 바뀐 트리가 남는다. 다음 실행이 그것을 다 된 트리로 읽지 않게 표지를 먼저 지운다.
        rmSync(treeStampPath, { force: true });
        if (existsSync(join(root, "package.json"))) {
          await run("git", ["checkout", "--detach", "--force", sha], root, 300_000);
          await run("git", ["clean", "-fd", "--", "apps", "packages"], root, 120_000);
        } else {
          await run("git", ["worktree", "prune"], REPO_ROOT, 60_000).catch(() => "");
          await run("git", ["worktree", "add", "--detach", "--force", root, sha], REPO_ROOT, 300_000);
        }
        if (patch.length > 0) {
          const patchFile = `${root}.patch`;
          writeFileSync(patchFile, patch);
          await run("git", ["apply", "--binary", patchFile], root, 120_000);
          rmSync(patchFile, { force: true });
        }
        for (const file of untracked) {
          mkdirSync(dirname(join(root, file)), { recursive: true });
          copyFileSync(join(REPO_ROOT, file), join(root, file));
        }
        await run("corepack", ["pnpm", "install", "--frozen-lockfile", "--prefer-offline"], root, 900_000);
        writeFileSync(treeStampPath, stamp);
      }
      await run("corepack", ["pnpm", "--filter", "@crossfate/web", opts.stretch ? "build:stretch" : "build"], root, 1_200_000, opts.env);
      writeFileSync(stampPath, stamp);
    });
    touchCopy(root);
    pruneCopies(root, ISOLATED_PREFIX, (other) => treeLockPath(join(tmpdir(), `${ISOLATED_PREFIX}${other}`)), SPARE_ISOLATED);
  } catch (error) {
    release();
    throw error;
  }
  return { root, env, release };
}

/**
 * 서버 몫 작업 디렉터리다. `apps/web` 항목을 하나씩 가리키는 링크 묶음이고 파일 저장소 `.data` 만 따로 둔다.
 * 서버마다 저장소가 섞이지 않는다.
 */
function linkedWorkDir(webRoot: string): string {
  const workDir = mkdtempSync(join(tmpdir(), "three-js-bucket-srv-"));
  for (const entry of readdirSync(webRoot)) {
    if (entry !== ".data") symlinkSync(join(webRoot, entry), join(workDir, entry));
  }
  mkdirSync(join(workDir, ".data"), { recursive: true });
  return workDir;
}

async function startServer(root: string, isolated?: { cwd: string; env: ExtraEnv }): Promise<{ baseUrl: string; stop(): Promise<void> }> {
  const webRoot = join(root, "apps", "web");
  const nextBin = join(webRoot, "node_modules", "next", "dist", "bin", "next");
  const port = await freePort();
  const baseUrl = `http://127.0.0.1:${port}`;
  const child = spawn(process.execPath, [nextBin, "start", "--port", String(port), "--hostname", "127.0.0.1"], {
    cwd: isolated?.cwd ?? webRoot,
    detached: true,
    stdio: ["ignore", "pipe", "pipe"],
    env: childEnv(isolated?.env),
  });
  liveChildren.add(child);
  const onExit = () => stopChild(child, "SIGKILL");
  process.once("exit", onExit);
  const output: string[] = [];
  child.stdout?.on("data", (chunk: Buffer) => output.push(chunk.toString()));
  child.stderr?.on("data", (chunk: Buffer) => output.push(chunk.toString()));
  const stop = async () => {
    stopChild(child);
    for (let i = 0; i < 50 && child.exitCode === null && child.signalCode === null; i += 1) await sleep(100);
    // SIGTERM 뒤 5초에도 살아 있으면 SIGKILL 로 끝낸다.
    stopChild(child, "SIGKILL");
    for (let i = 0; i < 20 && child.exitCode === null && child.signalCode === null; i += 1) await sleep(100);
    process.removeListener("exit", onExit);
    liveChildren.delete(child);
    if (isolated !== undefined) rmSync(isolated.cwd, { recursive: true, force: true });
  };
  const deadline = Date.now() + SERVER_READY_MS;
  while (Date.now() < deadline) {
    if (child.exitCode !== null || child.signalCode !== null) {
      await stop();
      throw new Error(`next start 가 끝났다(종료 ${child.exitCode ?? child.signalCode}): ${output.join("").slice(-2000)}`);
    }
    try {
      const response = await fetch(`${baseUrl}/ko`, { redirect: "manual" });
      if (response.status < 500) return { baseUrl, stop };
    } catch {
      // 아직 포트를 열지 않았다.
    }
    await sleep(500);
  }
  await stop();
  throw new Error(`next start 가 ${SERVER_READY_MS}ms 안에 뜨지 않았다: ${output.join("").slice(-2000)}`);
}

/** 운영과 같은 빌드를 로컬 `next start` 로 띄운다. `ref` 가 없으면 지금 트리다. */
export async function startProductionWeb(opts: { ref?: string } = {}): Promise<{ baseUrl: string; stop(): Promise<void> }> {
  if (opts.ref === undefined) {
    await buildOnce(REPO_ROOT, false);
    return startServer(REPO_ROOT);
  }
  const dir = await refWorktree(opts.ref);
  await buildOnce(dir, true);
  return startServer(dir);
}

export interface IsolatedWeb {
  baseUrl: string;
  /** 빌드 자리의 `apps/web` 이다. `public/` 자산을 읽을 때 쓴다. */
  webRoot: string;
  /** 이 서버만 쓰는 파일 저장소 디렉터리다. */
  dataDir: string;
  stop(): Promise<void>;
}

/**
 * 환경 변수를 더 넘긴 빌드를 임시 자리에 지어 띄운다. `startProductionWeb` 이 쓰는 `.next` 는 건드리지 않는다.
 * `env` 는 빌드와 기동에 함께 넘긴다. `stretch` 는 문구를 1.5배로 늘린 시험 판이다.
 */
export async function startIsolatedWeb(opts: { ref?: string; env: ExtraEnv; stretch?: boolean }): Promise<IsolatedWeb> {
  const { root, env, release } = await buildIsolated({ ref: opts.ref, env: opts.env, stretch: opts.stretch === true });
  try {
    const webRoot = join(root, "apps", "web");
    const cwd = linkedWorkDir(webRoot);
    const server = await startServer(root, { cwd, env });
    const stop = () => server.stop().finally(release);
    return { baseUrl: server.baseUrl, webRoot, dataDir: join(cwd, ".data"), stop };
  } catch (error) {
    release();
    throw error;
  }
}

/** Playwright Chromium 을 띄운다. `webgl` 기본은 참이다. */
export async function launchChromium(opts: { reducedMotion?: boolean; offline?: boolean; webgl?: boolean } = {}): Promise<Browser> {
  const { chromium } = await import("playwright");
  const args = opts.webgl === false ? ["--disable-webgl", "--disable-3d-apis"] : ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"];
  if (opts.reducedMotion === true) args.push("--force-prefers-reduced-motion");
  const browser = await chromium.launch({ args });
  const defaults: BrowserContextOptions = {};
  if (opts.reducedMotion === true) defaults.reducedMotion = "reduce";
  if (opts.offline === true) defaults.offline = true;
  const newContext = browser.newContext.bind(browser);
  browser.newContext = (options?: BrowserContextOptions) => newContext({ ...defaults, ...options });
  return browser;
}

const LCP_INIT = `
  window.__lcp = 0;
  try {
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) window.__lcp = entry.renderTime || entry.loadTime || entry.startTime;
    }).observe({ type: 'largest-contentful-paint', buffered: true });
  } catch (error) {}
`;

/**
 * 모바일 실험실 조건(뷰포트 412×823·DPR 1.75, CPU 4배 느리게, 왕복 150ms·내려받기 1.6Mbps·올리기 750kbps)에서
 * 매 회 새 맥락으로 `path` 를 열고 마지막 largest-contentful-paint 시각(ms)을 낸다.
 */
export async function measureMobileLcp(baseUrl: string, path: string, opts: { runs: 5 }): Promise<number[]> {
  const browser = await launchChromium({ webgl: true });
  const values: number[] = [];
  try {
    // 첫 회(i = -1)는 서버를 데우는 회라 값을 버린다. 차가운 서버에서는 LCP 가 늦게 잡혀 0 이 들어간 적이 있다.
    for (let i = -1; i < opts.runs; i += 1) {
      const context = await browser.newContext({ viewport: { width: 412, height: 823 }, deviceScaleFactor: 1.75, isMobile: true, hasTouch: true });
      try {
        await context.addInitScript(LCP_INIT);
        const page = await context.newPage();
        const cdp = await context.newCDPSession(page);
        await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
        await cdp.send("Network.enable");
        await cdp.send("Network.emulateNetworkConditions", {
          offline: false,
          latency: 150,
          downloadThroughput: (1.6 * 1024 * 1024) / 8,
          uploadThroughput: (750 * 1024) / 8,
        });
        await page.goto(new URL(path, baseUrl).href, { waitUntil: "load", timeout: 120_000 });
        await page.waitForTimeout(3000);
        // 3초 뒤에도 LCP 가 없으면 15초까지 더 기다린다. 끝내 없으면 0 이 그대로 들어가 (1) 이 알린다.
        await page.waitForFunction(() => Number((window as unknown as { __lcp?: number }).__lcp ?? 0) > 0, undefined, { timeout: 15_000 }).catch(() => undefined);
        if (i < 0) continue;
        values.push(await page.evaluate(() => Number((window as unknown as { __lcp?: number }).__lcp ?? 0)));
      } finally {
        await context.close();
      }
    }
  } finally {
    await browser.close();
  }
  return values;
}
