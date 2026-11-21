/**
 * 시험 파일 여럿을 자식 vitest 한 프로세스로 돌려 JSON 리포트를 돌려주는 실행기다.
 *
 * `tz-runner.ts` 와 같은 꼴이다. 부모 워커가 심은 `VITEST*` 값을 지워 자식이 새 실행으로 돌게 하고 `--config` 는 주지 않는다
 * (저장소 루트 설정을 그대로 읽는다). 시험이 `TZ` 에 기대는지 보는 실행이 아니므로 `TZ` 는 주지 않고 부모 값도 지운다.
 * 리포트가 없으면 던지지 않고 `report: null` 과 출력 끝 2KB 를 돌려준다. 시험 쪽이 `expect` 로 실패시켜 TypeError 와 구분한다.
 */

import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../../..");
const VITEST_CLI = join(dirname(createRequire(import.meta.url).resolve("vitest/package.json")), "vitest.mjs");

export interface ChildAssertion {
  fullName: string;
  status: string;
  failureMessages: string[];
}

export interface ChildFileResult {
  /** 절대 경로다. 저장소 기준 경로와는 `endsWith` 로 견준다. */
  name: string;
  status: string;
  message?: string;
  assertionResults: ChildAssertion[];
}

export interface ChildVitestReport {
  numFailedTests: number;
  numPassedTests: number;
  numTotalTests: number;
  testResults: ChildFileResult[];
}

export interface ChildVitestRun {
  /** 자식 종료 코드다. 시간 제한으로 끝나면 `null` 이다. */
  status: number | null;
  /** JSON 리포트다. 자식이 리포트를 쓰기 전에 끝나면 `null` 이다. */
  report: ChildVitestReport | null;
  /** 출력 끝 2KB 다. 리포트가 없을 때 원인을 보이려고 담는다. */
  outputTail: string;
}

export interface RunVitestFilesOptions {
  /** 저장소 루트 기준 시험 파일 경로다. 파일마다 위치 인자 하나로 넘긴다. */
  files: readonly string[];
  /** 자식 프로세스 시간 제한(ms)이다. */
  timeoutMs: number;
}

function childEnv(): NodeJS.ProcessEnv {
  const env: NodeJS.ProcessEnv = { ...process.env, NO_COLOR: "1" };
  for (const key of Object.keys(env)) {
    // 일꾼 수 상한(VITEST_MAX_*·VITEST_MIN_*)은 남긴다. 지우면 자식 vitest 가 코어 수만큼 일꾼을 띄운다.
    if (key.startsWith("VITEST") && !/^VITEST_(MAX|MIN)_(WORKERS|FORKS|THREADS)$/.test(key)) delete env[key];
  }
  delete env.TZ;
  return env;
}

/** `files` 를 자식 vitest 하나로 돌린다. 자식이 실패해도 던지지 않는다. */
export function runVitestFiles({ files, timeoutMs }: RunVitestFilesOptions): ChildVitestRun {
  const dir = mkdtempSync(join(tmpdir(), "child-vitest-"));
  const outFile = join(dir, "report.json");
  try {
    const result = spawnSync(
      process.execPath,
      // 위치 인자는 경로 부분 문자열 필터라 메인 체크아웃의 `.worktrees/` 사본까지 잡지 않게 뺀다.
      // 자식은 루트 설정을 이어받아 시험 제한이 기본 5초라, 부하가 걸리면 기존 시험이 시간 초과로 거짓 실패한다. 30초로 늘린다.
      [VITEST_CLI, "run", "--root", REPO_ROOT, "--exclude", ".worktrees/**", "--exclude", "**/node_modules/**", "--testTimeout=30000", "--reporter=json", `--outputFile=${outFile}`, ...files],
      { cwd: REPO_ROOT, env: childEnv(), timeout: timeoutMs, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 },
    );
    const outputTail = `${result.stdout ?? ""}${result.stderr ?? ""}`.slice(-2048);
    const report = existsSync(outFile) ? (JSON.parse(readFileSync(outFile, "utf8")) as ChildVitestReport) : null;
    return { status: result.status, report, outputTail };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
