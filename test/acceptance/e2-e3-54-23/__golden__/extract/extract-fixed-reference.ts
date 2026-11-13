/**
 * `fixed-reference-tests.json` 을 기준 커밋에서 뽑는다.
 *
 * vitest 시험 파일 꼴이지만 이름에 `.test.` 가 없어 CIC-0002 가 집지 않는다. `extract-vitest.config.ts` 로만 돈다.
 * 기준 커밋(`SOURCE_COMMIT`)의 git 객체만 읽는다. 작업 트리를 바꾸는 `git checkout` 은 부르지 않는다.
 *
 * - `constant`: 그 커밋 `packages/engines/src/index.ts` 에서 값이 `"2026-09-06T00:00:00.000Z"` 인 `export const` 의 이름이다.
 * - `files`: 그 커밋에서 날짜 `2026-09-06` 이나 위 이름을 담은 시험 파일의 저장소 기준 경로를 정렬해 담는다.
 *   이 에픽 인수 시험 폴더는 뺀다. 정렬이 결정론이라 두 번 뽑으면 바이트 단위로 같다.
 */

import { execFileSync } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { SOURCE_COMMIT, extractedBy, writeGolden } from "./inputs";

const SCRIPT = "extract-fixed-reference.ts";
const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../../../..");
const FIXED_ISO = "2026-09-06T00:00:00.000Z";
const FIXED_DATE = "2026-09-06";
const ENGINES_INDEX = "packages/engines/src/index.ts";
const SEARCH_ROOTS = ["test", "integration_test", "packages", "apps"];
const EPIC_ROOTS = ["test/acceptance/e2-e3-54-23/", "integration_test/acceptance/e2-e3-54-23/"];

function git(args: string[]): string {
  return execFileSync("git", args, { cwd: REPO_ROOT, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
}

/** 시험 파일인지 가린다. `*.test.*`·`*.spec.*` 이거나 `__tests__/` 아래 코드 파일이다. */
function isTestFile(path: string): boolean {
  return /\.(test|spec)\.[cm]?[jt]sx?$/.test(path) || /(^|\/)__tests__\/.*\.[cm]?[jt]sx?$/.test(path);
}

describe("골든 뽑기: 기준 시각을 고정한 기존 시험", () => {
  it("fixed-reference-tests.json 을 쓴다", () => {
    const source = git(["show", `${SOURCE_COMMIT}:${ENGINES_INDEX}`]);
    const names = [...source.matchAll(/^export const (\w+) = "([^"]+)"/gm)]
      .filter((match) => match[2] === FIXED_ISO)
      .map((match) => match[1] ?? "");
    expect(names, `${ENGINES_INDEX} 에서 값 ${FIXED_ISO} 를 가진 export const 이름`).toHaveLength(1);
    const constant = names[0] ?? "";
    expect(constant.length, "constant 이름").toBeGreaterThan(0);

    const hits = git(["grep", "-l", "-e", FIXED_DATE, "-e", constant, SOURCE_COMMIT, "--", ...SEARCH_ROOTS]);
    const prefix = `${SOURCE_COMMIT}:`;
    const files = hits
      .split("\n")
      .filter((line) => line.length > 0)
      .map((line) => {
        expect(line.startsWith(prefix), `git grep 출력 줄 ${line}`).toBe(true);
        return line.slice(prefix.length);
      })
      .filter((path) => isTestFile(path) && !EPIC_ROOTS.some((root) => path.startsWith(root)))
      .sort();

    expect(files.length, "기준 시각을 담은 시험 파일 수").toBeGreaterThan(0);
    expect(new Set(files).size, "파일 경로 중복").toBe(files.length);

    writeGolden("fixed-reference-tests.json", {
      source_commit: SOURCE_COMMIT,
      extracted_by: extractedBy(SCRIPT),
      constant,
      files,
    });
  });
});
