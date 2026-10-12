import { readdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { sqliteD1 } from "@/lib/__tests__/sqliteD1";

// `node:sqlite` 는 @types/node 20 에 타입이 없어 `sqliteD1.ts` 처럼 쓰는 모양만 적는다.
interface SqliteStatement {
  run(...values: unknown[]): unknown;
  all(...values: unknown[]): Record<string, unknown>[];
}
interface SqliteDatabase {
  exec(sql: string): void;
  prepare(sql: string): SqliteStatement;
}

const MIGRATIONS = fileURLToPath(new URL("../../../migrations", import.meta.url));
const OPEN_STEP_MIGRATION = "0005_open_step_columns.sql";

function migrationSql(file: string): string {
  return readFileSync(path.join(MIGRATIONS, file), "utf8");
}

describe("구매 표 이관 0005", () => {
  // 세 칸이 not null 이거나 기본값을 요구하면 0005 만 먼저 적용된 운영에서 옛 코드의 구매 기록 insert 가 깨진다.
  it("이관을 모두 적용한 DB 의 구매 표에 열람·환불 처리 중·문의 접수 시각 칸이 text 이고 null 을 허용한다", async () => {
    const db = sqliteD1();
    // `alter table add column` 로 더한 칸은 type 이 대문자(TEXT)로 읽혀 소문자로 맞춰 비교한다.
    const columnOf = (name: string) =>
      db
        .prepare(`select lower(type) as type, "notnull" from pragma_table_info('purchases') where name = ?`)
        .bind(name)
        .first<{ type: string; notnull: number }>();
    const columns = [
      await columnOf("opened_at"),
      await columnOf("refund_claimed_at"),
      await columnOf("refund_inquiry_at"),
    ];

    expect(columns).toEqual([
      { type: "text", notnull: 0 },
      { type: "text", notnull: 0 },
      { type: "text", notnull: 0 },
    ]);
  });

  // 운영에는 0004 까지 적용된 행이 이미 쌓여 있다. 0005 는 그 행의 값을 건드리지 않고 새 칸만 비워 둔 채 더해야 한다.
  it("0004 까지 적용해 둔 행에 0005 를 적용하면 기존 칸 값은 그대로이고 새 칸 셋만 null 이다", () => {
    const { DatabaseSync } = createRequire(import.meta.url)("node:sqlite") as {
      DatabaseSync: new (location: string) => SqliteDatabase;
    };
    const sqlite = new DatabaseSync(":memory:");
    const files = readdirSync(MIGRATIONS).filter((f) => f.endsWith(".sql")).sort();
    for (const file of files.filter((f) => f < OPEN_STEP_MIGRATION)) {
      sqlite.exec(migrationSql(file));
    }
    const insert = sqlite.prepare(
      `insert into purchases
         (id, product_id, target_id, transaction_id, settled, paid_at, amount, payment_id, refunded_at, consented_at)
       values (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    );
    // 결제하고 환불까지 끝낸 행과 무료 기간에 남은 행(결제 정보가 모두 비어 있다)
    insert.run("p-1", "luck-deep", "r-1", "tx-1", 1, "2026-10-01T03:00:00.000Z", 4900, "pay-1", "2026-10-02T03:00:00.000Z", "2026-10-01T02:59:00.000Z");
    insert.run("p-2", "match-deep", "m-1", null, 0, "2026-09-20T03:00:00.000Z", null, null, null, null);
    const readRows = () => sqlite.prepare("select * from purchases order by id").all();
    const before = readRows();

    sqlite.exec(migrationSql(OPEN_STEP_MIGRATION));

    expect(readRows()).toEqual(
      before.map((row) => ({ ...row, opened_at: null, refund_claimed_at: null, refund_inquiry_at: null })),
    );
  });
});
