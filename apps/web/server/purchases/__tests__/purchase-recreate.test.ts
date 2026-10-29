import { readdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it, vi } from "vitest";

import type { D1Database } from "@/lib/db/d1";
import { sqliteD1UpTo, tableColumns } from "@/lib/__tests__/sqliteD1";
import { FORTUNE_CALENDAR_PURCHASE_COLUMNS, PURCHASES_PERIOD_UNIQUE_INDEX } from "@/server/purchases/purchase-store";

// 구매 저장소 모듈이 끌어오는 D1 바인딩 모듈은 `@opennextjs/cloudflare` 를 불러온다.
// 이 시험은 상수만 읽으므로 바인딩이 없는 쪽으로 대체해 그 모듈을 불러오지 않게 한다.
vi.mock("@/lib/db", () => ({ d1Binding: () => null }));

interface SqliteStatement {
  all(...values: unknown[]): unknown[];
  run(...values: unknown[]): unknown;
}
interface SqliteDatabase {
  exec(sql: string): void;
  prepare(sql: string): SqliteStatement;
}

const MIGRATIONS = fileURLToPath(new URL("../../../migrations", import.meta.url));
const MIGRATION_0006 = "0006_fortune_calendar.sql";

/** 0006 이관을 아직 적용하지 않은 채로 둘 수 있게 번호 이하 이관만 적용한 원본 SQLite 다. */
function rawSqliteUpTo(lastMigration: number): SqliteDatabase {
  const { DatabaseSync } = createRequire(import.meta.url)("node:sqlite") as {
    DatabaseSync: new (location: string) => SqliteDatabase;
  };
  const sqlite = new DatabaseSync(":memory:");
  const files = readdirSync(MIGRATIONS)
    .filter((file) => file.endsWith(".sql") && Number(/^(\d+)_/.exec(file)?.[1]) <= lastMigration)
    .sort();
  for (const file of files) {
    sqlite.exec(readFileSync(path.join(MIGRATIONS, file), "utf8"));
  }
  return sqlite;
}

const OLD_COLUMNS =
  "id, product_id, target_id, transaction_id, settled, paid_at, amount, payment_id, refunded_at, consented_at, opened_at, refund_claimed_at, refund_inquiry_at";

function insertOldRow(sqlite: SqliteDatabase, values: unknown[]): void {
  sqlite.prepare(`insert into purchases (${OLD_COLUMNS}) values (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(...values);
}

/** 0005 까지 적용한 raw DB 에 결제 확인 행 하나와 결제 전 행 둘을 넣는다. 결제 아이디가 비는 행이 둘이다. */
function seedOldRows(sqlite: SqliteDatabase): void {
  insertOldRow(sqlite, ["p1", "luck-deep", "r-1", "tx-1", 1, "2026-10-01T00:00:00.000Z", 1000, "pay-1", null, "2026-10-01T00:00:00.000Z", "2026-10-02T00:00:00.000Z", null, null]);
  insertOldRow(sqlite, ["p2", "match-deep", "m-1", null, 0, "2026-10-03T00:00:00.000Z", null, null, null, null, null, null, null]);
  insertOldRow(sqlite, ["p3", "luck-deep", "r-2", null, 0, "2026-10-04T00:00:00.000Z", null, null, null, null, null, null, null]);
}

const query = (sqlite: SqliteDatabase, sql: string) => sqlite.prepare(sql).all();

const readOldColumns = (sqlite: SqliteDatabase) => query(sqlite, `select ${OLD_COLUMNS} from purchases order by id`);

interface ColumnInfo {
  name: string;
  type: string;
  not_null: number;
  dflt_value: string | null;
  pk: number;
}

// `alter table add column` 으로 더한 옛 칸은 type 이 INTEGER·TEXT 대문자로 읽히는 차이가 있어 소문자로 맞춰 견준다.
const columnInfo = async (db: D1Database): Promise<ColumnInfo[]> =>
  (
    await db
      .prepare(
        `select name, lower(type) as type, "notnull" as not_null, dflt_value, pk from pragma_table_info('purchases') order by cid`,
      )
      .run<ColumnInfo>()
  ).results;

const indexes = async (db: D1Database) =>
  (
    await db
      .prepare(`select name, sql from sqlite_master where type = 'index' and tbl_name = 'purchases' order by name`)
      .run<{ name: string; sql: string | null }>()
  ).results;

const foldSpaces = (sql: string | null) => (sql ?? "").replace(/\s+/g, " ").trim();

describe("purchases 다시 만들기: 표 모양", () => {
  it("0005 까지 적용한 DB 와 0006 까지 적용한 DB 의 구매 표 칸을 견주면 period_key 와 viewer_result_id 만 더 생긴다", async () => {
    const before = await columnInfo(sqliteD1UpTo(5));
    // 뒤 이관(0007)이 칸을 더해도 0006 이 더한 칸만 보도록 6번까지 적용한 DB 와 견준다.
    const after = await columnInfo(sqliteD1UpTo(6));

    const added = after.filter((column) => !before.some((old) => old.name === column.name));
    expect(added.map((column) => column.name)).toEqual([...FORTUNE_CALENDAR_PURCHASE_COLUMNS]);
    expect(after.slice(0, before.length)).toEqual(before);
  });

  it("0005 까지 적용한 DB 와 0006 까지 적용한 DB 의 구매 표 색인을 견주면 새 둘이 생기고 표 제약의 자동 색인만 사라진다", async () => {
    const before = await indexes(sqliteD1UpTo(5));
    const after = await indexes(sqliteD1UpTo(6));

    const names = (list: typeof before) => list.map((index) => index.name);
    expect(names(after).filter((name) => !names(before).includes(name))).toEqual([
      "purchases_period_idx",
      PURCHASES_PERIOD_UNIQUE_INDEX,
    ]);
    expect(names(before).filter((name) => !names(after).includes(name))).toEqual(["sqlite_autoindex_purchases_2"]);
    const paymentIdIndex = (list: typeof before) =>
      foldSpaces(list.find((index) => index.name === "purchases_payment_id_unique")?.sql ?? null);
    expect(paymentIdIndex(after)).toBe(paymentIdIndex(before));
  });

  it("0005 까지 적용한 DB 와 0006 까지 적용한 DB 모두 구매 표에 트리거가 없다", async () => {
    const triggers = async (db: D1Database) =>
      (await db.prepare(`select name from sqlite_master where type = 'trigger' order by name`).run<{ name: string }>())
        .results;

    expect([await triggers(sqliteD1UpTo(5)), await triggers(sqliteD1UpTo(6))]).toEqual([[], []]);
  });

  it("0006 까지 적용한 DB 의 새 표 일곱은 ADR 6절과 같은 칸 이름을 같은 순서로 가진다", async () => {
    const columns = await tableColumns(sqliteD1UpTo(6));

    const created = Object.fromEntries(
      Object.entries(columns).filter(([table]) => !["purchases", "readings", "matches"].includes(table)),
    );
    expect(created).toEqual({
      period_deep_snapshots: ["purchase_id", "content", "created_at"],
      work_groups: ["id", "creator_result_id", "created_at", "next_member_no", "create_request_id"],
      work_group_members: ["group_id", "result_id", "member_no", "joined_at", "join_request_id"],
      group_deep_kept_panels: [
        "purchase_id",
        "group_id",
        "group_created_at",
        "viewer_result_id",
        "viewer_member_no",
        "year",
        "reason",
        "kept_at",
      ],
      group_deep_kept_peers: ["purchase_id", "peer_result_id", "peer_member_no", "content"],
      weekly_views: ["kind", "target_id", "week_start", "first_viewed_at"],
      revisit_reports: ["report", "target", "kind", "denominator", "numerator", "rate_percent", "ran_at"],
    });
  });
});

describe("purchases 다시 만들기: 이미 쌓인 행", () => {
  it("0005 까지 쌓인 luck-deep·match-deep 행에 0006 을 적용하면 행 수와 옛 칸 값이 그대로고 새 두 칸은 null 이다", () => {
    const sqlite = rawSqliteUpTo(5);
    seedOldRows(sqlite);
    const before = readOldColumns(sqlite);

    sqlite.exec(readFileSync(path.join(MIGRATIONS, MIGRATION_0006), "utf8"));

    expect(readOldColumns(sqlite)).toEqual(before);
    expect(before).toHaveLength(3);
    expect(query(sqlite, "select period_key, viewer_result_id from purchases order by id")).toEqual([
      { period_key: null, viewer_result_id: null },
      { period_key: null, viewer_result_id: null },
      { period_key: null, viewer_result_id: null },
    ]);
  });

  it("0006 을 적용한 뒤에도 결제 아이디가 같은 행을 하나 더 넣으면 유일성 오류가 나고 결제 아이디가 빈 행은 여럿 들어간다", () => {
    const sqlite = rawSqliteUpTo(5);
    seedOldRows(sqlite);
    sqlite.exec(readFileSync(path.join(MIGRATIONS, MIGRATION_0006), "utf8"));

    insertOldRow(sqlite, ["p4", "match-deep", "m-2", null, 0, "2026-10-05T00:00:00.000Z", null, null, null, null, null, null, null]);
    expect(() =>
      insertOldRow(sqlite, ["p5", "match-deep", "m-3", null, 1, "2026-10-05T00:00:00.000Z", 1000, "pay-1", null, null, null, null, null]),
    ).toThrow(/UNIQUE constraint failed/);
  });
});

describe("purchases 다시 만들기: 같은 대상·기간의 유일성", () => {
  const insertPeriodRow = (
    sqlite: SqliteDatabase,
    id: string,
    product: string,
    target: string,
    periodKey: string | null,
    refundedAt: string | null = null,
  ) =>
    sqlite
      .prepare(
        "insert into purchases (id, product_id, target_id, settled, paid_at, period_key, refunded_at) values (?, ?, ?, 1, '2026-10-05T00:00:00.000Z', ?, ?)",
      )
      .run(id, product, target, periodKey, refundedAt);

  const migrated = (): SqliteDatabase => {
    const sqlite = rawSqliteUpTo(5);
    sqlite.exec(readFileSync(path.join(MIGRATIONS, MIGRATION_0006), "utf8"));
    return sqlite;
  };

  it("같은 상품·대상의 luck-deep 행을 하나 더 넣으면 유일성 오류가 난다", () => {
    const sqlite = migrated();
    insertPeriodRow(sqlite, "a", "luck-deep", "r-1", null);

    expect(() => insertPeriodRow(sqlite, "b", "luck-deep", "r-1", null)).toThrow(/UNIQUE constraint failed/);
  });

  it("week-deep 행은 기간 키가 다르면 같은 궁합에 여러 행이 들어간다", () => {
    const sqlite = migrated();
    insertPeriodRow(sqlite, "a", "week-deep", "m-1", "2026-10-12");
    insertPeriodRow(sqlite, "b", "week-deep", "m-1", "2026-10-19");

    expect(query(sqlite, "select id from purchases order by id")).toEqual([{ id: "a" }, { id: "b" }]);
  });

  it("같은 기간에 환불되지 않은 week-deep 행이 있으면 둘째 행은 거절되고 환불된 뒤에는 다시 들어간다", () => {
    const sqlite = migrated();
    insertPeriodRow(sqlite, "a", "week-deep", "m-1", "2026-10-12");
    expect(() => insertPeriodRow(sqlite, "b", "week-deep", "m-1", "2026-10-12")).toThrow(/UNIQUE constraint failed/);

    sqlite.prepare("update purchases set refunded_at = '2026-10-13T00:00:00.000Z' where id = 'a'").run();
    insertPeriodRow(sqlite, "c", "week-deep", "m-1", "2026-10-12");

    expect(query(sqlite, "select id from purchases order by id")).toEqual([{ id: "a" }, { id: "c" }]);
  });
});
