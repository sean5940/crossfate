// @vitest-environment node
/**
 * 앞 에픽 인수 시험 묶음·smoke·결과 문장 골든 시험이 새 판에서 실패 0 인지 본다. 이 파일의 TC 는 034 하나다(`baseline: green`).
 *
 * - 골든 `test/acceptance/epic-20261104/__golden__/prior-acceptance-inventory.json`(TASK-21 이 epic root 가 갈라진 main 커밋에서 뽑음)의
 *   `paths` 를 시험 자식 실행(`support/child-run.ts`)으로 한 번 돌려 리포트를 읽는다.
 * - 리포트의 파일마다 통과한 시험 이름 앞머리 TC ID 집합과 skip·todo 수를 모아 골든과 견준다.
 * - 고친 단언이 무엇을 바꿨는지는 보지 않는다. 그 시험을 고친 task PR 의 검토가 diff 로 본다(테스트 계획 N절 15).
 * - 자식 실행이 앞 에픽 시험을 한 번 더 돌리므로 시간 제한을 10분으로 둔다(테스트 계획 4절).
 */

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { isDeferredName, readDeferred } from "@/test-support/acceptance-deferred";

import { CHILD_TIMEOUT_MS, REPO_ROOT, assertReportSane, repoRelative, runChildTests } from "./support/child-run";

// 시간 상자가 미룬 AC 의 시험(.planning/epics/*/deferred-tests.json)은 자식 실행에서 skip 으로 돈다.
// 그 TC 는 통과 요구와 skip 셈에서 뺀다. 다음 증분이 목록에서 지우면 다시 센다.
const DEFERRED = readDeferred(REPO_ROOT);

const GOLDEN_PATH = join(REPO_ROOT, "test/acceptance/epic-20261104/__golden__/prior-acceptance-inventory.json");
const PRIOR_EPICS = ["epic-20261102", "result-expectation-gap", "fortune-calendar", "open-to-unlock", "e2-e3-54-23"] as const;
const TC_HEAD = /^TC-[a-z0-9-]+-[0-9]{3}/;

type GoldenFile = { tc_ids: string[]; skipped: number; total: number };
type Golden = { source_commit: string; extracted_by: string; paths: string[]; files: Record<string, GoldenFile> };

function readGolden(): Golden {
  expect(existsSync(GOLDEN_PATH), "골든 prior-acceptance-inventory.json 이 있어야 한다").toBe(true);
  return JSON.parse(readFileSync(GOLDEN_PATH, "utf8")) as Golden;
}

describe("앞 에픽 시험 묶음", () => {
  it(
    "TC-epic-20261104-034 앞 에픽 인수 시험 묶음·smoke·결과 문장 골든 시험이 새 판에서 실패 0 이고 골든의 TC 를 모두 통과한다",
    () => {
      const golden = readGolden();
      expect(golden.paths.length, "골든 paths 수").toBeGreaterThan(0);
      for (const epic of PRIOR_EPICS) {
        expect(golden.paths.some((path) => path.includes(epic)), `골든 paths 에 ${epic} 가 든 경로가 있다`).toBe(true);
      }
      expect(golden.paths.filter((path) => path.includes("epic-20261104")), "골든 paths 에 epic-20261104 가 든 경로").toEqual([]);

      const run = runChildTests(golden.paths);
      const report = assertReportSane(run, "앞 에픽 시험 묶음");

      const failed = report.testResults.flatMap((file) =>
        file.assertionResults.filter((assertion) => assertion.status === "failed").map((assertion) => `${repoRelative(file.name)} :: ${assertion.fullName ?? assertion.title}`),
      );
      expect(failed, "실패한 시험(파일 :: 이름)").toEqual([]);
      expect(report.numFailedTests, "numFailedTests").toBe(0);
      expect(run.exitCode, "자식 종료 코드").toBe(0);

      const current = new Map<string, { passed: Set<string>; skipped: number }>();
      for (const file of report.testResults) {
        const passed = new Set<string>();
        let skipped = 0;
        for (const assertion of file.assertionResults) {
          if (assertion.status === "passed") {
            const head = TC_HEAD.exec(assertion.title);
            if (head) passed.add(head[0]);
          } else if ((assertion.status === "pending" || assertion.status === "skipped") && isDeferredName(assertion.fullName ?? assertion.title, DEFERRED)) {
            continue;
          } else if (assertion.status === "pending" || assertion.status === "skipped" || assertion.status === "todo") {
            skipped += 1;
          }
        }
        current.set(repoRelative(file.name), { passed, skipped });
      }

      const missingFiles = Object.keys(golden.files).filter((file) => !current.has(file));
      expect(missingFiles, "골든 파일 가운데 지금 리포트에 없는 파일").toEqual([]);

      const missingIds: string[] = [];
      const moreSkipped: string[] = [];
      for (const [file, expected] of Object.entries(golden.files)) {
        const now = current.get(file);
        if (now === undefined) continue;
        for (const id of expected.tc_ids) if (!now.passed.has(id) && !isDeferredName(id, DEFERRED)) missingIds.push(`${file} :: ${id}`);
        if (now.skipped > expected.skipped) moreSkipped.push(`${file} :: skip·todo ${expected.skipped} → ${now.skipped}`);
      }
      expect(missingIds, "골든 TC ID 가운데 지금 통과 시험 앞머리에 없는 것(파일 :: TC ID)").toEqual([]);
      expect(moreSkipped, "skip·todo 수가 골든보다 는 파일").toEqual([]);
    },
    CHILD_TIMEOUT_MS + 60_000,
  );
});
