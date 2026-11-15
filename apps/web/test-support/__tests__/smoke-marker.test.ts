// @vitest-environment node
import { describe, expect, it, vi } from "vitest";

import { sqliteD1 } from "@/lib/__tests__/sqliteD1";
import type { D1Database } from "@/lib/db/d1";
import { RESULT_ROW_WRITERS } from "@/server/smoke-marker/result-row-writers";

import { countingD1, createPersonalResultViaRequest } from "../smoke-marker";

// 호출부마다 모듈 캐시를 비우고 서버 액션 import 사슬을 다시 읽어 기본 5초를 넘길 수 있다.
vi.setConfig({ testTimeout: 60_000 });

async function rowCount(db: D1Database, table: "readings" | "smoke_markers"): Promise<number> {
  const row = await db.prepare(`select count(*) as n from ${table}`).first<{ n: number }>();
  return row?.n ?? 0;
}

const insertReading = (db: D1Database, id: string) =>
  db
    .prepare("insert into readings (id, nickname, input, created_at) values (?, ?, ?, ?)")
    .bind(id, null, "{}", "2026-11-14T12:00:00.000Z");

describe("countingD1", () => {
  it("문장 하나를 run 으로 한 번, first 로 한 번 부르면 run 호출만 1 로 센다", async () => {
    const db = countingD1(sqliteD1());
    const statement = db.prepare("select count(*) as n from readings");

    await statement.run();
    await statement.first();

    expect(db.runCalls()).toBe(1);
  });

  it("문장 둘을 batch 로 한 번 보내면 batch 호출이 1 이고 run 호출은 늘지 않는다", async () => {
    const db = countingD1(sqliteD1());

    await db.batch([insertReading(db, "a"), insertReading(db, "b")]);

    expect({ batch: db.batchCalls(), run: db.runCalls() }).toEqual({ batch: 1, run: 0 });
  });

  it("select 를 run 하고 쓰기 문장 셋을 run·batch 로 실행하면 쓰기 호출이 3 이다", async () => {
    const db = countingD1(sqliteD1());

    await db.prepare("select id from readings").run();
    await insertReading(db, "a").run();
    await db.batch([insertReading(db, "b"), db.prepare("delete from readings where id = ?").bind("a")]);

    expect(db.writeCalls()).toBe(3);
  });

  it("batch 안의 문장 하나가 실패하면 batch 가 던지고 앞 문장이 넣은 행도 남지 않는다", async () => {
    const db = countingD1(sqliteD1());

    await expect(
      db.batch([insertReading(db, "kept?"), db.prepare("insert into no_such_table (id) values (?)").bind("x")]),
    ).rejects.toThrow();

    expect(await rowCount(db, "readings")).toBe(0);
  });
});

describe("createPersonalResultViaRequest", () => {
  it.each(RESULT_ROW_WRITERS.map((writer) => [writer]))(
    "%s 를 표지 헤더 없이 부르면 새 결과 행 하나가 생기고 표지 행은 없다",
    async (writer) => {
      const db = countingD1(sqliteD1());
      const before = await rowCount(db, "readings");

      const outcome = await createPersonalResultViaRequest({ db, secret: null, headers: {}, writer });

      expect(outcome.status).toBe(200);
      expect(outcome.resultId).not.toBeNull();
      expect(await rowCount(db, "readings")).toBe(before + 1);
      const row = await db.prepare("select id from readings where id = ?").bind(outcome.resultId).first();
      expect(row).not.toBeNull();
      expect(await rowCount(db, "smoke_markers")).toBe(0);
    },
  );

  it("결과 표가 없는 db 에서 부르면 던지지 않고 500 과 빈 결과 아이디를 돌려준다", async () => {
    const db = countingD1(sqliteD1());
    await db.prepare("drop table readings").run();

    await expect(createPersonalResultViaRequest({ db, secret: null, headers: {} })).resolves.toEqual({
      status: 500,
      resultId: null,
    });
  });

  it("목록에 없는 호출부를 넘기면 던진다", async () => {
    const db = countingD1(sqliteD1());

    await expect(
      createPersonalResultViaRequest({ db, secret: null, headers: {}, writer: "apps/web/lib/store.ts#saveReading" }),
    ).rejects.toThrow();
  });

  it("호출이 끝나면 저장소 대체와 소유 쿠키 열쇠 환경 값이 원래대로 돌아온다", async () => {
    vi.stubEnv("OWNER_SECRET", "before-call");
    try {
      await createPersonalResultViaRequest({ db: countingD1(sqliteD1()), secret: null, headers: {} });

      const { d1Binding } = await import("@/lib/db");
      expect(d1Binding()).toBeNull();
      expect(process.env.OWNER_SECRET).toBe("before-call");
    } finally {
      vi.unstubAllEnvs();
    }
  });
});
