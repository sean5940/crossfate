// @vitest-environment node
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { createD1DrawStore } from "@/server/omikuji/d1-draw-store";

import type { D1Database } from "../db/d1";
import { runDailyCleanup } from "../db/daily-cleanup";
import { sqliteD1 } from "./sqliteD1";

const NOW = new Date("2027-01-10T18:00:00.000Z");
const DAY = 86_400_000;

async function seeded(): Promise<D1Database> {
  const db = sqliteD1();
  const draws = createD1DrawStore(db);
  for (const [n, issuedAt] of [
    [1, new Date(NOW.getTime() - 130 * DAY - 1)],
    [2, new Date(NOW.getTime() - 130 * DAY)],
  ] as const) {
    await draws.issueDraw({
      drawId: `draw-${n}`,
      requestKey: `request-key-0000000${n}`,
      token: `token-${n}`,
      kstDay: "2026-09-02",
      grade: "daeun",
      verseNo: 1,
      issuedAt,
    });
    await draws.ensureShareId(`draw-${n}`);
  }
  for (const [id, createdAt] of [
    ["old", "2024-01-10T17:59:59.999Z"],
    ["fresh", "2024-01-10T18:00:00.000Z"],
  ] as const) {
    await db.prepare("insert into readings (id, nickname, input, created_at) values (?, null, '{}', ?)").bind(id, createdAt).run();
  }
  return db;
}

const idsOf = async (db: D1Database, sql: string) => (await db.prepare(sql).run<{ id: string }>()).results.map((row) => row.id);
const readingIds = (db: D1Database) => idsOf(db, "select id from readings order by id");
const drawIds = (db: D1Database) => idsOf(db, "select draw_id as id from omikuji_draws order by draw_id");
const sharedIds = (db: D1Database) => idsOf(db, "select draw_id as id from omikuji_draw_shares order by draw_id");

/** 문장에 `table` 이 든 batch 만 던지는 DB 다. */
function failing(db: D1Database, table: string): D1Database {
  const failed = new WeakSet<object>();
  const mark = <T extends object>(statement: T, sql: string): T => {
    if (sql.includes(table)) failed.add(statement);
    return statement;
  };
  return {
    prepare: (sql) => {
      const statement = db.prepare(sql);
      const bind = statement.bind.bind(statement);
      return mark({ ...statement, bind: (...values: unknown[]) => mark(bind(...values), sql) }, sql);
    },
    batch: async (statements) => {
      if (statements.some((statement) => failed.has(statement))) throw new Error(`${table} 실패`);
      return db.batch(statements);
    },
  } as D1Database;
}

describe("매일 도는 정리", () => {
  beforeEach(() => {
    vi.spyOn(console, "log").mockImplementation(() => undefined);
    vi.spyOn(console, "error").mockImplementation(() => undefined);
  });
  afterEach(() => vi.restoreAllMocks());

  it("3년이 지난 결과와 130일이 지난 뽑기 기록과 그 공유 행을 지운다", async () => {
    const db = await seeded();

    await runDailyCleanup(db, NOW);

    expect(await readingIds(db)).toEqual(["fresh"]);
    expect(await drawIds(db)).toEqual(["draw-2"]);
    expect(await sharedIds(db)).toEqual(["draw-2"]);
  });

  it("결과 정리가 실패해도 뽑기 기록은 지우고 실패로 끝난다", async () => {
    const db = await seeded();

    await expect(runDailyCleanup(failing(db, "delete from readings"), NOW)).rejects.toThrow("1건");

    expect(await readingIds(db)).toEqual(["fresh", "old"]);
    expect(await drawIds(db)).toEqual(["draw-2"]);
  });

  it("뽑기 기록 정리가 실패해도 결과는 지우고 실패로 끝난다", async () => {
    const db = await seeded();

    await expect(runDailyCleanup(failing(db, "delete from omikuji_slips"), NOW)).rejects.toThrow("1건");

    expect(await readingIds(db)).toEqual(["fresh"]);
    expect(await drawIds(db)).toEqual(["draw-1", "draw-2"]);
  });

  // worker.ts 는 빌드 산출물을 가져와 시험에서 불러올 수 없다. 예약 작업이 이 함수를 부르는지만 글로 본다.
  it("Worker 의 예약 작업이 이 정리를 부른다", () => {
    const worker = readFileSync(fileURLToPath(new URL("../../worker.ts", import.meta.url)), "utf8");

    expect(worker).toMatch(/async scheduled\([^)]*\) \{\s*await runDailyCleanup\(env\.DB, new Date\(\), env\);\s*\}/);
  });
});
