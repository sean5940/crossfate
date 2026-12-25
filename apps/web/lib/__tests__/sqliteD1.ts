/**
 * 테스트용 D1. Node 내장 SQLite 에 migrations 폴더의 파일을 순서대로 적용한다.
 *
 * D1 도 SQLite 라서 upsert·부분 unique 인덱스·`returning` 의 동작을 실제 SQL 로 확인할 수 있다.
 * `node:sqlite` 는 @types/node 20 에 타입이 없어 필요한 모양만 직접 적는다.
 */

import { readdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

import type { D1Database } from "../db/d1";

interface SqliteStatement {
  all(...values: unknown[]): unknown[];
  get(...values: unknown[]): unknown;
  run(...values: unknown[]): { changes: number | bigint };
}
interface SqliteDatabase {
  exec(sql: string): void;
  prepare(sql: string): SqliteStatement;
}

const MIGRATIONS = fileURLToPath(new URL("../../migrations", import.meta.url));
/** 승인을 기다리느라 이관에 넣지 않은 종과 소원줄의 표다. */
const BELL_SCHEMA = fileURLToPath(new URL("../../server/bell/schema", import.meta.url));

/** 이관 파일 이름 맨 앞의 번호다. `0004_purchase_consent.sql` 이면 4 다. */
function migrationNumber(file: string): number | null {
  const digits = /^(\d+)_/.exec(file)?.[1];
  return digits === undefined ? null : Number(digits);
}

function openSqliteD1(include: (file: string) => boolean, extra: readonly string[] = []): D1Database {
  const { DatabaseSync } = createRequire(import.meta.url)("node:sqlite") as {
    DatabaseSync: new (location: string) => SqliteDatabase;
  };
  const sqlite = new DatabaseSync(":memory:");
  for (const file of readdirSync(MIGRATIONS).filter((f) => f.endsWith(".sql") && include(f)).sort()) {
    sqlite.exec(readFileSync(path.join(MIGRATIONS, file), "utf8"));
  }
  for (const file of extra) sqlite.exec(readFileSync(file, "utf8"));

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
    // D1 의 묶음은 한 트랜잭션이다. 문장 사이에 다른 요청이 끼지 않게 쉬지 않고 차례로 돌린다.
    batch: <T>(statements: ReturnType<typeof statement>[]) => Promise.all(statements.map((s) => s.run<T>())),
  };
}

/** migrations 폴더의 이관을 모두 적용한 DB 다. */
export function sqliteD1(): D1Database {
  return openSqliteD1(() => true);
}

/** 이관을 모두 적용하고 종과 소원줄의 표까지 만든 DB 다. 표가 이관으로 들어가면 지우고 `sqliteD1` 을 쓴다. */
export function sqliteD1WithBells(): D1Database {
  return openSqliteD1(() => true, readdirSync(BELL_SCHEMA).map((file) => path.join(BELL_SCHEMA, file)));
}

/**
 * 번호가 `lastMigration` 이하인 이관까지만 적용한 DB 다. 번호가 같은 이관은 포함한다.
 * 새 이관이 아직 운영에 닿기 전의 표 모양에서 코드가 도는지 볼 때 쓴다.
 */
export function sqliteD1UpTo(lastMigration: number): D1Database {
  return openSqliteD1((file) => {
    const number = migrationNumber(file);
    return number !== null && number <= lastMigration;
  });
}

/**
 * 표 이름마다 칸 이름을 정의 순서대로 낸다.
 * `sqlite_` 로 시작하는 내부 표(`sqlite_sequence` 등)와 wrangler 의 이관 기록 표(`d1_migrations`)는 뺀다.
 */
export async function tableColumns(db: D1Database): Promise<Record<string, string[]>> {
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
