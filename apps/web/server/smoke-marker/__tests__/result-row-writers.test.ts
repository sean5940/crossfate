// @vitest-environment node
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { RESULT_ROW_WRITERS } from "../result-row-writers";

/** 이 파일에서 저장소 뿌리까지 올라간다(`apps/web/server/smoke-marker/__tests__`). */
const ROOT = fileURLToPath(new URL("../../../../../", import.meta.url));
const WEB = path.join(ROOT, "apps/web");

/** 결과 행을 쓰는 곳을 찾을 때 건너뛰는 폴더다. 시험·시험 도움 모듈·빌드 산출물은 요청 경로가 아니다. */
const SKIPPED_DIRS = new Set([
  "__tests__",
  "test-support",
  "node_modules",
  ".next",
  ".open-next",
  ".wrangler",
  ".data",
]);

/**
 * 항목 안 호출 파일과 `saveReading(` 호출 파일이 다른 항목이다.
 * `pickGender` 는 `actions.ts` 가 `saveReading` 을 deps 로 넘기고 실제 호출은 `genderPick.ts` 가 한다.
 */
const CALL_FILE_OF_ENTRY: Readonly<Record<string, string>> = {
  "apps/web/app/actions.ts#pickGender": "apps/web/lib/genderPick.ts",
};

/** 목록에 넣지 않는 `saveReading(` 줄의 파일이다. 정의이거나 전달 래퍼이거나 요청 경로가 아니다. */
const NOT_REQUEST_PATH_FILES: readonly string[] = [
  "apps/web/lib/store.ts",
  "apps/web/lib/db/d1.ts",
  "apps/web/lib/db/file.ts",
  "apps/web/lib/db/types.ts",
  "apps/web/scripts/qa/seed-fixtures.ts",
  // 공유 표본의 행 꼴을 얻으려고 메모리 DB 에만 쓴다.
  "apps/web/scripts/dump-reading-base.ts",
];

async function listSourceFiles(dir: string): Promise<string[]> {
  const found: string[] = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!SKIPPED_DIRS.has(entry.name)) found.push(...(await listSourceFiles(full)));
    } else if (/\.(ts|tsx)$/.test(entry.name) && !/\.test\.tsx?$/.test(entry.name)) {
      found.push(full);
    }
  }
  return found;
}

function withoutCommentLines(source: string): string {
  return source
    .split("\n")
    .filter((line) => !/^\s*(\/\/|\/\*|\*)/.test(line))
    .join("\n");
}

function splitEntry(entry: string): { file: string; fn: string } {
  const [file, fn] = entry.split("#");
  if (file === undefined || fn === undefined || file === "" || fn === "") {
    throw new Error(`<경로>#<함수> 꼴이 아니다: ${entry}`);
  }
  return { file, fn };
}

describe("개인 결과 행을 쓰는 호출부 목록", () => {
  it("목록에 항목 네 개가 있고 같은 항목이 두 번 나오지 않는다", () => {
    expect(RESULT_ROW_WRITERS).toHaveLength(4);
    expect(new Set(RESULT_ROW_WRITERS).size).toBe(RESULT_ROW_WRITERS.length);
  });

  it("항목은 모두 그 파일에 그 함수가 선언돼 있고 파일이 saveReading 을 다룬다", async () => {
    for (const entry of RESULT_ROW_WRITERS) {
      const { file, fn } = splitEntry(entry);
      const source = withoutCommentLines(await readFile(path.join(ROOT, file), "utf8"));
      expect(source, `${entry} 의 함수 선언`).toMatch(new RegExp(`(function|const)\\s+${fn}\\b`));
      expect(source, `${entry} 의 saveReading`).toMatch(/\bsaveReading\b/);
    }
  });

  it("시험 밖 소스에서 saveReading 을 부르는 파일은 목록의 호출 파일과 예외 목록의 파일뿐이다", async () => {
    const callers: string[] = [];
    for (const full of await listSourceFiles(WEB)) {
      const source = withoutCommentLines(await readFile(full, "utf8"));
      if (/\bsaveReading\(/.test(source)) callers.push(path.relative(ROOT, full).split(path.sep).join("/"));
    }

    const listed = RESULT_ROW_WRITERS.map((entry) => CALL_FILE_OF_ENTRY[entry] ?? splitEntry(entry).file);
    expect(callers.sort()).toEqual([...new Set([...listed, ...NOT_REQUEST_PATH_FILES])].sort());
  });
});
