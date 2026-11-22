import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { invalidAcceptanceDiffRows, parseAcceptanceDiffRows } from "../acceptance-diff";

const DIFF_PATH = fileURLToPath(new URL("../../../../.planning/epics/epic-20261116-i3/acceptance-diff.md", import.meta.url));

const HEAD = "| 시험 파일 | 시험 이름 | B 와 달라진 기대값 | 갈래(i3-001·i3-002·pre-red) | 증거(pre-red 만) |\n|---|---|---|---|---|\n";

function table(...rows: string[]): string {
  return `# 제목\n\n${HEAD}${rows.map((row) => `${row}\n`).join("")}`;
}

describe("acceptance diff list", () => {
  it("acceptance diff list rows are valid", () => {
    const markdown = readFileSync(DIFF_PATH, "utf8");
    expect(markdown).toContain("| 시험 파일 |");
    expect(invalidAcceptanceDiffRows(parseAcceptanceDiffRows(markdown))).toEqual([]);
  });

  it("표 머리가 없으면 던진다", () => {
    expect(() => parseAcceptanceDiffRows("# 제목\n\n본문만 있다\n")).toThrow("표 머리");
  });

  it("행이 없는 표는 빈 목록이다", () => {
    expect(parseAcceptanceDiffRows(table())).toEqual([]);
  });

  it("행의 다섯 칸을 읽는다", () => {
    const rows = parseAcceptanceDiffRows(table("| a.test.ts | TC-1 | 문구 | pre-red | B 에서 red |"));
    expect(rows).toEqual([{ file: "a.test.ts", name: "TC-1", change: "문구", branch: "pre-red", evidence: "B 에서 red" }]);
  });

  it("갈래가 셋 밖이면 잘못된 행이다", () => {
    const rows = parseAcceptanceDiffRows(table("| a.test.ts | TC-1 | 문구 | i3-003 | |"));
    expect(invalidAcceptanceDiffRows(rows)).toHaveLength(1);
  });

  it("pre-red 에 증거가 없으면 잘못된 행이다", () => {
    const rows = parseAcceptanceDiffRows(table("| a.test.ts | TC-1 | 문구 | pre-red | |"));
    expect(invalidAcceptanceDiffRows(rows)).toHaveLength(1);
  });

  it("pre-red 에 증거가 있으면 통과한다", () => {
    const rows = parseAcceptanceDiffRows(table("| a.test.ts | TC-1 | 문구 | pre-red | B 에서 red |"));
    expect(invalidAcceptanceDiffRows(rows)).toEqual([]);
  });

  it("i3-001 은 증거가 없어도 통과한다", () => {
    const rows = parseAcceptanceDiffRows(table("| a.test.ts | TC-1 | 문구 | i3-001 | |"));
    expect(invalidAcceptanceDiffRows(rows)).toEqual([]);
  });
});
