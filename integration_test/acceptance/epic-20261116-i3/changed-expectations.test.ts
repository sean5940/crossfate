// @vitest-environment node
/**
 * TC-epic-20261116-i3-006(integration, `baseline: green`): 기존 인수 시험의 기대값이 바뀐 곳이 목록에 모두 있고 목록의 행마다 갈래가 셋 안이며 pre-red 행에 증거가 있다.
 *
 * 목록은 마크다운 표 `.planning/epics/epic-20261116-i3/acceptance-diff.md` 다(앞 증분의 JSON 목록과 다르다). 표 읽기와 갈래·증거 검사는 `apps/web/test-support/acceptance-diff.ts` 를 쓴다.
 * 이 파일은 기준 파일의 `acceptanceTestSha256` 과 지금 저장소의 같은 범위 해시를 견줘 바뀐 경로를 얻고 표의 행이 그 경로를 모두 덮는지 본다.
 * 지금 목록이 비어 있고 바뀐 경로도 0 이면 통과한다. 행이 늘어도 같은 규칙으로 계속 통과해야 한다.
 * 기존 인수 시험 전체의 실패 0건은 CIC-0002 의 JSON 리포트로 본다. 이 시험은 그 리포트를 읽지 않는다.
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { beforeAll, describe, expect, it, vi } from "vitest";

import { ACCEPTANCE_DIFF_BRANCHES, invalidAcceptanceDiffRows, parseAcceptanceDiffRows, type AcceptanceDiffRow } from "@/test-support/acceptance-diff";

import { REPO_ROOT } from "./support/heads";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));

vi.setConfig({ testTimeout: 120_000 });

const DIFF_PATH = ".planning/epics/epic-20261116-i3/acceptance-diff.md";

/** 표 머리 칸 다섯의 앞부분이다. 실제 머리 줄은 갈래·증거 칸에 괄호 설명이 붙는다. */
const HEADER_PREFIXES = ["시험 파일", "시험 이름", "B 와 달라진 기대값", "갈래", "증거"] as const;

/** 갈래 확인용 글자 휴리스틱이다. 이 갈래 행의 시험 파일 본문에 아래 가운데 하나가 있어야 한다. */
const BRANCH_KEYWORDS: Readonly<Record<string, readonly string[]>> = {
  "i3-001": ["typePage", "TYPE_PAGE_FIXES", "type-intro", "undivided", "personality_section", "wealth_section"],
  "i3-002": ["subtype-regression", "regression-base", "shareImage", "nodeVersion", "readSubtypeRegressionBase"],
};

/** 시험 파일 본문을 읽는다. 파일이 없으면 null 이다. */
function readBody(file: string): string | null {
  try {
    return readFileSync(resolve(REPO_ROOT, file), "utf8");
  } catch {
    return null;
  }
}

/**
 * 표의 행과 바뀐 경로를 견줘 어긋난 곳을 글로 모은다. 빈 목록이 통과다.
 * 같은 `시험 파일` 이 여러 행에 나와도 `시험 이름` 이 다르면 허용한다.
 */
function listProblems(rows: readonly AcceptanceDiffRow[], changed: readonly string[], bodyOf: (file: string) => string | null): string[] {
  const problems: string[] = [];
  const listedFiles = new Set(rows.map((row) => row.file));

  for (const path of changed) {
    if (!listedFiles.has(path)) problems.push(`바뀐 경로가 목록에 없다: ${path}`);
  }

  for (const row of invalidAcceptanceDiffRows(rows)) {
    problems.push(`갈래·증거가 규칙 밖인 행: ${row.file} / ${row.name} (갈래 ${JSON.stringify(row.branch)} 증거 ${JSON.stringify(row.evidence)})`);
  }

  const seen = new Set<string>();
  for (const row of rows) {
    const label = `${row.file} / ${row.name}`;
    const pair = `${row.file}\n${row.name}`;
    if (seen.has(pair)) problems.push(`같은 시험 파일·시험 이름 쌍이 두 번 나온다: ${label}`);
    seen.add(pair);

    if (row.name === "") problems.push(`시험 이름이 비어 있다: ${row.file}`);
    if (row.change === "") problems.push(`B 와 달라진 기대값이 비어 있다: ${label}`);

    const body = bodyOf(row.file);
    if (body === null) {
      problems.push(`행이 가리키는 시험 파일을 읽지 못했다: ${row.file}`);
      continue;
    }
    if (row.name !== "" && !body.includes(row.name)) problems.push(`시험 이름이 시험 파일 본문에 없다: ${label}`);

    const keywords = BRANCH_KEYWORDS[row.branch];
    if (keywords !== undefined) {
      if (!changed.includes(row.file)) problems.push(`갈래 ${row.branch} 행의 시험 파일이 바뀐 경로 집합에 없다: ${label}`);
      if (!keywords.some((keyword) => body.includes(keyword))) problems.push(`갈래 ${row.branch} 확인용 글(${keywords.join("·")})이 본문에 없다: ${label}`);
    }
  }
  return problems;
}

describe("기존 인수 시험 기대값 변경 목록", () => {
  // 머리 단언: 목록 검사 규칙이 손 자료의 어긋남을 잡는다(거짓 통과 방지).
  // 별도 시험으로 두면 이 TC 가 green 하나와 red 하나로 섞여 red-first 판정이 막아 `beforeAll` 에 둔다.
  beforeAll(() => {
    const body = (text: string) => (file: string) => (file === "a.test.ts" || file === "b.test.ts" ? text : null);
    const row = (file: string, name: string, branch: string, evidence = ""): AcceptanceDiffRow => ({ file, name, change: "문구", branch, evidence });

    expect([...ACCEPTANCE_DIFF_BRANCHES], "머리: 갈래 세 가지").toEqual(["i3-001", "i3-002", "pre-red"]);

    // 규칙 안: pre-red 만 증거가 필요하고 i3-001·i3-002 는 증거가 없어도 통과한다.
    const ok = [row("a.test.ts", "TC-1 a", "i3-001"), row("a.test.ts", "TC-1 b", "i3-002"), row("b.test.ts", "TC-2", "pre-red", "B 에서 red")];
    expect(invalidAcceptanceDiffRows(ok), "머리: 규칙 안 행에는 잘못된 행이 없다").toEqual([]);
    expect(listProblems(ok, ["a.test.ts"], body("TC-1 a TC-1 b TC-2 typePage nodeVersion")), "머리: 같은 시험 파일에 시험 이름이 다른 행 둘과 바뀌지 않은 pre-red 행은 통과한다").toEqual([]);

    // 규칙 밖: pre-red 에 증거가 없거나 갈래가 셋 밖이다.
    expect(invalidAcceptanceDiffRows([row("b.test.ts", "TC-2", "pre-red")]), "머리: pre-red 에 증거가 없으면 잘못된 행이다").toHaveLength(1);
    expect(invalidAcceptanceDiffRows([row("b.test.ts", "TC-2", "i3-003")]), "머리: 갈래가 셋 밖이면 잘못된 행이다").toHaveLength(1);
    expect(invalidAcceptanceDiffRows([row("a.test.ts", "TC-1", "i3-001")]), "머리: i3-001 은 증거가 없어도 통과한다").toEqual([]);

    // 어긋남을 잡는다.
    expect(listProblems([], ["a.test.ts"], body("")), "머리: 바뀐 경로가 목록에 없으면 잡는다").toHaveLength(1);
    expect(listProblems([row("a.test.ts", "TC-1", "i3-001")], [], body("TC-1 typePage")), "머리: i3-001 행의 시험 파일이 바뀌지 않았으면 잡는다").toHaveLength(1);
    expect(listProblems([row("a.test.ts", "TC-1", "i3-001")], ["a.test.ts"], body("TC-1 다른 글")), "머리: 갈래 확인용 글이 없으면 잡는다").toHaveLength(1);
    expect(listProblems([row("a.test.ts", "TC-9", "i3-001")], ["a.test.ts"], body("TC-1 typePage")), "머리: 시험 이름이 본문에 없으면 잡는다").toHaveLength(1);
    expect(listProblems([row("c.test.ts", "TC-1", "pre-red", "증거")], [], body("TC-1")), "머리: 시험 파일을 읽지 못하면 잡는다").toHaveLength(1);
    expect(listProblems([row("a.test.ts", "TC-1", "pre-red", "증거"), row("a.test.ts", "TC-1", "pre-red", "증거")], [], body("TC-1")), "머리: 같은 시험 파일·시험 이름 쌍이 두 번이면 잡는다").toHaveLength(1);
  });

  it("TC-epic-20261116-i3-006 기존 인수 시험의 기대값이 바뀐 곳이 목록에 모두 있고 목록의 행마다 갈래가 셋 안이며 pre-red 행에 증거가 있다", async () => {
    const { readSubtypeRegressionBase, changedAcceptanceTests, acceptanceTestSha256 } = await import("@/test-support/subtype-regression");
    const before = (await readSubtypeRegressionBase()).acceptanceTestSha256;

    // 머리: changedAcceptanceTests 가 거짓 통과하지 않는다. 바꾼 해시·지운 경로·새 경로를 각각 견주면 그 경로 하나가 나온다.
    const paths = Object.keys(before);
    expect(paths.length, "머리: 기준의 인수 시험 해시 칸 수").toBeGreaterThanOrEqual(2);
    const first = paths[0]!;
    const second = paths[1]!;
    expect(changedAcceptanceTests(before, { ...before, [first]: "0".repeat(64) }), "머리: 한 경로의 해시를 바꾼 사본").toEqual([first]);
    const withoutSecond = Object.fromEntries(Object.entries(before).filter(([path]) => path !== second));
    expect(changedAcceptanceTests(before, withoutSecond), "머리: 한 경로를 지운 사본").toEqual([second]);
    expect(changedAcceptanceTests(before, { ...before, "test/acceptance/새-경로.test.ts": "1".repeat(64) }), "머리: 새 경로를 더한 사본").toEqual(["test/acceptance/새-경로.test.ts"]);

    // 머리: 목록 파일이 있고 표 머리가 다섯 칸이다. 목록 파일이 없으면 여기서 실패한다.
    const markdown = readBody(DIFF_PATH);
    expect(markdown, `머리: 목록 파일 ${DIFF_PATH} 이 있다`).not.toBeNull();
    const headLine = (markdown ?? "").split("\n").find((line) => line.startsWith("| 시험 파일 |"));
    expect(headLine, "머리: 표 머리 줄이 있다").toBeDefined();
    const headCells = (headLine ?? "").trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((cell) => cell.trim());
    expect(headCells, "머리: 표 머리가 다섯 칸이다").toHaveLength(HEADER_PREFIXES.length);
    expect(
      headCells.map((cell, index) => cell.startsWith(HEADER_PREFIXES[index]!)),
      `머리: 표 머리 칸 이름 앞부분 ${JSON.stringify(HEADER_PREFIXES)} 실제 ${JSON.stringify(headCells)}`,
    ).toEqual(HEADER_PREFIXES.map(() => true));

    // 동작
    const changed = changedAcceptanceTests(before, acceptanceTestSha256());
    const rows = parseAcceptanceDiffRows(markdown ?? "");

    // 관측 결과: 어긋난 곳을 모아 한 번에 견준다.
    expect(listProblems(rows, changed, readBody), `목록 행 ${rows.length}개와 바뀐 경로 ${changed.length}개(${JSON.stringify(changed)})를 견준 어긋난 곳`).toEqual([]);
  });
});
