import { describe, expect, it, vi } from "vitest";

import type { D1Database } from "@/lib/db/d1";
import { OPEN_STEP_PURCHASE_COLUMNS } from "@/server/purchases/purchase-store";

import { sqliteD1, sqliteD1UpTo, tableColumns } from "./sqliteD1";

// 구매 저장소 모듈이 끌어오는 D1 바인딩 모듈은 `@opennextjs/cloudflare` 를 불러온다.
// 이 시험은 상수만 읽으므로 바인딩이 없는 쪽으로 대체해 그 모듈을 불러오지 않게 한다.
vi.mock("@/lib/db", () => ({ d1Binding: () => null }));

const purchaseColumns = async (db: D1Database) => (await tableColumns(db)).purchases ?? [];

describe("이관 번호를 지정하는 시험 DB", () => {
  // 상수가 0005 이관의 실제 칸과 어긋나면 이 비교가 깨진다.
  // 0005 가 아직 운영에 닿지 않았을 때의 표 모양을 시험에서 만들려고 4번까지만 적용한 DB 와 견준다.
  // 모두 적용한 DB 에는 뒤 이관(0006)의 칸도 있어 5번까지 적용한 DB 와 견준다.
  it("0004 까지만 적용한 DB 와 0005 까지 적용한 DB 의 구매 표를 견주면 0005 가 더하는 칸 셋만 차이로 나온다", async () => {
    const upTo4 = await purchaseColumns(sqliteD1UpTo(4));
    const upTo5 = await purchaseColumns(sqliteD1UpTo(5));

    expect(upTo5.filter((column) => !upTo4.includes(column))).toEqual([...OPEN_STEP_PURCHASE_COLUMNS]);
  });

  // 경계는 4 와 3 한 쌍으로 본다. 4 를 줬는데 4번 이관이 빠지면 번호 비교가 "이하" 에서 "미만" 으로 바뀐 것이다.
  it("이관 번호 4 를 주면 4번 이관이 더하는 동의 시각 칸이 있고 3 을 주면 없다", async () => {
    const hasConsentedAt = async (lastMigration: number) =>
      (await purchaseColumns(sqliteD1UpTo(lastMigration))).includes("consented_at");

    expect([await hasConsentedAt(3), await hasConsentedAt(4)]).toEqual([false, true]);
  });

  // 칸 순서는 0001 이 만든 칸 뒤에 0002·0004·0005 가 `alter table add column` 으로 더한 순서다.
  // 적용된 이관은 고치지 않으므로 0005 까지로 고정하면 뒤에 이관이 더해져도 이 기대값은 그대로다.
  it("0005 까지 적용한 DB 에서 표마다 칸 이름을 정의한 순서대로 낸다", async () => {
    expect(await tableColumns(sqliteD1UpTo(5))).toEqual({
      readings: ["id", "nickname", "input", "created_at"],
      matches: ["id", "reading_a", "reading_b", "created_at"],
      purchases: [
        "id",
        "product_id",
        "target_id",
        "transaction_id",
        "settled",
        "paid_at",
        "amount",
        "payment_id",
        "refunded_at",
        "consented_at",
        "opened_at",
        "refund_claimed_at",
        "refund_inquiry_at",
      ],
    });
  });

  // `autoincrement` 칸이 있는 표를 만들면 SQLite 가 내부 표 `sqlite_sequence` 를 함께 만든다.
  // wrangler 가 만드는 이관 기록 표 `d1_migrations` 는 이 시험이 직접 만든다. `counters` 는 빠지지 않고 남아야 하는 비교 대상이다.
  it("autoincrement 표와 d1_migrations 표를 더하면 sqlite_sequence 와 d1_migrations 는 빠지고 나머지 표 이름이 모두 나온다", async () => {
    const db = sqliteD1UpTo(5);
    await db.prepare("create table counters (id integer primary key autoincrement, label text)").run();
    await db.prepare("create table d1_migrations (name text)").run();

    expect(Object.keys(await tableColumns(db)).sort()).toEqual(["counters", "matches", "purchases", "readings"]);
  });
});
