import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

const SCRIPT = fileURLToPath(new URL("./refund.mjs", import.meta.url));

function run(args, extraEnv = {}) {
  return spawnSync(process.execPath, [SCRIPT, ...args], {
    env: { PATH: process.env.PATH, ...extraEnv },
    encoding: "utf8",
  });
}

// 두 케이스 모두 포트원과 wrangler 를 부르기 전에 끝나므로 네트워크를 쓰지 않는다.
describe("환불 스크립트 진입점", () => {
  it("인자 없이 실행하면 사용법을 출력하고 종료 코드 1 로 끝난다", () => {
    const result = run([]);
    expect(result.status).toBe(1);
    expect(result.stdout).toContain("사용:");
  });

  it("--local 과 --remote 가 둘 다 없으면 종료 코드 1 로 끝난다", () => {
    const result = run(["pay-1", "--reason", "중복 결제"], { PORTONE_API_SECRET: "dummy" });
    expect(result.status).toBe(1);
    expect(result.stdout).toContain("--local");
  });
});
