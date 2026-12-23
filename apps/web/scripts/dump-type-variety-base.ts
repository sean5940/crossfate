/**
 * 유형 가르기를 바꾸기 전 판의 값을 JSON 으로 뽑는 CLI 다(ADR-0079 2.7).
 * 결과 화면을 그려야 해서 `dump-type-variety-base.test.ts` 를 vitest 자식 프로세스로 돌린다. 같은 코드면 바이트까지 같은 파일이 나온다.
 *
 * 사용법: `node apps/web/scripts/dump-type-variety-base.ts --base-commit <sha 40자> [--out <json 경로>]`
 */

import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

import { runAsEntry } from "./ops/ops-cli.ts";
import type { OpsResult } from "./ops/ops-cli.ts";

const USAGE = "사용법: node apps/web/scripts/dump-type-variety-base.ts --base-commit <sha 40자> [--out <json 경로>]";
const DEFAULT_OUT = "test/acceptance/type-variety/fixtures/base-dump.json";
const CAPTURE_TEST = "apps/web/scripts/dump-type-variety-base.test.ts";

export const main = async (argv: string[] = []): Promise<OpsResult> => {
  let values: { out?: string; "base-commit"?: string };
  try {
    values = parseArgs({
      args: argv,
      options: { out: { type: "string" }, "base-commit": { type: "string" } },
      strict: true,
    }).values;
  } catch (error) {
    return { exitCode: 1, lines: [`인자를 읽을 수 없다: ${error instanceof Error ? error.message : String(error)}`, USAGE] };
  }
  const baseCommit = values["base-commit"];
  if (baseCommit === undefined || !/^[0-9a-f]{40}$/.test(baseCommit)) {
    return { exitCode: 1, lines: ["--base-commit 에 커밋 해시 40자가 필요하다.", USAGE] };
  }

  const repoRoot = join(dirname(fileURLToPath(import.meta.url)), "../../..");
  const out = values.out === undefined ? join(repoRoot, DEFAULT_OUT) : resolve(values.out);
  // 자식이 새로 쓴 파일만 옮긴다. 시험이 건너뛰어도 옛 파일을 성공으로 읽지 않는다.
  const workDir = mkdtempSync(join(tmpdir(), "type-variety-base-"));
  const captured = join(workDir, "base-dump.json");
  try {
    const vitest = join(dirname(createRequire(join(repoRoot, "package.json")).resolve("vitest/package.json")), "vitest.mjs");
    // 메인 체크아웃에서 돌릴 때 다른 worktree 의 같은 시험이 같은 파일에 쓰지 않게 뺀다.
    const child = spawnSync(process.execPath, [vitest, "run", CAPTURE_TEST, "--exclude", ".worktrees/**"], {
      cwd: repoRoot,
      encoding: "utf8",
      maxBuffer: 64 * 1024 * 1024,
      env: {
        ...process.env,
        TYPE_VARIETY_CAPTURE_BASE: "1",
        TYPE_VARIETY_BASE_COMMIT: baseCommit,
        TYPE_VARIETY_BASE_OUT: captured,
      },
    });
    if (child.status !== 0 || !existsSync(captured)) {
      const output = `${child.stdout ?? ""}\n${child.stderr ?? ""}`.trim().split("\n").slice(-60);
      return { exitCode: 1, lines: ["실패: 덤프를 뽑지 못했다.", ...output, ...(child.error ? [child.error.message] : [])] };
    }
    mkdirSync(dirname(out), { recursive: true });
    copyFileSync(captured, out);
    return { exitCode: 0, lines: [`덤프를 썼다: ${out}`] };
  } finally {
    rmSync(workDir, { recursive: true, force: true });
  }
};

runAsEntry(import.meta.url, main);
