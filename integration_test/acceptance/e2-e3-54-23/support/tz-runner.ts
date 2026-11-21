/**
 * 시간대를 바꿔 시험 파일 하나를 자식 프로세스로 돌리는 실행기다.
 *
 * 시험 프로세스의 시간대를 바꾸면 같은 워커에서 도는 다른 시험으로 새어 나간다. 그래서 `TZ` 를 준 새 프로세스로
 * vitest 를 띄워 probe 파일 하나만 돌리고 probe 가 `TZ_PROBE_OUT` 경로에 쓴 JSON 을 읽어 돌려준다.
 * 루트 직접 의존 가운데 별칭과 워크스페이스 해석까지 주면서 TypeScript 를 실행하는 도구는 vitest 뿐이라 새 의존을 더하지 않는다.
 *
 * probe 파일 이름에는 `.test.` 를 넣지 않는다. 부모 실행이 수집하지 않고 자식이 `tz-vitest.config.ts` 의 `include` 로만 수집하게 하려는 것이다.
 */

import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../../..");
const CHILD_CONFIG = resolve(dirname(fileURLToPath(import.meta.url)), "tz-vitest.config.ts");
const VITEST_CLI = join(dirname(createRequire(import.meta.url).resolve("vitest/package.json")), "vitest.mjs");

export interface RunInTimezoneOptions {
  /** 저장소 루트 기준 또는 절대 경로인 probe 파일이다. */
  probe: string;
  /** 자식 프로세스에 줄 `TZ` 값이다. 예: `"Asia/Seoul"`. */
  tz: string;
  /** 자식 환경에 더할 값이다. `TZ`·`TZ_PROBE_OUT` 은 이 실행기가 정한다. */
  env?: Record<string, string>;
}

/** 자식 환경이다. 부모 워커가 심은 `VITEST*` 값이 자식 vitest 의 동작을 바꾸지 않게 지운다. */
function childEnv(tz: string, outFile: string, extra: Record<string, string>): NodeJS.ProcessEnv {
  const env: NodeJS.ProcessEnv = { ...process.env, ...extra, TZ: tz, TZ_PROBE_OUT: outFile, NO_COLOR: "1" };
  for (const key of Object.keys(env)) {
    // 일꾼 수 상한(VITEST_MAX_*·VITEST_MIN_*)은 남긴다. 지우면 자식 vitest 가 코어 수만큼 일꾼을 띄운다.
    if (key.startsWith("VITEST") && !/^VITEST_(MAX|MIN)_(WORKERS|FORKS|THREADS)$/.test(key)) delete env[key];
  }
  return env;
}

/** probe 를 `tz` 시간대로 돌리고 probe 가 쓴 JSON 을 돌려준다. 자식이 실패하면 출력 끝 2KB 를 담아 던진다. */
export function runInTimezone<T = { offset: number; tz: string | null }>({ probe, tz, env = {} }: RunInTimezoneOptions): T {
  const dir = mkdtempSync(join(tmpdir(), "tz-probe-"));
  const outFile = join(dir, "out.json");
  try {
    const result = spawnSync(
      process.execPath,
      [VITEST_CLI, "run", "--config", CHILD_CONFIG, "--root", REPO_ROOT, relative(REPO_ROOT, resolve(REPO_ROOT, probe))],
      { cwd: REPO_ROOT, env: childEnv(tz, outFile, env), timeout: 120_000, encoding: "utf8" },
    );
    if (result.status !== 0) {
      const output = `${result.stdout ?? ""}${result.stderr ?? ""}`.slice(-2048);
      throw new Error(`TZ=${tz} 자식 실행이 종료 코드 ${String(result.status)} 로 끝났다 (${result.error?.message ?? "오류 없음"})\n${output}`);
    }
    return JSON.parse(readFileSync(outFile, "utf8")) as T;
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
