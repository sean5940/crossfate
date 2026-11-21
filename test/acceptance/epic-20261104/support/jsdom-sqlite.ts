/**
 * `@/lib/__tests__/sqliteD1` 의 jsdom 용 대체 모듈 값이다.
 *
 * 원본은 모듈을 읽는 순간 `new URL("../../migrations", import.meta.url)` 로 이관 폴더를 푼다.
 * jsdom 환경에서는 vite 가 이 꼴을 `http://localhost:3000/@fs/...` 로 바꿔 `fileURLToPath` 가 던진다.
 * TASK-0a 시험 진입점은 `numberedD1` 을 정적 import 하고 그 안에서 원본을 읽으므로 jsdom 파일이 진입점을 읽는 순간 던질 수 있다.
 * 이 모듈은 같은 일을 하되 이관 폴더를 `dirname(fileURLToPath(import.meta.url))` 에서 올라가 푼다. 원본을 import 하지 않는다.
 *
 * 쓰는 시험 파일은 머리에 아래 줄을 더한다(상대 경로는 `test/acceptance/epic-20261104/` 바로 아래 시험 파일 기준).
 *
 *   vi.mock("@/lib/__tests__/sqliteD1", async () => (await import("./support/jsdom-sqlite")).sqliteD1ModuleForJsdom);
 *
 * `numberedD1` 은 상대 경로 `./sqliteD1` 로 원본을 읽지만 vitest 는 모듈을 절대 경로로 풀어 같은 대체가 걸린다.
 * `node:sqlite` 타입은 @types/node 20 에 없어 필요한 모양만 적는다. apps/web 의 타입은 `import type` 으로만 가져온다.
 */

import { readdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import type { D1Database } from "@/lib/db/d1";

interface SqliteStatement {
  all(...values: unknown[]): unknown[];
  get(...values: unknown[]): unknown;
  run(...values: unknown[]): { changes: number | bigint };
}
interface SqliteDatabase {
  exec(sql: string): void;
  prepare(sql: string): SqliteStatement;
}

const HERE = dirname(fileURLToPath(import.meta.url));
const MIGRATIONS = resolve(HERE, "../../../../apps/web/migrations");

/** 이관 파일 이름 맨 앞의 번호다. `0004_purchase_consent.sql` 이면 4 다. */
function migrationNumber(file: string): number | null {
  const digits = /^(\d+)_/.exec(file)?.[1];
  return digits === undefined ? null : Number(digits);
}

function openSqliteD1(include: (file: string) => boolean): D1Database {
  const { DatabaseSync } = createRequire(join(HERE, "jsdom-sqlite.ts"))("node:sqlite") as {
    DatabaseSync: new (location: string) => SqliteDatabase;
  };
  const sqlite = new DatabaseSync(":memory:");
  for (const file of readdirSync(MIGRATIONS).filter((f) => f.endsWith(".sql") && include(f)).sort()) {
    sqlite.exec(readFileSync(join(MIGRATIONS, file), "utf8"));
  }

  const statement = (sql: string, values: unknown[] = []) => {
    const self = {
      bind: (...next: unknown[]) => statement(sql, next),
      first: async <T>() => (sqlite.prepare(sql).get(...values) ?? null) as T | null,
      // D1 의 run() 은 select 문장이면 읽은 행을 results 에 담는다. select 는 바꾼 행이 없어 changes 는 0 이다.
      run: async <T>() =>
        /^\s*select\b/i.test(sql)
          ? { results: sqlite.prepare(sql).all(...values) as T[], meta: { changes: 0 } }
          : { results: [] as T[], meta: { changes: Number(sqlite.prepare(sql).run(...values).changes) } },
    };
    return self;
  };

  return {
    prepare: (sql: string) => statement(sql),
    batch: async <T>(statements: ReturnType<typeof statement>[]) => {
      const out = [];
      for (const s of statements) out.push(await s.run<T>());
      return out;
    },
  } as D1Database;
}

/** migrations 폴더의 이관을 모두 적용한 DB 다. */
function sqliteD1(): D1Database {
  return openSqliteD1(() => true);
}

/** 번호가 `lastMigration` 이하인 이관까지만 적용한 DB 다. 번호가 같은 이관은 포함한다. */
function sqliteD1UpTo(lastMigration: number): D1Database {
  return openSqliteD1((file) => {
    const number = migrationNumber(file);
    return number !== null && number <= lastMigration;
  });
}

/**
 * 표 이름마다 칸 이름을 정의 순서대로 낸다.
 * `sqlite_` 로 시작하는 내부 표와 wrangler 의 이관 기록 표(`d1_migrations`)는 뺀다.
 */
async function tableColumns(db: D1Database): Promise<Record<string, string[]>> {
  const tables = await db
    .prepare(
      `select name from sqlite_master
       where type = 'table' and substr(name, 1, 7) <> 'sqlite_' and name <> 'd1_migrations'
       order by name`,
    )
    .run<{ name: string }>();
  const columns: Record<string, string[]> = {};
  for (const { name } of tables.results) {
    const info = await db.prepare(`select name from pragma_table_info(?) order by cid`).bind(name).run<{ name: string }>();
    columns[name] = info.results.map((column) => column.name);
  }
  return columns;
}

export const sqliteD1ModuleForJsdom = { sqliteD1, sqliteD1UpTo, tableColumns };
