// @vitest-environment node
/**
 * 연기 테스트 표지 인수 시험이 기대는 실행 환경을 확인한다.
 * 시험 대역의 batch 가 한 트랜잭션인지, 연기 테스트 CLI 가 브라우저를 띄우기 전에 모듈을 올리는지를 본다.
 * 구현 task 가 스텁을 채워도 이 파일은 깨지면 안 되므로 스텁 몸체에 기대는 단언은 두지 않는다.
 */
import { spawnSync } from "node:child_process";

import { describe, expect, it, vi } from "vitest";

import { sqliteD1 } from "@/lib/__tests__/sqliteD1";
import { countingD1 } from "@/test-support/smoke-marker";

import { countRows, insertReadingStatement, repoRoot } from "./support/shared";

vi.setConfig({ testTimeout: 120_000 });

describe("env: 연기 테스트 표지 시험 환경", () => {
  it("env: sqliteD1 batch 는 한 트랜잭션이다", async () => {
    const db = countingD1(sqliteD1());
    const now = new Date("2026-11-14T21:00:00+09:00");
    const before = await countRows(db, "readings");

    await expect(
      db.batch([
        insertReadingStatement(db, "env-a", now),
        db.prepare("insert into smoke_env_no_such_table (x) values (?)").bind("x"),
      ]),
    ).rejects.toThrow();
    const afterFailure = await countRows(db, "readings");
    // 양성 대조다. 실패한 batch 뒤에 트랜잭션이 열린 채 남지 않았고 정상 batch 는 둘 다 남는다.
    await db.batch([insertReadingStatement(db, "env-b", now), insertReadingStatement(db, "env-c", now)]);
    const afterSuccess = await countRows(db, "readings");

    expect({ afterFailure, afterSuccess }).toEqual({ afterFailure: before, afterSuccess: before + 2 });
  });

  it("env: 연기 테스트 CLI 는 브라우저 없이 모듈을 올린다", () => {
    const env = { ...process.env };
    delete env.SMOKE_MARKER_TOKEN;

    const result = spawnSync(process.execPath, ["scripts/smoke.mjs", "--base-url", "https://smoke-target.test"], {
      cwd: repoRoot(),
      env,
      timeout: 30_000,
      encoding: "utf8",
    });

    expect({ error: result.error, status: result.status, usageLine: result.stderr.includes("모드 플래그") }).toEqual({
      error: undefined,
      status: 2,
      usageLine: true,
    });
  });
});
