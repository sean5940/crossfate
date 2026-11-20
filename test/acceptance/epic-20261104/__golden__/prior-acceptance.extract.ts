// @vitest-environment node
/**
 * 골든 `prior-acceptance-inventory.json` 을 뽑는다(TC-epic-20261104-034, TASK-21).
 *
 * 출처 커밋(epic root 가 갈라진 main 커밋)으로 연 일회 worktree 에 이 파일과 `vitest.extract.config.ts` 를 같은 자리로 옮기고 거기서
 *   corepack pnpm exec vitest run --config test/acceptance/epic-20261104/__golden__/vitest.extract.config.ts prior-acceptance
 * 를 부른다. 작업 디렉터리에서 `corepack pnpm test <PRIOR_PATHS> --reporter=json --outputFile.json=<임시 파일>` 를 자식으로 돌리고
 * 리포트의 파일마다 통과한 시험 이름 앞머리 TC ID 집합·skip 과 todo 수·시험 수를 같은 디렉터리의 골든에 쓴다.
 * 그 커밋에 이미 있는 것만 읽는다(자식 실행 결과와 시험 파일 글). CI 는 이 파일을 돌리지 않고 커밋된 골든만 읽는다.
 *
 * `legal_list` 는 open-to-unlock 테스트 계획을 워커가 읽지 못해 계획과 대조하지 않았다.
 * open-to-unlock 인수 시험 파일 가운데 법정 문장 목록 상수(`OPEN_STEP_`)나 「법정」 을 글에 담은 파일의 통과 TC ID 로 채운다.
 */

import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { expect, it } from "vitest";

/** 자식 실행에 넘기는 앞 에픽 시험 경로다. `epic-20261104` 가 든 경로는 넣지 않는다. */
const PRIOR_PATHS = [
  "test/acceptance/epic-20261102",
  "integration_test/acceptance/epic-20261102",
  "test/acceptance/result-expectation-gap",
  "integration_test/acceptance/result-expectation-gap",
  "test/acceptance/fortune-calendar",
  "integration_test/acceptance/fortune-calendar",
  "test/acceptance/open-to-unlock",
  "integration_test/acceptance/open-to-unlock",
  "test/acceptance/e2-e3-54-23",
  "integration_test/acceptance/e2-e3-54-23",
  // smoke 문자열을 단언하는 시험
  "scripts/smoke-lib.test.mjs",
  "integration_test/acceptance/seo-geo-aeo/english-smoke-targets.test.ts",
  // ADR-0019 결과 문장 골든·문체 시험
  "apps/web/server/results/__tests__/selection-golden.test.ts",
  "apps/web/server/results/__tests__/korean-style.test.ts",
];

const TC_HEAD = /^TC-[a-z0-9-]+-[0-9]{3}/;
const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "../../../..");
const OUT = join(HERE, "prior-acceptance-inventory.json");

type Assertion = { title: string; status: string };
type Report = { numTotalTests: number; numFailedTests: number; testResults: { name: string; assertionResults: Assertion[] }[] };

it("prior-acceptance-inventory.json 을 뽑는다", () => {
  const reportPath = join(mkdtempSync(join(tmpdir(), "prior-acceptance-")), "report.json");
  const env: NodeJS.ProcessEnv = { ...process.env };
  for (const name of ["GA4_MEASUREMENT_ID", "GLOBAL_LAUNCH", "ENABLED_LOCALES"]) delete env[name];
  // 일꾼 수 상한(VITEST_MAX_*·VITEST_MIN_*)은 남긴다. 지우면 자식 vitest 가 코어 수만큼 일꾼을 띄운다.
  for (const name of Object.keys(env)) if (name.startsWith("VITEST") && !/^VITEST_(MAX|MIN)_(WORKERS|FORKS|THREADS)$/.test(name)) delete env[name];

  const child = spawnSync("corepack", ["pnpm", "test", ...PRIOR_PATHS, "--reporter=json", `--outputFile.json=${reportPath}`], {
    cwd: ROOT,
    env,
    encoding: "utf8",
    timeout: 10 * 60 * 1000,
    maxBuffer: 256 * 1024 * 1024,
  });
  const report = JSON.parse(readFileSync(reportPath, "utf8")) as Report;
  // 실패가 있는 실행에서 뽑으면 tc_ids 가 줄어든 골든이 조용히 생긴다. 그때는 쓰지 않고 멈춘다(사람 대기).
  expect(report.numFailedTests, "출처 커밋 실행의 numFailedTests").toBe(0);
  expect(child.status, "출처 커밋 실행의 자식 종료 코드").toBe(0);

  const files: Record<string, { tc_ids: string[]; skipped: number; total: number }> = {};
  const legal: { tc_id: string; file: string }[] = [];
  for (const result of report.testResults) {
    const file = relative(ROOT, result.name);
    const passed = new Set<string>();
    let skipped = 0;
    for (const assertion of result.assertionResults) {
      if (assertion.status === "passed") {
        const head = TC_HEAD.exec(assertion.title);
        if (head) passed.add(head[0]);
      } else if (assertion.status === "pending" || assertion.status === "skipped" || assertion.status === "todo") {
        skipped += 1;
      }
    }
    const ids = [...passed].sort();
    files[file] = { tc_ids: ids, skipped, total: result.assertionResults.length };
    if (file.includes("open-to-unlock") && /OPEN_STEP_|법정/.test(readFileSync(result.name, "utf8"))) {
      for (const id of ids) legal.push({ tc_id: id, file });
    }
  }

  const sourceCommit = spawnSync("git", ["rev-parse", "HEAD"], { cwd: ROOT, encoding: "utf8" }).stdout.trim();
  const golden = {
    source_commit: sourceCommit,
    extracted_by:
      "corepack pnpm exec vitest run --config test/acceptance/epic-20261104/__golden__/vitest.extract.config.ts prior-acceptance (출처 커밋 일회 worktree 에 이 추출 파일과 설정을 옮겨 돌림)",
    note: "legal_list 는 open-to-unlock 테스트 계획과 대조하지 않았다. open-to-unlock 인수 시험 가운데 OPEN_STEP_ 상수나 「법정」 을 글에 담은 파일의 통과 TC ID 다.",
    child_exit_code: child.status,
    numTotalTests: report.numTotalTests,
    numFailedTests: report.numFailedTests,
    paths: PRIOR_PATHS,
    files: Object.fromEntries(Object.entries(files).sort(([a], [b]) => a.localeCompare(b))),
    legal_list: legal,
  };
  writeFileSync(OUT, `${JSON.stringify(golden, null, 2)}\n`);
  expect(Object.keys(files).length, "리포트 파일 수").toBeGreaterThan(0);
}, 15 * 60 * 1000);
