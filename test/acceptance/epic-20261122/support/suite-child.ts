/**
 * TC-epic-20261122-009 (나) 가 쓰는 인수 시험 묶음 자식 실행 도우미다.
 *
 * CIC-0002 와 같은 작업 디렉터리(저장소 뿌리)에서 `corepack pnpm test <경로…>` 에 `--exclude`(이 에픽 디렉터리)·`--reporter=json`·`--outputFile.json=<임시 파일>` 을 더해
 * 셸 없이 인자 배열로 `spawnSync` 한다. `--exclude` 값에 따옴표를 넣지 않는다.
 * 환경은 앞 에픽 `child-run.ts` 의 규칙을 따른다: `GA4_MEASUREMENT_ID`·`GLOBAL_LAUNCH`·`ENABLED_LOCALES` 를 지우고,
 * 부모 vitest 가 남긴 `VITEST*` 변수도 지운다(일꾼 수 상한 변수는 남긴다). 여기에 표지 `TYPE_ART_SUITE_CHILD=1` 을 더한다.
 * 이 에픽 디렉터리는 자식에서 뺀다(자기 자신을 다시 돌리지 않는다).
 *
 * 실행이 던지면(스폰 실패·임시 폴더 실패) 예외를 내지 않고 리포트가 없는 `ChildRun` 으로 돌려준다.
 * 호출한 시험이 `assertReportSane` 으로 assertion 실패시키게 하려는 것이다.
 */

import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { REPO_ROOT, type ChildReport, type ChildRun } from "../../../../integration_test/acceptance/epic-20261104/support/child-run";

/** 자식에게 넘기는 표지 변수 이름이다. 이미 있는 프로세스에서는 TC-009 가 (나) 를 건너뛴다. */
export const SUITE_CHILD_MARK = "TYPE_ART_SUITE_CHILD";

/** 자식 실행 시간 제한(19분)이다. 이 TC 의 파일 안 시간 제한(20분)보다 짧게 둔다. */
export const SUITE_CHILD_TIMEOUT_MS = 19 * 60 * 1000;

/** CIC-0002 가 도는 두 인수 시험 루트다. */
export const SUITE_ROOTS = ["test/acceptance", "integration_test/acceptance"] as const;

const CLEARED_ENV = ["GA4_MEASUREMENT_ID", "GLOBAL_LAUNCH", "ENABLED_LOCALES"];
const WORKER_LIMIT_ENV = /^VITEST_(MAX|MIN)_(WORKERS|FORKS|THREADS)$/;

function failedRun(reportPath: string, reason: string): ChildRun {
  return { exitCode: null, reportPath, reportExists: false, report: null, parseError: null, stderrTail: reason };
}

/** 인수 시험 묶음(이 에픽 디렉터리 제외)을 자식 vitest 로 한 번 돌리고 리포트를 읽는다. 단언은 하지 않는다. */
export function runSuiteChild(paths: readonly string[] = SUITE_ROOTS): ChildRun {
  let reportPath = "";
  try {
    reportPath = join(mkdtempSync(join(tmpdir(), "epic-20261122-suite-child-")), "report.json");
    const env: NodeJS.ProcessEnv = { ...process.env };
    for (const name of CLEARED_ENV) delete env[name];
    for (const name of Object.keys(env)) if (name.startsWith("VITEST") && !WORKER_LIMIT_ENV.test(name)) delete env[name];
    env[SUITE_CHILD_MARK] = "1";

    const args = ["pnpm", "test", ...paths, "--exclude", "**/epic-20261122/**", "--reporter=json", `--outputFile.json=${reportPath}`];
    const child = spawnSync("corepack", args, { cwd: REPO_ROOT, env, encoding: "utf8", timeout: SUITE_CHILD_TIMEOUT_MS, maxBuffer: 256 * 1024 * 1024 });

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
  } catch (error) {
    return failedRun(reportPath, `자식 실행을 시작하지 못했다: ${String(error)}`);
  }
}
