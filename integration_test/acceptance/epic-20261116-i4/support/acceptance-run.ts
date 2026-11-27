/**
 * TC-epic-20261116-i4-004 도움이다. 이 모듈 안에서는 단언하지 않는다.
 *
 * - `runAcceptanceChild(timeoutMs)`: CIC-0002 2단계 명령에서 이 에픽 디렉터리만 뺀 `corepack pnpm test …` 를 자식 프로세스로 돌리고 JSON 리포트를 낸다.
 *   종료 코드는 보지 않는다. 자식이 이 시험을 다시 부르지 않게 `--exclude '**\/epic-20261116-i4/**'` 를 붙이고 `VITEST*` 환경 값을 지운다.
 * - `makeTempAcceptanceRepo()`: 기준 커밋 뒤 `x/acceptance/a.test.ts` 를 고친 임시 git 저장소를 만든다(`changedAcceptanceTests` 가 저장소 경로를 인자로 받는다).
 * - `worktreeChangedAcceptanceTests(base)`: 작업트리까지 포함해 `<base>` 와 달라진 인수 시험 파일을 낸다. 커밋하기 전에 이 시험을 돌리는 실행기가 있어
 *   `changedAcceptanceTests(base)`(`<base>..HEAD`)에 이 값을 합쳐 읽는다. 커밋한 뒤에는 둘이 같다.
 */

import { execFileSync, spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import type { VitestJsonReport } from "@/test-support/acceptance-baseline";

export const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../../..");

/** 자식 명령에 붙이는 `--exclude` 값이다(이 에픽 디렉터리). */
export const CHILD_EXCLUDE = "**/epic-20261116-i4/**";

/** 자식 실행 결과다. 리포트가 없으면 `report` 는 null 이다. */
export interface AcceptanceChildResult {
  report: ChildReport | null;
  stderrTail: string;
}

/** 리포트에서 이 시험이 읽는 칸이다. 실패 메시지 첫 줄을 싣기 위해 `failureMessages` 를 더 읽는다. */
export interface ChildReport extends VitestJsonReport {
  testResults: readonly {
    name: string;
    status: string;
    message?: string;
    assertionResults: readonly { status: string; fullName: string; failureMessages?: readonly string[] }[];
  }[];
}

export async function runAcceptanceChild(timeoutMs: number): Promise<AcceptanceChildResult> {
  const env: NodeJS.ProcessEnv = { ...process.env, I4_ACCEPTANCE_NESTED_RUN: "1" };
  for (const key of Object.keys(env)) {
    if (key.startsWith("VITEST")) delete env[key];
  }
  const workDir = mkdtempSync(join(tmpdir(), "i4-acceptance-"));
  const reportPath = join(workDir, "report.json");
  try {
    const stderrTail = await new Promise<string>((done, fail) => {
      const child = spawn(
        "corepack",
        ["pnpm", "test", "test/acceptance", "integration_test/acceptance", "--exclude", CHILD_EXCLUDE, "--reporter=json", `--outputFile.json=${reportPath}`],
        { cwd: REPO_ROOT, env, stdio: ["ignore", "ignore", "pipe"] },
      );
      let tail = "";
      child.stderr.on("data", (chunk: Buffer) => {
        tail = (tail + chunk.toString()).slice(-4000);
      });
      const timer = setTimeout(() => {
        child.kill("SIGKILL");
        fail(new Error(`인수 시험 자식 실행이 ${timeoutMs}ms 를 넘겼다`));
      }, timeoutMs);
      child.on("error", (error) => {
        clearTimeout(timer);
        fail(error);
      });
      child.on("close", () => {
        clearTimeout(timer);
        done(tail);
      });
    });
    try {
      return { report: JSON.parse(readFileSync(reportPath, "utf8")) as ChildReport, stderrTail };
    } catch {
      return { report: null, stderrTail };
    }
  } finally {
    rmSync(workDir, { recursive: true, force: true });
  }
}

/** 새 실패 이름 앞에 붙은 `<경로> › ` 를 떼고 그 이름의 첫 실패 메시지 첫 줄을 찾는다. 없으면 빈 글이다. */
export function firstErrorLineOf(report: ChildReport, failureName: string): string {
  const [path, ...rest] = failureName.split(" › ");
  const fullName = rest.join(" › ");
  const file = report.testResults.find((result) => result.name.endsWith(`/${path}`));
  if (file === undefined) return "";
  const assertion = file.assertionResults.find((item) => item.fullName === fullName);
  const message = assertion?.failureMessages?.[0] ?? file.message ?? "";
  return message.split("\n")[0] ?? "";
}

function git(cwd: string, ...args: string[]): string {
  return execFileSync("git", ["-c", "user.name=acceptance", "-c", "user.email=acceptance@example.invalid", "-c", "commit.gpgsign=false", "-c", "core.hooksPath=/dev/null", ...args], {
    cwd,
    encoding: "utf8",
  }).trim();
}

export interface TempAcceptanceRepo {
  root: string;
  /** 기준 커밋이다. */
  base: string;
  cleanup(): void;
}

/**
 * 임시 git 저장소다. 기준 커밋에는 `x/acceptance/a.test.ts`·`x/acceptance/b.test.ts` 가 있고 다음 커밋이 `a.test.ts` 를 고치고
 * 이 에픽 폴더 아래 새 시험(`x/acceptance/epic-20261116-i4/c.test.ts`)과 시험이 아닌 파일(`x/acceptance/helper.ts`)을 더한다.
 */
export function makeTempAcceptanceRepo(): TempAcceptanceRepo {
  const root = mkdtempSync(join(tmpdir(), "i4-acceptance-repo-"));
  const put = (path: string, text: string) => {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  };
  git(root, "init", "-q");
  put("x/acceptance/a.test.ts", "export const a = 1;\n");
  put("x/acceptance/b.test.ts", "export const b = 1;\n");
  git(root, "add", "-A");
  git(root, "commit", "-q", "-m", "기준");
  const base = git(root, "rev-parse", "HEAD");
  put("x/acceptance/a.test.ts", "export const a = 2;\n");
  put("x/acceptance/epic-20261116-i4/c.test.ts", "export const c = 1;\n");
  put("x/acceptance/helper.ts", "export const h = 1;\n");
  git(root, "add", "-A");
  git(root, "commit", "-q", "-m", "a.test.ts 의 기대값을 바꾼다");
  return { root, base, cleanup: () => rmSync(root, { recursive: true, force: true }) };
}

/** 이 에픽이 새로 만든 폴더다. 바뀐 시험 목록에서 뺀다. */
const OWN_EPIC_DIR = "/epic-20261116-i4/";

/** `<base>` 와 작업트리가 달라진 인수 시험 파일(`*.test.ts`·`*.test.tsx`)이다. 이 에픽 폴더 아래는 뺀다. */
export function worktreeChangedAcceptanceTests(base: string): readonly string[] {
  const out = execFileSync("git", ["diff", "--name-only", "--no-renames", base, "--", "**/acceptance/**"], { cwd: REPO_ROOT, encoding: "utf8" }).trim();
  if (out === "") return [];
  return out.split("\n").filter((path) => /\.test\.tsx?$/.test(path) && !`/${path}`.includes(OWN_EPIC_DIR));
}
