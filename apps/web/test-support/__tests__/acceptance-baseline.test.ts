// @vitest-environment node
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { afterAll, beforeAll, describe, expect, it } from "vitest";

import {
  changedAcceptanceTests,
  newAcceptanceFailures,
  parseAcceptanceDiffList,
  type AcceptanceBaselineRed,
  type VitestJsonReport,
} from "../acceptance-baseline";

const REPO_ROOT = fileURLToPath(new URL("../../../..", import.meta.url));

const baseline: AcceptanceBaselineRed = {
  sourceCommit: "0".repeat(40),
  image: `node:22.23.4-bookworm@sha256:${"a".repeat(64)}`,
  failures: ["test/acceptance/old/a.test.ts › 묶음 이미 빨간 시험", "test/acceptance/old/broken.test.ts › (파일 실패)"],
};

const fileAt = (relative: string, status: string, assertions: [string, string][]) => ({
  name: join(REPO_ROOT, relative),
  status,
  assertionResults: assertions.map(([assertionStatus, fullName]) => ({ status: assertionStatus, fullName })),
});

describe("newAcceptanceFailures", () => {
  it("newAcceptanceFailures: 기준 실패에 없는 실패만 낸다", () => {
    const report: VitestJsonReport = {
      testResults: [
        fileAt("test/acceptance/old/a.test.ts", "failed", [
          ["failed", "묶음 이미 빨간 시험"],
          ["failed", "묶음 새로 빨개진 시험"],
        ]),
        fileAt("test/acceptance/new/z.test.ts", "failed", [["failed", "묶음 가 시험"]]),
      ],
    };

    expect(newAcceptanceFailures(baseline, report)).toEqual([
      "test/acceptance/new/z.test.ts › 묶음 가 시험",
      "test/acceptance/old/a.test.ts › 묶음 새로 빨개진 시험",
    ]);
  });

  it("통과·건너뜀과 기준 실패는 세지 않는다", () => {
    const report: VitestJsonReport = {
      testResults: [
        fileAt("test/acceptance/old/a.test.ts", "failed", [
          ["failed", "묶음 이미 빨간 시험"],
          ["passed", "묶음 통과한 시험"],
          ["skipped", "묶음 건너뛴 시험"],
          ["pending", "묶음 보류한 시험"],
          ["todo", "묶음 할 일 시험"],
        ]),
      ],
    };

    expect(newAcceptanceFailures(baseline, report)).toEqual([]);
  });

  it("파일 단위 실패는 (파일 실패) 로 센다", () => {
    const report: VitestJsonReport = {
      testResults: [fileAt("test/acceptance/old/broken.test.ts", "failed", []), fileAt("test/acceptance/old/other.test.ts", "failed", [])],
    };

    expect(newAcceptanceFailures(baseline, report)).toEqual(["test/acceptance/old/other.test.ts › (파일 실패)"]);
  });

  it("실패한 시험 항목이 있는 파일은 (파일 실패) 를 더하지 않는다", () => {
    const report: VitestJsonReport = {
      testResults: [fileAt("test/acceptance/old/other.test.ts", "failed", [["failed", "묶음 시험"]])],
    };

    expect(newAcceptanceFailures(baseline, report)).toEqual(["test/acceptance/old/other.test.ts › 묶음 시험"]);
  });
});

describe("changedAcceptanceTests", () => {
  const dir = mkdtempSync(join(tmpdir(), "acceptance-baseline-"));
  let base = "";
  afterAll(() => rmSync(dir, { recursive: true, force: true }));

  const git = (...args: string[]) =>
    execFileSync("git", ["-c", "user.name=tester", "-c", "user.email=tester@example.com", "-c", "commit.gpgsign=false", ...args], {
      cwd: dir,
      encoding: "utf8",
    }).trim();
  const write = (relative: string, text: string) => {
    mkdirSync(join(dir, relative, ".."), { recursive: true });
    writeFileSync(join(dir, relative), text);
  };

  beforeAll(() => {
    git("init", "-q");
    for (const path of ["test/acceptance/old/a.test.ts", "test/acceptance/old/b.test.ts", "test/acceptance/old/support.ts", "apps/web/x.test.ts"]) {
      write(path, "처음");
    }
    write("test/acceptance/old/moved.test.ts", "이 증분 폴더로 옮길 옛 시험");
    git("add", "-A");
    git("commit", "-q", "-m", "기준");
    base = git("rev-parse", "HEAD");

    write("test/acceptance/old/a.test.ts", "바뀜");
    write("test/acceptance/old/c.test.tsx", "새 파일");
    write("test/acceptance/old/support.ts", "시험이 아닌 파일");
    write("apps/web/x.test.ts", "인수 시험 밖");
    write("integration_test/acceptance/epic-20261116-i4/new.test.ts", "이 증분의 새 시험");
    rmSync(join(dir, "test/acceptance/old/b.test.ts"));
    git("mv", "test/acceptance/old/moved.test.ts", "integration_test/acceptance/epic-20261116-i4/moved.test.ts");
    git("add", "-A");
    git("commit", "-q", "-m", "바꾼 판");
  });

  it("changedAcceptanceTests: B 이후 바뀐 .test.ts·.test.tsx 만 낸다", () => {
    expect(changedAcceptanceTests(base, dir)).toEqual([
      "test/acceptance/old/a.test.ts",
      "test/acceptance/old/b.test.ts",
      "test/acceptance/old/c.test.tsx",
      "test/acceptance/old/moved.test.ts",
    ]);
  });

  it("이 증분 폴더로 옮긴 옛 시험은 옛 경로로 센다", () => {
    const renamed = git("diff", "--name-status", `${base}..HEAD`, "--", "**/acceptance/**");

    expect(renamed).toMatch(/^R100\ttest\/acceptance\/old\/moved\.test\.ts\t/m);
    expect(changedAcceptanceTests(base, dir)).toContain("test/acceptance/old/moved.test.ts");
  });

  it("epic-20261116-i4 아래 새 시험은 뺀다", () => {
    const rawDiff = git("diff", "--name-only", `${base}..HEAD`, "--", "**/acceptance/**");

    expect(rawDiff).toContain("integration_test/acceptance/epic-20261116-i4/new.test.ts");
    expect(changedAcceptanceTests(base, dir)).not.toContain("integration_test/acceptance/epic-20261116-i4/new.test.ts");
  });

  it("B 커밋이 없으면 B 커밋 없음 으로 던진다", () => {
    expect(() => changedAcceptanceTests("1".repeat(40), dir)).toThrow("B 커밋 없음");
  });
});

describe("parseAcceptanceDiffList", () => {
  const HEADER = "| 시험 파일 | 시험 이름 | B 와 달라진 기대값 | 근거 AC |\n| --- | --- | --- | --- |";

  it("parseAcceptanceDiffList: 표 행 네 칸을 읽는다", () => {
    const markdown = [
      "# 기대값 변경 목록",
      "",
      HEADER,
      "| test/acceptance/a.test.ts | 묶음 가 | 길이 7 에서 9 | AC-001 |",
      "| test/acceptance/b.test.tsx | 묶음 나 | 문구가 바뀜 | AC-002 |",
      "",
      "| 표 밖 | 줄 | 은 | 읽지 않는다 |",
    ].join("\n");

    expect(parseAcceptanceDiffList(markdown)).toEqual([
      { file: "test/acceptance/a.test.ts", name: "묶음 가", changed: "길이 7 에서 9", ac: "AC-001" },
      { file: "test/acceptance/b.test.tsx", name: "묶음 나", changed: "문구가 바뀜", ac: "AC-002" },
    ]);
  });

  it("표 머리가 없으면 던진다", () => {
    expect(() => parseAcceptanceDiffList("| 시험 파일 | 시험 이름 |\n| --- | --- |\n| a | b |")).toThrow("표 머리가 없다");
  });

  it("행의 칸이 넷이 아니면 던진다", () => {
    expect(() => parseAcceptanceDiffList(`${HEADER}\n| test/acceptance/a.test.ts | 묶음 가 | AC-001 |`)).toThrow("칸이 4개가 아니다");
  });
});
