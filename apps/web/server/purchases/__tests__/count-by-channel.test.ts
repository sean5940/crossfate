import { describe, expect, it } from "vitest";

import { numberedD1 } from "@/lib/__tests__/numberedD1";
import type { D1Database } from "@/lib/db/d1";
import { countConfirmedByChannel } from "@/server/purchases/count-by-channel";

interface Row {
  id: string;
  settled?: number;
  paidAt?: string;
  refundedAt?: string | null;
  channel?: "domestic" | "eximbay";
}

async function dbWith(rows: readonly Row[]): Promise<D1Database> {
  const db = numberedD1();
  for (const row of rows) {
    await db
      .prepare(
        "insert into purchases (id, product_id, target_id, settled, paid_at, amount, payment_id, refunded_at, currency, pay_channel) values (?1, 'luck-deep', ?2, ?3, ?4, 199, ?5, ?6, 'USD', ?7)",
      )
      .bind(
        row.id,
        `subject-${row.id}`,
        row.settled ?? 1,
        row.paidAt ?? "2026-11-02T01:00:00.000Z",
        `pay-${row.id}`,
        row.refundedAt ?? null,
        row.channel ?? "eximbay",
      )
      .run();
  }
  return db;
}

describe("채널별 결제 확인 건수", () => {
  it("환불된 구매도 결제 확인 건수에 들어간다", async () => {
    const db = await dbWith([{ id: "a" }, { id: "b", refundedAt: "2026-11-03T01:00:00.000Z" }]);

    const result = await countConfirmedByChannel(db, "eximbay");

    expect(result.count).toBe(2);
  });

  it("환불된 구매 수를 따로 낸다", async () => {
    const db = await dbWith([{ id: "a" }, { id: "b", refundedAt: "2026-11-03T01:00:00.000Z" }]);

    const result = await countConfirmedByChannel(db, "eximbay");

    expect(result.refunded).toBe(1);
  });

  it("결제 확인 전 구매와 다른 채널 구매는 세지 않는다", async () => {
    const db = await dbWith([{ id: "a" }, { id: "pending", settled: 0 }, { id: "home", channel: "domestic" }]);

    const result = await countConfirmedByChannel(db, "eximbay");

    expect(result.purchases.map((purchase) => purchase.id)).toEqual(["a"]);
  });

  // 문자열로 견주면 +09:00 꼴(실제로는 01:00Z)이 02:00Z 꼴보다 뒤로 간다.
  it("결제 시각 표기에 오프셋이 섞여 있어도 실제 시각 순서로 나열한다", async () => {
    const db = await dbWith([
      { id: "later", paidAt: "2026-11-02T02:00:00.000Z" },
      { id: "earlier", paidAt: "2026-11-02T10:00:00+09:00" },
    ]);

    const result = await countConfirmedByChannel(db, "eximbay");

    expect(result.purchases.map((purchase) => purchase.id)).toEqual(["earlier", "later"]);
  });

  it("결제 시각을 저장된 문자열 그대로 낸다", async () => {
    const db = await dbWith([{ id: "a", paidAt: "2026-11-02T10:00:00+09:00" }]);

    const result = await countConfirmedByChannel(db, "eximbay");

    expect(result.purchases.map((purchase) => purchase.paidAt)).toEqual(["2026-11-02T10:00:00+09:00"]);
  });
});

describe("KST 날짜 구간 안의 결제 확인 건수", () => {
  // 첫날 2026-11-20 의 00:00 KST 는 2026-11-19T15:00:00Z 이다. 이틀 구간은 2026-11-21T15:00:00Z 직전에 끝난다.
  const twoDays = { firstDay: "2026-11-20", days: 2 };

  it("첫날 00:00 KST 에 결제한 구매는 세고 그 1초 전 구매는 세지 않는다", async () => {
    const db = await dbWith([
      { id: "before", paidAt: "2026-11-19T14:59:59.000Z" },
      { id: "first", paidAt: "2026-11-19T15:00:00.000Z" },
    ]);

    const result = await countConfirmedByChannel(db, "eximbay", twoDays);

    expect(result.purchases.map((purchase) => purchase.id)).toEqual(["first"]);
  });

  it("구간이 끝나는 자정 구매는 세지 않고 그 1초 전 구매는 센다", async () => {
    const db = await dbWith([
      { id: "last", paidAt: "2026-11-21T14:59:59.000Z" },
      { id: "end", paidAt: "2026-11-21T15:00:00.000Z" },
    ]);

    const result = await countConfirmedByChannel(db, "eximbay", twoDays);

    expect(result.purchases.map((purchase) => purchase.id)).toEqual(["last"]);
  });

  it("+09:00 꼴로 저장된 결제 시각도 같은 순간의 Z 꼴과 똑같이 구간을 가른다", async () => {
    const db = await dbWith([
      { id: "before", paidAt: "2026-11-19T23:59:59+09:00" },
      { id: "first", paidAt: "2026-11-20T00:00:00+09:00" },
      { id: "end", paidAt: "2026-11-22T00:00:00+09:00" },
    ]);

    const result = await countConfirmedByChannel(db, "eximbay", twoDays);

    expect(result.purchases.map((purchase) => purchase.id)).toEqual(["first"]);
  });

  it("구간 밖 구매는 건수와 환불 건수에서 함께 빠진다", async () => {
    const db = await dbWith([
      { id: "out", paidAt: "2026-11-19T14:00:00.000Z", refundedAt: "2026-11-20T01:00:00.000Z" },
      { id: "in", paidAt: "2026-11-20T01:00:00.000Z" },
      { id: "in-refunded", paidAt: "2026-11-20T02:00:00.000Z", refundedAt: "2026-11-20T03:00:00.000Z" },
    ]);

    const result = await countConfirmedByChannel(db, "eximbay", twoDays);

    expect([result.count, result.refunded]).toEqual([2, 1]);
  });

  it("구간이 있는데 결제 시각에 오프셋이 없으면 조용히 빼지 않고 던진다", async () => {
    const db = await dbWith([{ id: "naive", paidAt: "2026-11-20T01:00:00" }]);

    await expect(countConfirmedByChannel(db, "eximbay", twoDays)).rejects.toThrow("2026-11-20T01:00:00");
  });
});
