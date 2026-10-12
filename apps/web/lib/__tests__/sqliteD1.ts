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

export function sqliteD1(): D1Database {
  const { DatabaseSync } = createRequire(import.meta.url)("node:sqlite") as {
    DatabaseSync: new (location: string) => SqliteDatabase;
  };
  const sqlite = new DatabaseSync(":memory:");
  for (const file of readdirSync(MIGRATIONS).filter((f) => f.endsWith(".sql")).sort()) {
    sqlite.exec(readFileSync(path.join(MIGRATIONS, file), "utf8"));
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
  };
}
