// @vitest-environment node
import { describe, expect, it } from "vitest";

import { summarizeAcceptanceReport, validateAcceptanceDirs } from "@/test-support/acceptance-run";

const ROOT = "/r";

function file(relative: string, statuses: readonly string[], status = "passed") {
  return {
    name: `${ROOT}/${relative}`,
    status,
    assertionResults: statuses.map((s, i) => ({ status: s, fullName: `${relative} 시험 ${i + 1}` })),
  };
}

describe("인수 시험 리포트 셈", () => {
  it("이름 앞머리가 같은 두 디렉터리의 파일은 각자 자기 디렉터리에서만 센다", () => {
    const dirs = [
      "test/acceptance/epic-20261119",
      "test/acceptance/epic-20261119-i2/",
      "test/acceptance/omikuji-draw",
      "integration_test/acceptance/omikuji-draw",
    ];
    const summary = summarizeAcceptanceReport(
      {
        testResults: [
          file("test/acceptance/epic-20261119/a.test.ts", ["passed"]),
          file("test/acceptance/epic-20261119-i2/b.test.ts", ["passed", "passed"]),
          file("test/acceptance/omikuji-draw/c.test.ts", ["passed", "passed", "passed"]),
          file("integration_test/acceptance/omikuji-draw/d.test.ts", ["passed", "passed", "passed", "passed"]),
        ],
      },
      dirs,
      ROOT,
    );
    expect(Object.keys(summary.perDir)).toEqual([
      "test/acceptance/epic-20261119",
      "test/acceptance/epic-20261119-i2",
      "test/acceptance/omikuji-draw",
      "integration_test/acceptance/omikuji-draw",
    ]);
    expect(Object.values(summary.perDir).map((count) => count.total)).toEqual([1, 2, 3, 4]);
  });

  it("상태마다 칸을 나눠 세고 시험 없이 실패한 파일만 로딩 실패로 센다", () => {
    const summary = summarizeAcceptanceReport(
      {
        testResults: [
          file("test/acceptance/omikuji-draw/a.test.ts", ["passed", "failed", "pending", "skipped", "todo"], "failed"),
          file("test/acceptance/omikuji-draw/broken.test.ts", [], "failed"),
        ],
      },
      ["test/acceptance/omikuji-draw"],
      ROOT,
    );
    expect(summary.perDir["test/acceptance/omikuji-draw"]).toEqual({
      total: 5,
      passed: 1,
      failed: 1,
      skipped: 2,
      todo: 1,
      failedFiles: 1,
      deferred: 0,
    });
    expect(summary.failedNames).toEqual(["test/acceptance/omikuji-draw/a.test.ts 시험 2"]);
    expect(summary.skippedNames).toEqual([
      "test/acceptance/omikuji-draw/a.test.ts 시험 3",
      "test/acceptance/omikuji-draw/a.test.ts 시험 4",
    ]);
  });

  it("미룸 목록의 TC 가 든 skip 시험은 skipped 가 아니라 deferred 로 센다", () => {
    const entry = {
      epic: "e",
      ac: "AC-e-001",
      tc: "TC-e-001",
      file: null,
      name: "TC-e-001",
      reason: "timebox",
      next_increment: null,
      cleanup: "s7",
      added: "2026-12-14",
    };
    const summary = summarizeAcceptanceReport(
      {
        testResults: [
          {
            name: `${ROOT}/test/acceptance/e/a.test.ts`,
            status: "passed",
            assertionResults: [
              { status: "skipped", fullName: "묶음 TC-e-001 미룬 시험" },
              { status: "skipped", fullName: "묶음 TC-e-0011 다른 시험" },
              { status: "passed", fullName: "묶음 TC-e-002 통과" },
            ],
          },
        ],
      },
      ["test/acceptance/e"],
      ROOT,
      [entry],
    );
    expect(summary.deferred).toBe(1);
    expect(summary.skipped).toBe(1);
    expect(summary.deferredNames).toEqual(["묶음 TC-e-001 미룬 시험"]);
    expect(summary.skippedNames).toEqual(["묶음 TC-e-0011 다른 시험"]);
  });

  it("어느 디렉터리에도 맞지 않는 파일은 셈에서 빠지고 이름만 남는다", () => {
    const summary = summarizeAcceptanceReport(
      {
        testResults: [
          file("test/acceptance/omikuji-draw/a.test.ts", ["passed"]),
          file("integration_test/acceptance/omikuji-draw/x.test.ts", ["failed", "failed"], "failed"),
        ],
      },
      ["test/acceptance/omikuji-draw"],
      ROOT,
    );
    expect(summary.total).toBe(1);
    expect(summary.failed).toBe(0);
    expect(summary.ignoredFiles).toEqual(["integration_test/acceptance/omikuji-draw/x.test.ts"]);
  });

  it("시험 파일이 하나도 귀속되지 않은 디렉터리가 있으면 던진다", () => {
    expect(() =>
      summarizeAcceptanceReport(
        { testResults: [file("test/acceptance/omikuji-draw/a.test.ts", ["passed"])] },
        ["test/acceptance/omikuji-draw", "test/acceptance/omikuji-draw-i2"],
        ROOT,
      ),
    ).toThrow("test/acceptance/omikuji-draw-i2");
  });

  it("셀 수 없는 시험 상태가 리포트에 있으면 던진다", () => {
    expect(() =>
      summarizeAcceptanceReport(
        { testResults: [file("test/acceptance/omikuji-draw/a.test.ts", ["disabled"])] },
        ["test/acceptance/omikuji-draw"],
        ROOT,
      ),
    ).toThrow("disabled");
  });
});

describe("인수 시험 디렉터리 목록 확인", () => {
  it("빈 목록은 던진다", () => {
    expect(() => validateAcceptanceDirs([])).toThrow();
  });

  it("저장소 루트 밖을 가리키는 디렉터리는 던진다", () => {
    expect(() => validateAcceptanceDirs(["../test/acceptance/omikuji-draw"])).toThrow("밖");
    expect(() => validateAcceptanceDirs(["/r/test/acceptance/omikuji-draw"])).toThrow("밖");
  });

  it("이 에픽의 인수 시험 디렉터리를 넣으면 던진다", () => {
    expect(() => validateAcceptanceDirs(["test/acceptance/epic-20261119-i3"])).toThrow("이 에픽");
  });

  it("한 디렉터리가 다른 디렉터리의 하위이면 던지고 이름 앞머리만 같으면 통과한다", () => {
    expect(() => validateAcceptanceDirs(["test/acceptance", "test/acceptance/omikuji-draw"])).toThrow("겹친다");
    expect(() => validateAcceptanceDirs(["test/acceptance/omikuji-draw/", "test/acceptance/omikuji-draw"])).toThrow("겹친다");
    expect(() => validateAcceptanceDirs(["test/acceptance/omikuji-draw", "test/acceptance/omikuji-draw-i2"])).not.toThrow();
  });
});
