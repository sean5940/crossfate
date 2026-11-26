/**
 * 앞 증분 인수 시험 디렉터리를 자식 `corepack pnpm test` 로 한 번 돌리고 디렉터리별로 센다 (ADR-0052 2.1·6절).
 *
 * Node 전용. jsdom 환경에서 부르지 않는다.
 *
 * vitest 는 필터 인자를 파일 경로의 부분 문자열로 견준다. 그래서 필터가 고른 결과를 그대로 세지 않고
 * 리포트의 파일 경로를 `/` 경계로 다시 나눠 디렉터리마다 센다.
 */

import path from "node:path";

export interface AcceptanceDirCount {
  total: number;
  passed: number;
  failed: number;
  skipped: number;
  todo: number;
  failedFiles: number;
}

export interface AcceptanceRunSummary extends AcceptanceDirCount {
  dirs: readonly string[];
  perDir: Readonly<Record<string, AcceptanceDirCount>>;
  failedNames: readonly string[];
  skippedNames: readonly string[];
  ignoredFiles: readonly string[];
}

/** 자식 명령에 늘 붙이는 `--exclude` 값이다. 이 에픽의 인수 시험이 자식 실행에 끼어들지 않게 한다. */
export const ACCEPTANCE_SELF_EXCLUDE = "**/acceptance/epic-20261119-i3/**";

/** vitest JSON 리포트에서 셈에 쓰는 칸만 적은 모양이다. */
interface AcceptanceJsonReport {
  testResults: readonly {
    name: string;
    status: string;
    assertionResults: readonly { status: string; fullName: string }[];
  }[];
}

function trimSlash(dir: string): string {
  return dir.endsWith("/") ? dir.slice(0, -1) : dir;
}

export function acceptanceFilterArgs(dirs: readonly string[]): string[] {
  return [...dirs.map((dir) => (dir.endsWith("/") ? dir : `${dir}/`)), "--exclude", ACCEPTANCE_SELF_EXCLUDE];
}

/**
 * 파일 경로에 `/` + 디렉터리 + `/` 가 들어 있으면 그 디렉터리의 파일이다. 앞뒤를 `/` 로 묶어
 * `integration_test/acceptance/omikuji-draw` 의 파일이 `test/acceptance/omikuji-draw` 로 잡히지 않는다.
 */
export function acceptanceDirOf(filePath: string, dirs: readonly string[]): string | null {
  const normalized = filePath.replaceAll("\\", "/");
  const matched = dirs.map(trimSlash).filter((dir) => normalized.includes(`/${dir}/`));
  if (matched.length > 1) throw new Error(`${filePath} 가 디렉터리 둘 이상에 맞는다: ${matched.join(", ")}`);
  return matched[0] ?? null;
}

/** 비었거나, 저장소 루트 밖을 가리키거나, 이 에픽의 인수 시험을 품거나, 서로 겹치는 디렉터리가 있으면 던진다. */
export function validateAcceptanceDirs(dirs: readonly string[]): void {
  if (dirs.length === 0) throw new Error("인수 시험 디렉터리가 비었다");
  const keys = dirs.map(trimSlash);
  for (const dir of keys) {
    if (path.isAbsolute(dir) || dir.split("/").includes("..")) throw new Error(`${dir} 는 저장소 루트 밖을 가리킨다`);
    if (dir.includes("acceptance/epic-20261119-i3")) throw new Error(`${dir} 는 이 에픽의 인수 시험을 품는다`);
  }
  keys.forEach((left, i) => {
    keys.forEach((right, j) => {
      if (i !== j && `${right}/`.startsWith(`${left}/`)) throw new Error(`${left} 와 ${right} 가 겹친다`);
    });
  });
}

/**
 * vitest JSON 리포트를 디렉터리별로 센다. `skipped` 는 리포트 상태 `pending`·`skipped` 의 합이고
 * `failedFiles` 는 시험을 하나도 올리지 못하고 실패한 파일 수다. 어느 디렉터리에도 맞지 않는 파일은
 * 셈에서 빼고 저장소 기준 경로를 `ignoredFiles` 에 둔다.
 */
export function summarizeAcceptanceReport(
  report: AcceptanceJsonReport,
  dirs: readonly string[],
  repoRoot: string,
): AcceptanceRunSummary {
  const keys = dirs.map(trimSlash);
  const perDir: Record<string, AcceptanceDirCount> = {};
  const fileCount: Record<string, number> = {};
  for (const key of keys) {
    perDir[key] = { total: 0, passed: 0, failed: 0, skipped: 0, todo: 0, failedFiles: 0 };
    fileCount[key] = 0;
  }
  const failedNames: string[] = [];
  const skippedNames: string[] = [];
  const ignoredFiles: string[] = [];

  for (const file of report.testResults) {
    const relative = path.relative(repoRoot, file.name).replaceAll("\\", "/");
    // 저장소 루트 기준 경로로 견줘 워크트리 절대 경로가 키와 우연히 맞지 않게 한다.
    const dir = acceptanceDirOf(`/${relative}`, keys);
    if (dir === null) {
      ignoredFiles.push(relative);
      continue;
    }
    const count = perDir[dir] as AcceptanceDirCount;
    fileCount[dir] = (fileCount[dir] ?? 0) + 1;
    if (file.status === "failed" && file.assertionResults.length === 0) count.failedFiles += 1;
    for (const assertion of file.assertionResults) {
      count.total += 1;
      if (assertion.status === "passed") count.passed += 1;
      else if (assertion.status === "failed") {
        count.failed += 1;
        failedNames.push(assertion.fullName);
      } else if (assertion.status === "pending" || assertion.status === "skipped") {
        count.skipped += 1;
        skippedNames.push(assertion.fullName);
      } else if (assertion.status === "todo") count.todo += 1;
      else throw new Error(`${relative} 의 시험 상태 ${assertion.status} 를 셀 수 없다`);
    }
  }

  const empty = keys.filter((key) => fileCount[key] === 0);
  if (empty.length > 0) throw new Error(`시험 파일이 하나도 귀속되지 않은 디렉터리가 있다: ${empty.join(", ")}`);

  const sum = (field: keyof AcceptanceDirCount) => keys.reduce((acc, key) => acc + (perDir[key] as AcceptanceDirCount)[field], 0);
  return {
    total: sum("total"),
    passed: sum("passed"),
    failed: sum("failed"),
    skipped: sum("skipped"),
    todo: sum("todo"),
    failedFiles: sum("failedFiles"),
    dirs: keys,
    perDir,
    failedNames,
    skippedNames,
    ignoredFiles,
  };
}
