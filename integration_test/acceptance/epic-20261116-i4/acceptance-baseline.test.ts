// @vitest-environment node
/**
 * TC-epic-20261116-i4-004(integration, `baseline: green`): 기존 인수 시험을 돌린 실패 이름이 모두 B 실패 이름 안에 있고
 * B 이후 기대값을 바꾼 시험이 모두 목록에 근거 AC 와 함께 있으며 B 이전에 바뀐 reaction-slot 시험은 목록 대상이 아니다.
 *
 * 머리 단언((i) 가짜 리포트·(ii) 임시 git 저장소·(iii) 없는 커밋)은 `beforeAll` 에서 한 번 돈다. 어긋나면 이 파일의 시험이 모두 실패한다.
 * 하위 프로세스는 인수 시험 전체(이 에픽 디렉터리 제외)를 한 번 돈다. 앞 증분은 약 10분이었고 그래서 시간 제한을 이 파일 안에서 정한다.
 * 바뀐 시험 파일은 `changedAcceptanceTests(B)`(`B..HEAD`)에 작업트리 변경을 합쳐 읽는다. 커밋한 뒤에는 둘이 같다.
 */

import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { execFileSync } from "node:child_process";

import { beforeAll, describe, expect, it, vi } from "vitest";

import {
  ACCEPTANCE_DIFF_LIST_PATH,
  changedAcceptanceTests,
  newAcceptanceFailures,
  readAcceptanceDiffList,
  type AcceptanceBaselineRed,
  type VitestJsonReport,
} from "@/test-support/acceptance-baseline";
import { readShareImageBaseline } from "@/test-support/share-image-baseline";
import { readSubtypeRegressionBase } from "@/test-support/subtype-regression";

import { REPO_ROOT, firstErrorLineOf, makeTempAcceptanceRepo, runAcceptanceChild, worktreeChangedAcceptanceTests, type AcceptanceChildResult } from "./support/acceptance-run";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));

vi.setConfig({ testTimeout: 1_800_000, hookTimeout: 1_800_000 });

const BASELINE_RED_PATH = "integration_test/acceptance/epic-20261116-i4/baseline-red.json";
const REACTION_SLOT_PATH = "integration_test/acceptance/epic-20261116-i2/reaction-slot.test.ts";
const ALLOWED_AC = ["AC-epic-20261116-i4-001", "AC-epic-20261116-i4-002", "AC-epic-20261116-i4-003"];
const SEPARATOR = " › ";

function readBaselineRed(): AcceptanceBaselineRed {
  return JSON.parse(readFileSync(resolve(REPO_ROOT, BASELINE_RED_PATH), "utf8")) as AcceptanceBaselineRed;
}

/** `<저장소 기준 경로> › <전체 이름>` 을 절대 경로의 시험 파일과 전체 이름으로 나눈다. */
function splitFailureName(name: string): { file: string; fullName: string } {
  const at = name.indexOf(SEPARATOR);
  return { file: resolve(REPO_ROOT, name.slice(0, at)), fullName: name.slice(at + SEPARATOR.length) };
}

const failedFile = (name: string): VitestJsonReport["testResults"][number] => {
  const { file, fullName } = splitFailureName(name);
  return { name: file, status: "failed", assertionResults: [{ status: "failed", fullName }] };
};

/** B 와 작업트리 사이에서 바뀐 시험 파일이다(`B..HEAD` 와 작업트리 변경의 합집합, 정렬). */
function changedSet(base: string): string[] {
  return [...new Set([...changedAcceptanceTests(base), ...worktreeChangedAcceptanceTests(base)])].sort();
}

describe("기존 인수 시험의 B 실패 이름과 기대값 변경 목록", () => {
  // 머리 단언: 기준 파일·목록 파일의 모양과 판정 도움이 거짓 통과하지 않는 것.
  beforeAll(async () => {
    const baselineRed = readBaselineRed();
    const regression = await readSubtypeRegressionBase();
    const shareImage = readShareImageBaseline();

    expect(baselineRed.sourceCommit, "머리: baselineRed.sourceCommit 이 B 와 같다").toBe(regression.sourceCommit);
    expect(baselineRed.sourceCommit, "머리: sourceCommit 이 40자 16진수다").toMatch(/^[0-9a-f]{40}$/);
    expect(() => execFileSync("git", ["cat-file", "-e", `${baselineRed.sourceCommit}^{commit}`], { cwd: REPO_ROOT, stdio: "ignore" }), "머리: B 커밋이 저장소에 있다").not.toThrow();
    expect(baselineRed.image, "머리: baselineRed.image 가 TC-003 의 <name>@<digest> 와 같다").toBe(`${shareImage.image.name}@${shareImage.image.digest}`);
    expect(Array.isArray(baselineRed.failures), "머리: failures 가 목록이다").toBe(true);
    expect(baselineRed.failures.every((name) => typeof name === "string" && name.includes(SEPARATOR)), "머리: failures 가 「파일 경로 › 전체 이름」 문자열이다").toBe(true);
    expect(new Set(baselineRed.failures).size, "머리: failures 에 중복이 없다").toBe(baselineRed.failures.length);

    expect(existsSync(resolve(REPO_ROOT, ACCEPTANCE_DIFF_LIST_PATH)), `머리: 목록 파일 ${ACCEPTANCE_DIFF_LIST_PATH} 이 있다`).toBe(true);
    expect(() => readAcceptanceDiffList(), "머리: 목록 파일 표 머리가 시험 파일 | 시험 이름 | B 와 달라진 기대값 | 근거 AC 다").not.toThrow();

    // (i) 거짓 통과 방지: 가짜 리포트.
    const knownName = baselineRed.failures[0];
    const unknownName = "test/acceptance/epic-20261116-i4/없는-시험.test.ts › 가짜 묶음 TC-가짜 새 실패";
    const withKnown = knownName === undefined ? [] : [failedFile(knownName)];
    expect(
      newAcceptanceFailures(baselineRed, { testResults: [...withKnown, failedFile(unknownName)] }),
      "머리 (i): 기준 실패 하나와 없는 이름 하나를 실패로 담은 리포트는 없는 이름 하나만 낸다",
    ).toEqual([unknownName]);
    const passedOnly: VitestJsonReport = {
      testResults: [{ name: resolve(REPO_ROOT, "test/acceptance/a.test.ts"), status: "passed", assertionResults: [{ status: "passed", fullName: "통과한 시험" }] }],
    };
    expect(newAcceptanceFailures(baselineRed, passedOnly), "머리 (i): 통과만 담은 리포트는 빈 목록이다").toEqual([]);

    // (ii) 거짓 통과 방지: 임시 git 저장소에서 기준 커밋 뒤 시험 하나를 고친 커밋을 만들면 그 경로가 나온다.
    const temp = makeTempAcceptanceRepo();
    try {
      expect(changedAcceptanceTests(temp.base, temp.root), "머리 (ii): 기준 커밋 뒤 고친 시험 파일만 나오고 이 에픽 폴더 아래 새 시험과 시험이 아닌 파일은 빠진다").toEqual(["x/acceptance/a.test.ts"]);
      // (iii) 거짓 통과 방지: 없는 커밋은 던진다.
      expect(() => changedAcceptanceTests("0".repeat(40), temp.root), "머리 (iii): 없는 커밋을 넘기면 던진다").toThrow(/B 커밋 없음/);
    } finally {
      temp.cleanup();
    }
  });

  it("TC-epic-20261116-i4-004 기존 인수 시험을 돌린 실패 이름이 모두 B 실패 이름 안에 있다", async () => {
    const baselineRed = readBaselineRed();
    const child: AcceptanceChildResult = await runAcceptanceChild(1_700_000);

    expect(child.report, `(가) 자식 실행이 리포트를 남겼다. 자식 stderr 끝: ${child.stderrTail.slice(-500)}`).not.toBeNull();
    const report = child.report as NonNullable<AcceptanceChildResult["report"]>;
    expect(report.testResults.length, "(가) 리포트에 돈 시험 파일 수가 하나 이상이다").toBeGreaterThanOrEqual(1);

    const fresh = newAcceptanceFailures(baselineRed, report);
    expect(
      fresh,
      `(가) B 실패 이름에 없는 새 실패 ${fresh.length}건: ${fresh.map((name) => `${name} → ${firstErrorLineOf(report, name)}`).join(" | ")}`,
    ).toEqual([]);
  });

  it("TC-epic-20261116-i4-004 B 이후 기대값을 바꾼 시험 파일이 모두 목록에 근거 AC 와 함께 있고 목록의 행마다 바뀐 시험 파일을 가리킨다", () => {
    const baselineRed = readBaselineRed();
    const changed = changedSet(baselineRed.sourceCommit);
    const rows = readAcceptanceDiffList();
    const listedFiles = new Set(rows.map((row) => row.file));

    const problems: string[] = [];
    for (const path of changed) {
      if (!listedFiles.has(path)) problems.push(`바뀐 시험이 목록에 없다: ${path}`);
    }
    const seen = new Set<string>();
    for (const row of rows) {
      const label = `${row.file} / ${row.name}`;
      if (!ALLOWED_AC.includes(row.ac)) problems.push(`근거 AC 가 ${ALLOWED_AC.join("·")} 밖이다: ${label} (${JSON.stringify(row.ac)})`);
      if (row.name === "") problems.push(`시험 이름이 비어 있다: ${row.file}`);
      if (row.changed === "") problems.push(`B 와 달라진 기대값이 비어 있다: ${label}`);
      if (!changed.includes(row.file)) problems.push(`시험 파일이 바뀐 집합에 없다: ${label}`);
      const pair = `${row.file}\n${row.name}`;
      if (seen.has(pair)) problems.push(`같은 (파일, 이름) 쌍이 두 번 나온다: ${label}`);
      seen.add(pair);
    }
    const underOwnDir = changed.filter((path) => `/${path}`.includes("/epic-20261116-i4/"));
    if (underOwnDir.length > 0) problems.push(`이 에픽 폴더 아래 새 파일이 바뀐 집합에 들었다: ${underOwnDir.join(", ")}`);

    expect(problems, `바뀐 시험 파일 ${changed.length}개(${JSON.stringify(changed)})와 목록 행 ${rows.length}개를 견준 어긋난 곳`).toEqual([]);
  });

  it("TC-epic-20261116-i4-004 reaction-slot 시험이 B 이후 바뀌지 않았으면 바뀐 집합에 없고 바뀌었으면 목록에 행이 있다", () => {
    const baselineRed = readBaselineRed();
    const diff = execFileSync("git", ["diff", "--name-only", "--no-renames", baselineRed.sourceCommit, "--", REACTION_SLOT_PATH], { cwd: REPO_ROOT, encoding: "utf8" }).trim();
    const changedSinceB = diff !== "";
    const inChangedSet = changedSet(baselineRed.sourceCommit).includes(REACTION_SLOT_PATH);
    expect(inChangedSet, `${REACTION_SLOT_PATH} 이 B 이후 바뀌었는지(git ${changedSinceB}) 와 바뀐 집합에 든 것(${inChangedSet})`).toBe(changedSinceB);
    if (changedSinceB) {
      expect(
        readAcceptanceDiffList().some((row) => row.file === REACTION_SLOT_PATH),
        `${REACTION_SLOT_PATH} 이 B 이후 바뀌었으면 목록에 행이 있다`,
      ).toBe(true);
    }
  });
});
