/**
 * TC-010 이 앞 에픽 인수 시험을 자식 vitest 로 한 번 돌리고 JSON 리포트를 읽는 도움 함수다(테스트 계획 TC-010 동작).
 *
 * CIC-0002 와 같은 작업 디렉터리(저장소 뿌리)에서 `corepack pnpm test <경로…> --reporter=json --outputFile.json=<임시 파일>` 을 `spawnSync` 로 돌린다.
 * 자식 환경에서 `GA4_MEASUREMENT_ID`·`ENABLED_LOCALES`·`KAKAO_JS_KEY`·`SEO_GEO_AEO_INDEXING` 을 지운다.
 * 부모 vitest 가 남긴 `VITEST*` 변수도 지우고 일꾼 수 상한(`VITEST_MAX_*`·`VITEST_MIN_*`)만 남긴다(epic-20261104 `child-run.ts` 와 같은 까닭).
 * 경로 목록에 이 에픽 이름이 든 경로가 있으면 던진다. 자기 자신을 다시 돌리지 않으려는 것이다.
 */

import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

/** 저장소 뿌리다. CIC-0002 가 시험을 돌리는 작업 디렉터리와 같다. */
export const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../../..");

/** 자식 실행 시간 제한(10분)이다. TC-010 의 파일 안 시간 제한도 이 값에 기댄다(테스트 계획 4절). */
export const CHILD_TIMEOUT_MS = 10 * 60 * 1000;

const SELF_EPIC = "epic-20261104-i2-redo";
const CLEARED_ENV = ["GA4_MEASUREMENT_ID", "ENABLED_LOCALES", "KAKAO_JS_KEY", "SEO_GEO_AEO_INDEXING"];
const WORKER_LIMIT_ENV = /^VITEST_(MAX|MIN)_(WORKERS|FORKS|THREADS)$/;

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

/**
 * 앞 에픽 인수 시험 디렉터리 가운데 저장소에 있는 것만 낸다. 끝 `/` 를 붙여 `epic-20261104` 거르기가 이 에픽 디렉터리를 함께 고르지 않게 한다.
 * 없는 디렉터리를 넘기면 자식 vitest 가 0건으로 끝날 수 있어 뺀다.
 */
export function priorPaths(epics: readonly string[]): string[] {
  const roots = ["test/acceptance", "integration_test/acceptance"];
  return roots.flatMap((root) => epics.map((epic) => `${root}/${epic}/`)).filter((path) => existsSync(join(REPO_ROOT, path)));
}

/** 경로 목록을 자식 vitest 로 한 번 돌리고 리포트를 읽는다. 단언은 하지 않는다. */
export function runChildTests(paths: readonly string[]): ChildRun {
  const self = paths.filter((path) => path.includes(SELF_EPIC));
  if (self.length > 0) throw new Error(`자식 실행 경로에 ${SELF_EPIC} 가 든 경로가 있다: ${self.join(", ")}`);
  if (paths.length === 0) throw new Error("자식 실행 경로가 비었다");

  const reportPath = join(mkdtempSync(join(tmpdir(), "epic-20261104-i2-redo-child-")), "report.json");
  const env: NodeJS.ProcessEnv = { ...process.env };
  for (const name of CLEARED_ENV) delete env[name];
  for (const name of Object.keys(env)) if (name.startsWith("VITEST") && !WORKER_LIMIT_ENV.test(name)) delete env[name];

  const args = ["pnpm", "test", ...paths, "--reporter=json", `--outputFile.json=${reportPath}`];
  // 시험 시간 제한과 같은 값으로 두면 자식이 끝나기 전에 시험이 시간 초과로 서서 assertion 이 아닌 실패가 된다. 30초 먼저 끊는다.
  const child = spawnSync("corepack", args, { cwd: REPO_ROOT, env, encoding: "utf8", timeout: CHILD_TIMEOUT_MS - 30_000, maxBuffer: 256 * 1024 * 1024 });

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
