/**
 * 테스트 계획 1절 「시험 자식 실행」 도움 함수다(TC-epic-20261104-017·034).
 *
 * CIC-0002 와 같은 작업 디렉터리(저장소 뿌리)에서 `corepack pnpm test <경로…> --reporter=json --outputFile.json=<임시 파일>` 을
 * `spawnSync` 로 돌리고 그 JSON 리포트를 읽는다. 이름 거르기가 있으면 `-t <정규식>` 을 더한다.
 * 자식 환경에서 `GA4_MEASUREMENT_ID`·`GLOBAL_LAUNCH`·`ENABLED_LOCALES` 를 지운다.
 * 부모 vitest 가 남긴 `VITEST*` 변수도 지운다(자식 vitest 가 자기를 작업자 프로세스로 오인하지 않게).
 * 일꾼 수 상한(`VITEST_MAX_*`·`VITEST_MIN_*`)만 남긴다.
 * 경로 목록에 `epic-20261104` 가 든 경로가 있으면 던진다(자기 자신을 다시 돌리지 않는다).
 *
 * 읽은 리포트마다 거짓 통과를 막는 단언(`assertReportSane`)을 먼저 건다:
 * 임시 파일이 있고 JSON 으로 읽힌다, `numTotalTests` 가 1 이상이다,
 * `numFailedTests`·`numPassedTests`·`numPendingTests`·`numTodoTests` 가 `testResults[].assertionResults[].status` 를 센 값과 같다,
 * 자식 종료 코드가 0 인 것과 `numFailedTests` 가 0 인 것이 같은 참·거짓이다.
 */

import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { expect } from "vitest";

/** 저장소 뿌리다. CIC-0002 가 시험을 돌리는 작업 디렉터리와 같다. */
export const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../../..");

/** 자식 실행 시간 제한(10분)이다. 이 TC 들은 파일 안 시간 제한도 이 값으로 둔다. */
export const CHILD_TIMEOUT_MS = 10 * 60 * 1000;

export type ChildAssertion = { title: string; fullName?: string; status: string; failureMessages?: string[] };
export type ChildFileResult = { name: string; status?: string; message?: string; assertionResults: ChildAssertion[] };
export type ChildReport = {
  numTotalTests: number;
  numFailedTests: number;
  numPassedTests: number;
  numPendingTests: number;
  numTodoTests: number;
  testResults: ChildFileResult[];
};

export type ChildRun = {
  exitCode: number | null;
  reportPath: string;
  reportExists: boolean;
  report: ChildReport | null;
  parseError: string | null;
  stderrTail: string;
};

const CLEARED_ENV = ["GA4_MEASUREMENT_ID", "GLOBAL_LAUNCH", "ENABLED_LOCALES"];

/**
 * 일꾼 수 상한 변수다. 이 변수는 지우지 않고 자식에게 넘긴다.
 * 지우면 자식 vitest 가 코어 수만큼 일꾼을 띄운다. 2026-11-20 부모가 일꾼 2개로 묶인 실행에서 자식이 7개를 띄웠다.
 */
const WORKER_LIMIT_ENV = /^VITEST_(MAX|MIN)_(WORKERS|FORKS|THREADS)$/;

/** 경로 목록을 자식 vitest 로 한 번 돌리고 리포트를 읽는다. 단언은 하지 않는다. */
export function runChildTests(paths: readonly string[], opts: { namePattern?: string } = {}): ChildRun {
  const self = paths.filter((path) => path.includes("epic-20261104"));
  if (self.length > 0) throw new Error(`자식 실행 경로에 epic-20261104 가 든 경로가 있다: ${self.join(", ")}`);
  if (paths.length === 0) throw new Error("자식 실행 경로가 비었다");

  const reportPath = join(mkdtempSync(join(tmpdir(), "epic-20261104-child-")), "report.json");
  const env: NodeJS.ProcessEnv = { ...process.env };
  for (const name of CLEARED_ENV) delete env[name];
  for (const name of Object.keys(env)) if (name.startsWith("VITEST") && !WORKER_LIMIT_ENV.test(name)) delete env[name];

  const args = ["pnpm", "test", ...paths, "--reporter=json", `--outputFile.json=${reportPath}`];
  if (opts.namePattern !== undefined) args.push("-t", opts.namePattern);
  const child = spawnSync("corepack", args, { cwd: REPO_ROOT, env, encoding: "utf8", timeout: CHILD_TIMEOUT_MS, maxBuffer: 256 * 1024 * 1024 });

  const reportExists = existsSync(reportPath);
  let report: ChildReport | null = null;
  let parseError: string | null = null;
  if (reportExists) {
    try {
      report = JSON.parse(readFileSync(reportPath, "utf8")) as ChildReport;
    } catch (error) {
      parseError = String(error);
    }
  }
  const stderr = `${child.stderr ?? ""}${child.error ? `\n${String(child.error)}` : ""}`;
  return { exitCode: child.status, reportPath, reportExists, report, parseError, stderrTail: stderr.slice(-2000) };
}

/** 리포트 파일 경로를 저장소 뿌리 기준 상대 경로로 낸다. */
export function repoRelative(file: string): string {
  return relative(REPO_ROOT, file);
}

/** 거짓 통과를 막는 단언을 걸고 리포트를 낸다. */
export function assertReportSane(run: ChildRun, what: string): ChildReport {
  expect(run.reportExists, `${what} 자식 리포트 파일이 있다(${run.reportPath}) ${run.stderrTail}`).toBe(true);
  expect(run.parseError, `${what} 자식 리포트가 JSON 으로 읽힌다`).toBeNull();
  const report = run.report;
  expect(report, `${what} 자식 리포트`).not.toBeNull();
  if (report === null) throw new Error("리포트가 없다");

  expect(report.numTotalTests, `${what} numTotalTests`).toBeGreaterThanOrEqual(1);
  const counted = { failed: 0, passed: 0, pending: 0, todo: 0 };
  for (const file of report.testResults) {
    for (const assertion of file.assertionResults) {
      if (assertion.status === "failed") counted.failed += 1;
      else if (assertion.status === "passed") counted.passed += 1;
      else if (assertion.status === "pending" || assertion.status === "skipped") counted.pending += 1;
      else if (assertion.status === "todo") counted.todo += 1;
    }
  }
  expect(
    { failed: report.numFailedTests, passed: report.numPassedTests, pending: report.numPendingTests, todo: report.numTodoTests },
    `${what} 리포트 머리 수가 시험별 status 를 센 값과 같다`,
  ).toEqual(counted);
  // 파일 수준 실패(import 오류·미처리 예외)는 시험 줄이 0건이라 아래 대조로만 드러난다. 원인을 메시지에 함께 싣는다.
  const fileFailures = report.testResults
    .filter((file) => file.status === "failed" && file.message)
    .map((file) => `${repoRelative(file.name)}: ${String(file.message).slice(0, 300)}`)
    .join(" | ");
  expect(
    run.exitCode === 0,
    `${what} 자식 종료 코드(${run.exitCode})가 0 인 것과 numFailedTests(${report.numFailedTests})가 0 인 것이 같다 ${fileFailures} ${run.stderrTail}`,
  ).toBe(report.numFailedTests === 0);
  return report;
}
