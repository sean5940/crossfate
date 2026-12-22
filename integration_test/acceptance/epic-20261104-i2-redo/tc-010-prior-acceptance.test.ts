// @vitest-environment node
/**
 * 공유 상자 카카오 버튼·초대 제출·초대 화면 HTML 골든을 단언하는 앞 에픽 인수 시험이 모두 통과하는지 본다(TC-010).
 *
 * 앞 에픽 인수 시험 디렉터리를 자식 vitest 로 한 번 돌려 JSON 리포트를 읽는다(`support/child-run.ts`).
 * 거짓 통과를 막는 먼저 단언(리포트가 읽힘, 머리 수와 시험별 status 수가 같음, 종료 코드와 실패 수가 같은 참·거짓, 이 에픽 경로 없음)을 앞에 둔다.
 * 그 뒤 `REQUIRED_TCS` 열의 통과를 본다. 그 밖의 실패는 판정을 가르지 않고 파일 경로와 시험 이름을 출력에 적는다. 자식이 앞 에픽 시험을 다시 돌려 이 TC 에만 시간 제한 600000ms 를 준다.
 */

import { describe, expect, it } from "vitest";

import { CHILD_TIMEOUT_MS, priorPaths, repoRelative, runChildTests, type ChildReport } from "./support/child-run";

const PRIOR_EPICS = ["epic-20261104", "epic-20261115-2", "seo-geo-aeo"] as const;
const TC_HEAD = /^TC-[a-z0-9-]+-[0-9]{3}/;

/** 반드시 통과할 앞 에픽 TC 다(테스트 계획 TC-010 전제). */
const REQUIRED_TCS = [
  // 공유 상자 카카오 버튼
  "TC-epic-20261104-029",
  "TC-epic-20261104-042",
  "TC-epic-20261115-2-002",
  "TC-epic-20261115-2-003",
  // 초대 제출
  "TC-epic-20261104-026",
  "TC-epic-20261104-027",
  "TC-epic-20261104-041",
  "TC-epic-20261104-044",
  "TC-epic-20261104-045",
  // 초대 화면 HTML 골든
  "TC-seo-geo-aeo-010",
] as const;

/** 리포트 머리 수가 시험별 status 를 센 값과 같은지 견줄 수 있게 센다. skipped 는 pending 으로 센다. */
function countStatuses(report: ChildReport): { failed: number; passed: number; pending: number; todo: number } {
  const counted = { failed: 0, passed: 0, pending: 0, todo: 0 };
  for (const file of report.testResults) {
    for (const assertion of file.assertionResults) {
      if (assertion.status === "failed") counted.failed += 1;
      else if (assertion.status === "passed") counted.passed += 1;
      else if (assertion.status === "pending" || assertion.status === "skipped") counted.pending += 1;
      else if (assertion.status === "todo") counted.todo += 1;
    }
  }
  return counted;
}

describe("앞 에픽 인수 시험", () => {
  it(
    "TC-epic-20261104-i2-redo-010 공유 상자 카카오 버튼·초대 제출·초대 화면 HTML 골든을 단언하는 앞 에픽 인수 시험이 모두 통과한다",
    () => {
      const paths = priorPaths(PRIOR_EPICS);
      expect(paths.length, "앞 에픽 인수 시험 경로 수").toBeGreaterThan(0);
      for (const path of paths) expect(path.endsWith("/"), `${path} 끝 /`).toBe(true);

      const run = runChildTests(paths);

      // 거짓 통과를 막는 먼저 단언.
      expect(run.reportExists, `자식 리포트 파일이 있다(${run.reportPath}) ${run.stderrTail}`).toBe(true);
      expect(run.parseError, "자식 리포트가 JSON 으로 읽힌다").toBeNull();
      const report = run.report;
      expect(report, "자식 리포트").not.toBeNull();
      if (report === null) return;
      expect(report.numTotalTests, "numTotalTests").toBeGreaterThanOrEqual(1);
      expect(
        { failed: report.numFailedTests, passed: report.numPassedTests, pending: report.numPendingTests, todo: report.numTodoTests },
        "리포트 머리 수가 시험별 status 를 센 값과 같다",
      ).toEqual(countStatuses(report));
      expect(run.exitCode === 0, `자식 종료 코드(${run.exitCode})가 0 인 것과 numFailedTests(${report.numFailedTests})가 0 인 것이 같다`).toBe(
        report.numFailedTests === 0,
      );
      const files = report.testResults.map((file) => repoRelative(file.name));
      expect(files.filter((file) => file.includes("epic-20261104-i2-redo")), "리포트에 든 이 에픽 시험 파일").toEqual([]);

      // 본 단언.
      const failed = report.testResults.flatMap((file) =>
        file.assertionResults.filter((assertion) => assertion.status === "failed").map((assertion) => `${repoRelative(file.name)} :: ${assertion.title}`),
      );
      const statusById = new Map<string, string[]>();
      for (const file of report.testResults) {
        for (const assertion of file.assertionResults) {
          const head = TC_HEAD.exec(assertion.title)?.[0];
          if (head === undefined) continue;
          statusById.set(head, [...(statusById.get(head) ?? []), assertion.status]);
        }
      }
      const required = Object.fromEntries(
        REQUIRED_TCS.map((id) => {
          const statuses = statusById.get(id) ?? [];
          return [id, statuses.length > 0 && statuses.every((status) => status === "passed") ? "passed" : statuses.length === 0 ? "없음" : statuses.join(",")];
        }),
      );
      // REQUIRED_TCS 밖 실패는 판정을 가르지 않고 출력에만 적는다(테스트 계획 TC-010 관측 결과). 아래 단언이 실패해도 보이게 먼저 적는다.
      const outside = failed.filter((line) => {
        const title = line.slice(line.indexOf(" :: ") + 4);
        const head = TC_HEAD.exec(title)?.[0];
        return head === undefined || !(REQUIRED_TCS as readonly string[]).includes(head);
      });
      console.log(
        outside.length === 0
          ? "REQUIRED_TCS 밖 실패한 앞 에픽 시험: 없음"
          : `REQUIRED_TCS 밖 실패한 앞 에픽 시험 ${outside.length}건:\n${outside.map((line) => `  - ${line}`).join("\n")}`,
      );

      // passed 가 아닌 것만 남겨 견준다. 실패 메시지에 어느 TC 가 왜 걸렸는지 잘리지 않고 나온다.
      const notPassed = Object.fromEntries(Object.entries(required).filter(([, status]) => status !== "passed"));
      expect(notPassed, "REQUIRED_TCS 가운데 앞머리 시험이 없거나 passed 가 아닌 것").toEqual({});
      expect(Object.keys(required), "REQUIRED_TCS 를 모두 셈").toEqual([...REQUIRED_TCS]);
    },
    CHILD_TIMEOUT_MS,
  );
});
