/**
 * three-js-bucket 브라우저 갈래(TC-002·003·005) 시험 도움 모듈이다(ADR-0057 6절 시그니처 그대로). 파일 이름이 시험 꼴이 아니라 vitest 가 시험으로 줍지 않는다.
 * node 환경 시험에서만 부른다.
 *
 * - `startProductionWeb()`: 운영과 같은 `next build` 결과를 빈 포트의 `next start` 로 띄운다. `ref` 가 있으면 임시 git worktree 에서
 *   `install --frozen-lockfile --prefer-offline` → `corepack pnpm --filter @crossfate/web build` → `next start` 순서다.
 *   `GA4_MEASUREMENT_ID`·`GLOBAL_LAUNCH`·`ENABLED_LOCALES`·`TZ` 는 자식 환경에서 뺀다(테스트 계획 4절).
 *   같은 트리를 여러 시험 파일이 함께 빌드하면 `.next` 가 서로 덮인다. 그래서 트리마다 잠금 디렉터리로 차례를 세우고
 *   커밋과 작업 트리 상태가 같으면 다시 빌드하지 않는다(빌드 표지 파일).
 * - `initialScriptUrls(html, baseUrl)`: HTML 의 `<script src>` 전부를 절대 주소로 낸다.
 * - `THREE_MARKERS`·`threeMarkersIn(jsText)`: three 축소본에 남는 문자열과 그 검색이다.
 * - `launchChromium(opts)`: Playwright Chromium 을 띄운다. WebGL 을 켜면 swiftshader 를 쓰고 끄면 WebGL·3D API 를 끈다.
 *   `reducedMotion`·`offline` 은 Chromium 실행 인자와 새 맥락 기본값으로 함께 건다.
 * - `measureMobileLcp(baseUrl, path, opts)`: 모바일 실험실 조건에서 매 회 새 맥락으로 열어 마지막 LCP 시각을 잰다. 값을 버리는 데우기 1회를 먼저 돈다.
 */

import { execFile, spawn, type ChildProcess } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import type { Browser, BrowserContextOptions } from "playwright";

export type RenderArm = "webgl" | "svg_control";

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const SERVER_READY_MS = 180_000;
const BUILD_LOCK_WAIT_MS = 1_500_000;
const STAMP_FILE = ".three-js-bucket-build-stamp";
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

function childEnv(): NodeJS.ProcessEnv {
  const env: NodeJS.ProcessEnv = { ...process.env, NEXT_TELEMETRY_DISABLED: "1" };
  for (const name of STRIPPED_ENV) delete env[name];
  return env;
}

function run(cmd: string, args: readonly string[], cwd: string, timeoutMs: number): Promise<string> {
  return new Promise((resolvePromise, reject) => {
    execFile(cmd, [...args], { cwd, env: childEnv(), maxBuffer: 64 * 1024 * 1024, timeout: timeoutMs }, (error, stdout, stderr) => {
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

/** 트리 하나에 한 빌드만 돌게 잠근다. 다른 vitest 작업자 프로세스도 같은 디렉터리를 본다. */
async function withTreeLock<T>(root: string, work: () => Promise<T>): Promise<T> {
  const key = createHash("sha1").update(root).digest("hex").slice(0, 16);
  const lock = join(tmpdir(), `three-js-bucket-build-${key}.lock`);
  const deadline = Date.now() + BUILD_LOCK_WAIT_MS;
  const owner = join(lock, "pid");
  for (;;) {
    try {
      mkdirSync(lock);
      writeFileSync(owner, String(process.pid));
      break;
    } catch {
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

async function startServer(root: string): Promise<{ baseUrl: string; stop(): Promise<void> }> {
  const webRoot = join(root, "apps", "web");
  const nextBin = join(webRoot, "node_modules", "next", "dist", "bin", "next");
  const port = await freePort();
  const baseUrl = `http://127.0.0.1:${port}`;
  const child = spawn(process.execPath, [nextBin, "start", "--port", String(port), "--hostname", "127.0.0.1"], {
    cwd: webRoot,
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
  const stop = async () => {
    stopChild(child);
    for (let i = 0; i < 50 && child.exitCode === null && child.signalCode === null; i += 1) await sleep(100);
    // SIGTERM 뒤 5초에도 살아 있으면 SIGKILL 로 끝낸다.
    stopChild(child, "SIGKILL");
    for (let i = 0; i < 20 && child.exitCode === null && child.signalCode === null; i += 1) await sleep(100);
    process.removeListener("exit", onExit);
    liveChildren.delete(child);
  };
  const deadline = Date.now() + SERVER_READY_MS;
  while (Date.now() < deadline) {
    if (child.exitCode !== null || child.signalCode !== null) {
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
export async function measureMobileLcp(baseUrl: string, path: string, opts: { runs: 5; arm?: RenderArm }): Promise<number[]> {
  const browser = await launchChromium({ webgl: true });
  const values: number[] = [];
  try {
    // 첫 회(i = -1)는 서버를 데우는 회라 값을 버린다. 차가운 서버에서는 LCP 가 늦게 잡혀 0 이 들어간 적이 있다.
    for (let i = -1; i < opts.runs; i += 1) {
      const context = await browser.newContext({ viewport: { width: 412, height: 823 }, deviceScaleFactor: 1.75, isMobile: true, hasTouch: true });
      try {
        if (opts.arm !== undefined) {
          await context.addInitScript((arm: string) => window.sessionStorage.setItem("omikuji:render-arm", arm), opts.arm);
        }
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
