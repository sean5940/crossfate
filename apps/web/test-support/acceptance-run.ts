/**
 * 앞 증분 인수 시험 디렉터리를 자식 `corepack pnpm test` 로 한 번 돌리고 디렉터리별로 센다 (ADR-0052 2.1·6절).
 *
 * Node 전용. jsdom 환경에서 부르지 않는다.
 *
 * vitest 는 필터 인자를 파일 경로의 부분 문자열로 견준다. 그래서 필터가 고른 결과를 그대로 세지 않고
 * 리포트의 파일 경로를 `/` 경계로 다시 나눠 디렉터리마다 센다.
 */

import { spawn } from "node:child_process";
import { copyFile, mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { type DeferredEntry, isDeferredName, readDeferred } from "./acceptance-deferred";

export interface AcceptanceDirCount {
  total: number;
  passed: number;
  failed: number;
  skipped: number;
  todo: number;
  failedFiles: number;
  /** 미룸 목록(.planning/epics/*\/deferred-tests.json)이 skip 으로 돌린 시험 수다. skipped 에 넣지 않는다. */
  deferred: number;
}

export interface AcceptanceRunSummary extends AcceptanceDirCount {
  dirs: readonly string[];
  perDir: Readonly<Record<string, AcceptanceDirCount>>;
  failedNames: readonly string[];
  skippedNames: readonly string[];
  deferredNames: readonly string[];
  ignoredFiles: readonly string[];
}

/** 자식 명령에 늘 붙이는 `--exclude` 값이다. 이 에픽의 인수 시험이 자식 실행에 끼어들지 않게 한다. */
export const ACCEPTANCE_SELF_EXCLUDE = "**/acceptance/epic-20261119-i3/**";

/**
 * 에픽 기준 커밋(bbfa4ea6)에서 `runAcceptanceDirs` 로 센 디렉터리별 시험 수다. 디렉터리 수가 이 값보다 줄면
 * 시험을 지운 것이다. 줄이지 않는다.
 */
export const OMIKUJI_ACCEPTANCE_BASELINE: Readonly<Record<string, number>> = {
  "test/acceptance/omikuji-draw-i2": 89,
  "test/acceptance/omikuji-draw-i3": 147,
  "test/acceptance/omikuji-draw-i4": 57,
  "test/acceptance/omikuji-draw-i5": 39,
  "test/acceptance/omikuji-draw": 43,
  "test/acceptance/epic-20261119": 16,
  "test/acceptance/epic-20261119-i2": 17,
  "integration_test/acceptance/omikuji-draw": 34,
};

/** vitest JSON 리포트에서 셈에 쓰는 칸만 적은 모양이다. */
interface AcceptanceJsonReport {
  testResults: readonly {
    name: string;
    status: string;
    assertionResults: readonly { status: string; fullName: string }[];
  }[];
}

function trimSlash(dir: string): string {
  return dir.endsWith("/") ? dir.slice(0, -1) : dir;
}

export function acceptanceFilterArgs(dirs: readonly string[]): string[] {
  return [...dirs.map((dir) => (dir.endsWith("/") ? dir : `${dir}/`)), "--exclude", ACCEPTANCE_SELF_EXCLUDE];
}

/**
 * 파일 경로에 `/` + 디렉터리 + `/` 가 들어 있으면 그 디렉터리의 파일이다. 앞뒤를 `/` 로 묶어
 * `integration_test/acceptance/omikuji-draw` 의 파일이 `test/acceptance/omikuji-draw` 로 잡히지 않는다.
 */
export function acceptanceDirOf(filePath: string, dirs: readonly string[]): string | null {
  const normalized = filePath.replaceAll("\\", "/");
  const matched = dirs.map(trimSlash).filter((dir) => normalized.includes(`/${dir}/`));
  if (matched.length > 1) throw new Error(`${filePath} 가 디렉터리 둘 이상에 맞는다: ${matched.join(", ")}`);
  return matched[0] ?? null;
}

/** 비었거나, 저장소 루트 밖을 가리키거나, 이 에픽의 인수 시험을 품거나, 서로 겹치는 디렉터리가 있으면 던진다. */
export function validateAcceptanceDirs(dirs: readonly string[]): void {
  if (dirs.length === 0) throw new Error("인수 시험 디렉터리가 비었다");
  const keys = dirs.map(trimSlash);
  for (const dir of keys) {
    if (path.isAbsolute(dir) || dir.split("/").includes("..")) throw new Error(`${dir} 는 저장소 루트 밖을 가리킨다`);
    if (dir.includes("acceptance/epic-20261119-i3")) throw new Error(`${dir} 는 이 에픽의 인수 시험을 품는다`);
  }
  keys.forEach((left, i) => {
    keys.forEach((right, j) => {
      if (i !== j && `${right}/`.startsWith(`${left}/`)) throw new Error(`${left} 와 ${right} 가 겹친다`);
    });
  });
}

/**
 * vitest JSON 리포트를 디렉터리별로 센다. `skipped` 는 리포트 상태 `pending`·`skipped` 의 합이고
 * `failedFiles` 는 시험을 하나도 올리지 못하고 실패한 파일 수다. 어느 디렉터리에도 맞지 않는 파일은
 * 셈에서 빼고 저장소 기준 경로를 `ignoredFiles` 에 둔다. 미룸 목록이 skip 으로 돌린 시험은 `skipped` 가 아니라
 * `deferred` 로 센다. 미룬 AC 의 시험은 다음 증분이 다시 켤 때까지 돌지 않는 것이 맞기 때문이다.
 */
export function summarizeAcceptanceReport(
  report: AcceptanceJsonReport,
  dirs: readonly string[],
  repoRoot: string,
  deferredEntries: readonly DeferredEntry[] = readDeferred(repoRoot),
): AcceptanceRunSummary {
  const keys = dirs.map(trimSlash);
  const perDir: Record<string, AcceptanceDirCount> = {};
  const fileCount: Record<string, number> = {};
  for (const key of keys) {
    perDir[key] = { total: 0, passed: 0, failed: 0, skipped: 0, todo: 0, failedFiles: 0, deferred: 0 };
    fileCount[key] = 0;
  }
  const failedNames: string[] = [];
  const skippedNames: string[] = [];
  const deferredNames: string[] = [];
  const ignoredFiles: string[] = [];

  for (const file of report.testResults) {
    const relative = path.relative(repoRoot, file.name).replaceAll("\\", "/");
    // 저장소 루트 기준 경로로 견줘 워크트리 절대 경로가 키와 우연히 맞지 않게 한다.
    const dir = acceptanceDirOf(`/${relative}`, keys);
    if (dir === null) {
      ignoredFiles.push(relative);
      continue;
    }
    const count = perDir[dir] as AcceptanceDirCount;
    fileCount[dir] = (fileCount[dir] ?? 0) + 1;
    if (file.status === "failed" && file.assertionResults.length === 0) count.failedFiles += 1;
    for (const assertion of file.assertionResults) {
      count.total += 1;
      if (assertion.status === "passed") count.passed += 1;
      else if (assertion.status === "failed") {
        count.failed += 1;
        failedNames.push(assertion.fullName);
      } else if ((assertion.status === "pending" || assertion.status === "skipped") && isDeferredName(assertion.fullName, deferredEntries)) {
        count.deferred += 1;
        deferredNames.push(assertion.fullName);
      } else if (assertion.status === "pending" || assertion.status === "skipped") {
        count.skipped += 1;
        skippedNames.push(assertion.fullName);
      } else if (assertion.status === "todo") count.todo += 1;
      else throw new Error(`${relative} 의 시험 상태 ${assertion.status} 를 셀 수 없다`);
    }
  }

  const empty = keys.filter((key) => fileCount[key] === 0);
  if (empty.length > 0) throw new Error(`시험 파일이 하나도 귀속되지 않은 디렉터리가 있다: ${empty.join(", ")}`);

  const sum = (field: keyof AcceptanceDirCount) => keys.reduce((acc, key) => acc + (perDir[key] as AcceptanceDirCount)[field], 0);
  return {
    total: sum("total"),
    passed: sum("passed"),
    failed: sum("failed"),
    skipped: sum("skipped"),
    todo: sum("todo"),
    failedFiles: sum("failedFiles"),
    deferred: sum("deferred"),
    dirs: keys,
    perDir,
    failedNames,
    skippedNames,
    deferredNames,
    ignoredFiles,
  };
}

/**
 * 저장소 루트에서 `corepack pnpm test <디렉터리/…> --exclude … --reporter=json` 을 자식 프로세스로 한 번 돌리고
 * 리포트를 디렉터리별로 센다. 자식의 종료 코드로 던지지 않고 숫자로 돌려준다.
 * `keepReportAt` 을 주면 임시 폴더를 지우기 전에 원본 리포트를 그 경로에 복사한다.
 */
export async function runAcceptanceDirs(
  dirs: readonly string[],
  opts: { timeoutMs?: number; keepReportAt?: string } = {},
): Promise<AcceptanceRunSummary> {
  if (process.env.OMIKUJI_NESTED_RUN !== undefined) throw new Error("자식 인수 실행 안에서 다시 자식을 띄우지 않는다");
  validateAcceptanceDirs(dirs);
  const repoRoot = fileURLToPath(new URL("../../../", import.meta.url));
  const timeoutMs = opts.timeoutMs ?? 600_000;
  const env: NodeJS.ProcessEnv = { ...process.env, OMIKUJI_NESTED_RUN: "1" };
  for (const key of Object.keys(env)) {
    if (key.startsWith("VITEST")) delete env[key];
  }

  const workDir = await mkdtemp(path.join(tmpdir(), "omikuji-acceptance-"));
  const reportPath = path.join(workDir, "report.json");
  try {
    const stderr = await new Promise<string>((resolve, reject) => {
      const child = spawn(
        "corepack",
        ["pnpm", "test", ...acceptanceFilterArgs(dirs), "--reporter=json", `--outputFile.json=${reportPath}`],
        { cwd: repoRoot, env, stdio: ["ignore", "ignore", "pipe"] },
      );
      let errText = "";
      child.stderr.on("data", (chunk: Buffer) => {
        errText = (errText + chunk.toString()).slice(-4000);
      });
      const timer = setTimeout(() => {
        child.kill("SIGKILL");
        reject(new Error(`인수 시험 자식 실행이 ${timeoutMs}ms 를 넘겼다`));
      }, timeoutMs);
      child.on("error", (error) => {
        clearTimeout(timer);
        reject(error);
      });
      child.on("close", () => {
        clearTimeout(timer);
        resolve(errText);
      });
    });
    let raw: string;
    try {
      raw = await readFile(reportPath, "utf8");
    } catch {
      throw new Error(`인수 시험 리포트가 없다. 자식 stderr 끝:\n${stderr.slice(-1000)}`);
    }
    if (opts.keepReportAt !== undefined) await copyFile(reportPath, opts.keepReportAt);
    return summarizeAcceptanceReport(JSON.parse(raw) as AcceptanceJsonReport, dirs, repoRoot);
  } finally {
    await rm(workDir, { recursive: true, force: true });
  }
}
