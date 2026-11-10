// @vitest-environment node
/**
 * TASK-4 의 TC-010: 기준 시각을 고정해 두고 돌던 기존 시험이 기준 시각을 인자로 받는 코드에서도 통과한다.
 *
 * 골든 `fixed-reference-tests.json` 은 기준 커밋에서 고정 기준 시각(`constant`)이나 날짜 `2026-09-06` 을 담던 시험 파일 목록이다.
 * 그 파일들은 이 베이스에도 있고 소스는 `constant` 를 더 쓰지 않는다. 목록의 모든 파일을 자식 vitest 한 프로세스로 돌려
 * 실패가 0건이고 파일마다 통과한 시험이 하나 이상인지 본다. 자식은 새 프로세스라 부모 시험에 영향을 주지 않는다(`support/child-vitest.ts`).
 * 기대 결과는 baseline green 이다.
 */

import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { beforeEach, describe, expect, it, vi } from "vitest";

import axesKeys from "../../../test/acceptance/e2-e3-54-23/__golden__/axes-keys.json";
import golden from "../../../test/acceptance/e2-e3-54-23/__golden__/fixed-reference-tests.json";

import { runVitestFiles } from "./support/child-vitest";
import { assertGoldenHead, once } from "./support/headers";

const CHILD_TIMEOUT_MS = 600_000;

vi.setConfig({ testTimeout: CHILD_TIMEOUT_MS, hookTimeout: CHILD_TIMEOUT_MS });

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const SAMPLE_CONSTANT_NAME = "REFERENCE_TIME_2026_09_06";

const headers = once(() => {
  assertGoldenHead("fixed-reference-tests.json", golden);
  expect(golden.source_commit, "다른 골든과 같은 기준 커밋").toBe(axesKeys.source_commit);
  expect(golden.constant.length, "constant 가 빈 글이 아니다").toBeGreaterThan(0);
  expect(golden.files.length, "files 가 비어 있지 않다").toBeGreaterThan(0);
});

beforeEach(() => headers());

describe("TASK-4 기존 시험", () => {
  it("TC-e2-e3-54-23-010 기준 시각을 고정하던 기존 시험 파일이 모두 있고 자식 vitest 로 돌리면 실패 없이 통과한다", () => {
    const missing = golden.files.filter((file) => !existsSync(resolve(REPO_ROOT, file)));
    const present = golden.files.filter((file) => !missing.includes(file));
    expect(missing, "골든 목록에 있는데 이 베이스에 없는 시험 파일").toEqual([]);

    const sources = present.map((file) => ({ file, text: readFileSync(resolve(REPO_ROOT, file), "utf8") }));
    expect(
      sources.filter(({ text }) => text.includes(golden.constant)).map(({ file }) => file),
      `${golden.constant} 를 아직 담은 시험 파일`,
    ).toEqual([]);
    expect(
      sources.filter(({ text }) => text.includes(SAMPLE_CONSTANT_NAME)).length,
      `${SAMPLE_CONSTANT_NAME} 를 담은 시험 파일 수`,
    ).toBeGreaterThanOrEqual(1);

    const run = runVitestFiles({ files: present, timeoutMs: CHILD_TIMEOUT_MS });
    expect(run.report, `자식 vitest 가 리포트를 못 썼다 (종료 코드 ${String(run.status)})\n${run.outputTail}`).not.toBeNull();
    const report = run.report;
    if (report === null) return;

    const problems: string[] = [];
    let passedFiles = 0;
    for (const file of present) {
      const result = report.testResults.find((entry) => entry.name.endsWith(`/${file}`));
      const passed = result?.assertionResults.filter((test) => test.status === "passed") ?? [];
      if (passed.length >= 1) passedFiles += 1;
      else problems.push(`${file}: 통과한 시험이 없다 (${result === undefined ? "자식이 돌지 않은 파일" : result.status}) ${result?.message ?? ""}`.trim());
      for (const test of result?.assertionResults.filter((entry) => entry.status === "failed") ?? []) {
        problems.push(`${file} > ${test.fullName}: ${(test.failureMessages[0] ?? "").slice(0, 300)}`);
      }
    }

    console.log(`TC-010 자식 vitest 파일 ${passedFiles}개 통과 ${report.numPassedTests}건 실패 ${report.numFailedTests}건`);

    expect(problems, "자식 vitest 에서 실패했거나 통과 시험이 없는 파일").toEqual([]);
    expect(report.numFailedTests, "자식 vitest 실패 시험 수").toBe(0);
    expect(passedFiles, "통과한 파일 수").toBe(present.length);
  });
});
