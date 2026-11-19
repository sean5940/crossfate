/**
 * wrangler 로 `ReleaseTarget` 을 구현하는 어댑터 (ADR-0043 2.9). 타입과 스텁만 둔다. 본문은 TASK-3 이 채운다.
 * 스텁 메서드는 던지지 않고 타입 기본값을 돌려준다.
 */

import type { ReleaseConfig, ReleaseTarget } from "./types.ts";

export interface CommandRunner {
  run(
    command: string,
    args: readonly string[],
    options: { cwd: string; env: Readonly<Record<string, string | undefined>> },
  ): Promise<{ code: number; stdout: string; stderr: string }>;
}

export function createCloudflareReleaseTarget(_options: {
  runner: CommandRunner;
  config: ReleaseConfig;
  env: Readonly<Record<string, string | undefined>>;
  cwd: string;
}): ReleaseTarget {
  return {
    whoami: () => Promise.resolve(false),
    deployPreview: () => Promise.resolve({ versionId: "", url: "" }),
    listPendingMigrations: () => Promise.resolve([]),
    applyMigrations: () => Promise.resolve({ ok: false, error: null }),
    recordRewindPoint: () => Promise.resolve(""),
    activeDeployment: () => Promise.resolve({ versionId: "", commit: null }),
    promote: () => Promise.resolve({ versionId: "", commit: null }),
    activate: () => Promise.resolve(),
  };
}

/** 스텁은 빈 목록이다. */
export function parsePendingMigrations(_stdout: string): string[] {
  return [];
}

/** 북마크가 없으면 throw 해야 한다. 스텁은 빈 글이다. */
export function parseBookmark(_stdout: string): string {
  return "";
}
