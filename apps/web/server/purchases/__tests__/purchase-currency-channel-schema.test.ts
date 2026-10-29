import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import type { D1Database } from "@/lib/db/d1";
import { sqliteD1, sqliteD1UpTo } from "@/lib/__tests__/sqliteD1";
import { GLOBAL_LAUNCH_PURCHASE_COLUMNS } from "@/server/purchases/purchase-store";

const MIGRATION_0007 = new URL("../../../migrations/0007_purchase_currency_channel.sql", import.meta.url);

// 이관 파일을 문장 단위로 나눠 이미 만든 DB 에 적용한다. 주석 줄은 뺀다.
async function applyMigration0007(db: D1Database): Promise<void> {
  const statements = readFileSync(MIGRATION_0007, "utf8")
    .replace(/^\s*--.*$/gm, "")
    .split(";")
    .map((statement) => statement.trim())
    .filter((statement) => statement !== "");
  for (const statement of statements) await db.prepare(statement).run();
}

describe("구매 표 이관 0007", () => {
  // 통화·채널 칸에 not null 과 기본값이 없으면 0007 만 먼저 적용된 운영에서 옛 코드의 구매 기록 insert 가 깨진다.
  it("이관을 모두 적용한 DB 의 구매 표에서 통화·채널 칸은 기본값이 있는 not null text 이고 미확인 사유·시도 시각 칸은 null 을 허용하는 text 이다", async () => {
    const db = sqliteD1();
    const columnOf = (name: string) =>
      db
        .prepare(`select lower(type) as type, "notnull", dflt_value from pragma_table_info('purchases') where name = ?`)
        .bind(name)
        .first<{ type: string; notnull: number; dflt_value: string | null }>();

    expect(await Promise.all(GLOBAL_LAUNCH_PURCHASE_COLUMNS.map(columnOf))).toEqual([
      { type: "text", notnull: 1, dflt_value: "'KRW'" },
      { type: "text", notnull: 1, dflt_value: "'domestic'" },
      { type: "text", notnull: 0, dflt_value: null },
      { type: "text", notnull: 0, dflt_value: null },
    ]);
  });

  // 운영에는 0006 까지 적용된 행이 이미 쌓여 있다. 0007 은 그 행을 국내 원화 결제로 읽히게 하고 기존 값은 건드리지 않아야 한다.
  it("0006 까지 적용해 둔 행에 0007 을 적용하면 그 행은 KRW·domestic 이고 미확인 사유·시도 시각은 null 이며 기존 칸 값은 그대로이다", async () => {
    const db = sqliteD1UpTo(6);
    await db
      .prepare(
        `insert into purchases (id, product_id, target_id, settled, paid_at, amount, payment_id)
         values ('legacy', 'luck-deep', 'r-1', 1, '2026-10-01T03:00:00.000Z', 4900, 'pay-1')`,
      )
      .run();
    const readRow = () => db.prepare(`select * from purchases where id = 'legacy'`).first<Record<string, unknown>>();
    const before = await readRow();

    await applyMigration0007(db);

    expect(await readRow()).toEqual({
      ...before,
      currency: "KRW",
      pay_channel: "domestic",
      settle_failure: null,
      settle_checked_at: null,
    });
  });
});
