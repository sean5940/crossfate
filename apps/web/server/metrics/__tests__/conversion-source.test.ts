// @vitest-environment node
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { sqliteD1 } from "@/lib/__tests__/sqliteD1";
import type { D1Database } from "@/lib/db/d1";
import { saveFileDb } from "@/lib/db/file";
import {
  CONVERSION_READ_COLUMNS,
  CONVERSION_SQL,
  createD1ConversionSource,
  createFileConversionSource,
} from "@/server/metrics/conversion-source";

/** `select a, b from t ...` 에서 칸 이름만 꺼낸다. */
function selectedColumns(sql: string): string[] {
  const match = /^select (.+?) from /.exec(sql);
  return (match?.[1] ?? "").split(",").map((column) => column.trim());
}

async function insertPurchase(
  db: D1Database,
  row: { id: string; product: string; target: string; settled: number; refundedAt: string | null; amount: number | null },
): Promise<void> {
  await db
    .prepare(
      "insert into purchases (id, product_id, target_id, settled, paid_at, refunded_at, amount) values (?, ?, ?, ?, ?, ?, ?)",
    )
    .bind(row.id, row.product, row.target, row.settled, "2026-11-03T00:00:00.000Z", row.refundedAt, row.amount)
    .run();
}

describe("전환 대조 소스의 D1 읽기", () => {
  it("D1 문장이 고르는 칸은 구매의 currency 만 빼고 읽기 칸 목록과 같다", () => {
    expect(selectedColumns(CONVERSION_SQL.results)).toEqual([...CONVERSION_READ_COLUMNS.results]);
    expect(selectedColumns(CONVERSION_SQL.purchases)).toEqual(
      CONVERSION_READ_COLUMNS.purchases.filter((column) => column !== "currency"),
    );
  });

  it("D1 문장이 이 에픽이 만든 반응 표 이름을 담지 않는다", () => {
    expect(Object.values(CONVERSION_SQL).join(" ")).not.toContain("result_reactions");
  });

  it("금액이 비어 있는 구매는 금액 0 원으로 읽고 통화는 KRW 로 채운다", async () => {
    const db = sqliteD1();
    await insertPurchase(db, { id: "p1", product: "luck-deep", target: "c1", settled: 1, refundedAt: null, amount: null });

    expect(await createD1ConversionSource(db).listLuckDeepPurchases()).toEqual([
      { id: "p1", targetId: "c1", settled: true, refundedAt: null, amount: 0, currency: "KRW" },
    ]);
  });

  it("luck-deep 구매만 읽고 settled 0 은 결제 확인 전으로 환불 시각은 Date 로 읽는다", async () => {
    const db = sqliteD1();
    await insertPurchase(db, { id: "p1", product: "luck-deep", target: "c1", settled: 0, refundedAt: null, amount: 5000 });
    await insertPurchase(db, {
      id: "p2",
      product: "luck-deep",
      target: "c2",
      settled: 1,
      refundedAt: "2026-11-10T09:00:00+09:00",
      amount: 5000,
    });
    await insertPurchase(db, { id: "p3", product: "match-deep", target: "m1", settled: 1, refundedAt: null, amount: 5000 });

    const purchases = await createD1ConversionSource(db).listLuckDeepPurchases();
    expect(purchases.map((purchase) => [purchase.id, purchase.settled])).toEqual([
      ["p1", false],
      ["p2", true],
    ]);
    expect(purchases[1]?.refundedAt?.toISOString()).toBe("2026-11-10T00:00:00.000Z");
  });

  it("결과 목록은 생성 시각을 Date 로 읽는다", async () => {
    const db = sqliteD1();
    await db
      .prepare("insert into readings (id, nickname, input, created_at) values (?, ?, ?, ?)")
      .bind("c1", null, "{}", "2026-11-03T12:00:00+09:00")
      .run();

    const results = await createD1ConversionSource(db).listPersonalResults();
    expect(results.map((result) => [result.id, result.createdAt.toISOString()])).toEqual([["c1", "2026-11-03T03:00:00.000Z"]]);
  });

  it("생성 시각을 읽지 못하는 결과가 있으면 기간 밖으로 빼지 않고 던진다", async () => {
    const db = sqliteD1();
    await db
      .prepare("insert into readings (id, nickname, input, created_at) values (?, ?, ?, ?)")
      .bind("c1", null, "{}", "not-a-time")
      .run();

    await expect(createD1ConversionSource(db).listPersonalResults()).rejects.toThrow("c1 의 created_at");
  });

  // 인수 TC-020 의 가격 단언 뒤 부분(시드 → 소스 → 읽기)이 예외 없이 도는지는 가격과 무관하게 여기서 지킨다.
  it("결과와 구매를 시드한 뒤 소스로 읽어도 예외 없이 결과 열 건과 구매 목록을 낸다", async () => {
    const db = sqliteD1();
    for (let n = 0; n < 10; n += 1) {
      await db
        .prepare("insert into readings (id, nickname, input, created_at) values (?, ?, ?, ?)")
        .bind(`c${n}`, null, "{}", "2026-11-03T12:00:00+09:00")
        .run();
    }
    await insertPurchase(db, { id: "p1", product: "luck-deep", target: "c0", settled: 1, refundedAt: null, amount: 5000 });

    const source = createD1ConversionSource(db);
    expect((await source.listPersonalResults()).length).toBe(10);
    expect((await source.listLuckDeepPurchases()).length).toBe(1);
  });
});

describe("전환 대조 소스의 파일 읽기", () => {
  it("파일 저장소의 결과와 luck-deep 구매를 같은 꼴로 읽는다", async () => {
    const dir = mkdtempSync(join(tmpdir(), "conversion-source-"));
    try {
      const purchase = (id: string, productId: "luck-deep" | "match-deep", targetId: string, amount: number | null) => ({
        id,
        productId,
        targetId,
        transactionId: null,
        paidAt: "2026-11-03T00:00:00.000Z",
        settled: true,
        amount,
        paymentId: null,
        refundedAt: null,
        consentedAt: null,
      });
      await saveFileDb(
        {
          readings: { c1: { id: "c1", input: { date: "1990-05-15", gender: "female" }, createdAt: "2026-11-03T12:00:00+09:00" } },
          matches: {},
          purchases: {
            a: purchase("p1", "luck-deep", "c1", null),
            b: purchase("p2", "match-deep", "m1", 5000),
          },
          reactions: [],
        },
        dir,
      );

      const source = createFileConversionSource(dir);
      expect((await source.listPersonalResults()).map((result) => [result.id, result.createdAt.toISOString()])).toEqual([
        ["c1", "2026-11-03T03:00:00.000Z"],
      ]);
      expect(await source.listLuckDeepPurchases()).toEqual([
        { id: "p1", targetId: "c1", settled: true, refundedAt: null, amount: 0, currency: "KRW" },
      ]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
