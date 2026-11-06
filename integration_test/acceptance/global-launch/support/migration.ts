/**
 * 시험 대역 `sqliteD1()` 위에 이 에픽 이관(`apps/web/migrations/NNNN_purchase_currency_channel.sql`)을 다루는 도우미다
 * (테스트 계획 4절 "시험 DB", TC-global-launch-018). node 환경 전용이다.
 *
 * `sqliteD1()` 은 migrations 폴더의 파일을 모두 적용하므로 이관 파일이 생기면 그 DB 에 이미 들어 있다.
 * TC-global-launch-018 은 "이관 전 스키마로 넣은 국내 행" 이 필요해서 순서를 나눈다.
 *
 *   const db = preGlobalLaunchD1();            // 이 에픽 이관 바로 앞 번호까지만 적용한 DB
 *   await insertPurchaseRow(db, { ... });      // 이관 전 스키마의 국내 행
 *   await applyGlobalLaunchMigration(db);      // 이 에픽 이관을 더 적용한다
 *   const d1 = numberedD1(db);                 // D1 저장소 SQL 의 ?NNN 자리표시를 받게 감싸 저장소에 넘긴다
 *
 * 이관 파일이 아직 없으면(스텁 단계) `applyGlobalLaunchMigration` 은 아무것도 하지 않고 `{ file: null }` 로 끝난다.
 * 그러면 칸 단언이 예외가 아니라 assertion 으로 실패한다.
 * 이 에픽 이관은 테스트 계획대로 파일 하나라고 본다. 구현이 이관을 두 번호로 나누면 이 도우미를 함께 고친다.
 *
 * `numberedD1` 은 open-to-unlock `sqlite.ts` 의 `createRecordingD1` 과 같은 방법으로 `?NNN` 을 익명 `?` 로 푼다.
 * 그 도우미는 새 DB 를 직접 만들어서 이미 행을 넣은 DB 를 감쌀 수 없어 여기 따로 둔다. 한계도 같다.
 */

import { readdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { sqliteD1, sqliteD1UpTo } from "@/lib/__tests__/sqliteD1";

type D1 = ReturnType<typeof sqliteD1>;
type Statement = ReturnType<D1["prepare"]>;

export const MIGRATIONS_DIR = resolve(dirname(fileURLToPath(import.meta.url)), "../../../../apps/web/migrations");

const GLOBAL_LAUNCH_MIGRATION = /^(\d+)_purchase_currency_channel\.sql$/;

/** 이 에픽 이관 파일 이름이다. 없으면 null, 둘 이상이면 던진다. */
export function purchaseChannelMigrationFile(dir: string = MIGRATIONS_DIR): string | null {
  const found = readdirSync(dir).filter((file) => GLOBAL_LAUNCH_MIGRATION.test(file));
  if (found.length > 1) throw new Error(`이 에픽 이관 파일이 둘 이상이다: ${found.join(", ")}`);
  return found[0] ?? null;
}

/** 이 에픽 이관 바로 앞 번호다. 이관 파일이 없으면 지금 있는 가장 큰 번호다. */
export function lastMigrationBeforeGlobalLaunch(dir: string = MIGRATIONS_DIR): number {
  const file = purchaseChannelMigrationFile(dir);
  const own = file === null ? Number.POSITIVE_INFINITY : Number(GLOBAL_LAUNCH_MIGRATION.exec(file)?.[1]);
  const numbers = readdirSync(dir)
    .map((name) => /^(\d+)_.*\.sql$/.exec(name)?.[1])
    .filter((digits): digits is string => digits !== undefined)
    .map(Number)
    .filter((number) => number < own);
  if (numbers.length === 0) throw new Error(`${dir} 에 이 에픽 앞 이관이 없다`);
  return Math.max(...numbers);
}

/** 이 에픽 이관 바로 앞 번호까지만 적용한 새 메모리 DB 다. */
export function preGlobalLaunchD1(): D1 {
  return sqliteD1UpTo(lastMigrationBeforeGlobalLaunch());
}

/** `--` 줄 주석을 지우고 `;` 로 나눈 문장들이다. 문자열 리터럴 안의 `;` 는 고려하지 않는다. */
export function splitSqlStatements(sql: string): string[] {
  return sql
    .split("\n")
    .map((line) => line.replace(/--.*$/, ""))
    .join("\n")
    .split(";")
    .map((statement) => statement.trim())
    .filter((statement) => statement.length > 0);
}

/** 이 에픽 이관을 문장마다 `prepare(...).run()` 으로 적용한다. 파일이 없으면 아무것도 하지 않는다. */
export async function applyGlobalLaunchMigration(db: D1, dir: string = MIGRATIONS_DIR): Promise<{ file: string | null }> {
  const file = purchaseChannelMigrationFile(dir);
  if (file === null) return { file: null };
  for (const statement of splitSqlStatements(readFileSync(join(dir, file), "utf8"))) {
    await db.prepare(statement).run();
  }
  return { file };
}

function expandNumbered(sql: string, values: unknown[]): { sql: string; values: unknown[] } {
  const expanded: unknown[] = [];
  const text = sql.replace(/\?(\d+)/g, (_match, index: string) => {
    expanded.push(values[Number(index) - 1]);
    return "?";
  });
  return { sql: text, values: expanded.length > 0 ? expanded : values };
}

/** 이미 있는 DB 를 감싸 `?NNN` 자리표시를 받게 한다. 감싼 DB 와 원래 DB 는 같은 표를 본다. */
export function numberedD1(raw: D1): D1 {
  const wrap = (sql: string, values: unknown[]): Statement => {
    const execute = () => {
      const expanded = expandNumbered(sql, values);
      return raw.prepare(expanded.sql).bind(...expanded.values);
    };
    return {
      bind: (...next: unknown[]) => wrap(sql, next),
      first: async <T>() => execute().first<T>(),
      run: async <T>() => execute().run<T>(),
    };
  };
  return { prepare: (sql: string) => wrap(sql, []), batch: raw.batch };
}

/** `purchases` 표의 칸 이름이다. */
export async function purchaseColumns(db: D1): Promise<string[]> {
  const info = await db.prepare("select name from pragma_table_info('purchases') order by cid").run<{ name: string }>();
  return info.results.map((column) => column.name);
}
