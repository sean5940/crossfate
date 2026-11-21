// 연기 테스트 표지 2증분 인수 시험(scripts-smoke-mjs-db-i2)이 함께 쓰는 지원 모듈이다.
// 1증분 지원 모듈과 값이 달라(실행 아이디 날짜) 이 에픽 디렉터리에 따로 둔다.
import { inspect } from "node:util";

import { vi } from "vitest";

export const TEST_SECRET = "crossfate-acceptance-smoke-secret-0123456789";
export const RUN_A = "smoke-20261115T120000Z-a1b2c3";

/** console 의 log·warn·error 를 모아 한 줄씩 돌려준다. 끝나면 원래 console 로 되돌린다. */
export async function collectLogs(run: () => Promise<void>): Promise<string[]> {
  const logs: string[] = [];
  const spies = (["log", "warn", "error"] as const).map((method) =>
    vi.spyOn(console, method).mockImplementation((...args: unknown[]) => {
      logs.push(args.map((arg) => (typeof arg === "string" ? arg : inspect(arg))).join(" "));
    }),
  );
  try {
    await run();
  } finally {
    for (const spy of spies) spy.mockRestore();
  }
  return logs;
}
