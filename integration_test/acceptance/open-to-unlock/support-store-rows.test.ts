// @vitest-environment node
/**
 * 구매 행 시드(store-rows.ts)가 약속한 대로 저장소에 들어가는지 확인하는 파일이다.
 * 옛 칸만 쓰는 행이 sqliteD1() 에 들어가 paid_at 원문이 그대로 읽히는지와
 * 파일 시드가 만든 store.json 이 JSON 으로 읽히고 purchases 키 수가 행 수와 같은지를 본다.
 * 새 시각 칸이 필요한 행은 0005 이관이 오기 전에는 못 넣으므로 이 파일의 시드에서 뺀다.
 * 기대값은 지원 모듈의 상수를 쓰지 않고 글자 그대로 적었다.
 */

import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import { afterEach, describe, expect, it } from "vitest";

import { sqliteD1 } from "@/lib/__tests__/sqliteD1";

import { seedD1Rows, seedFileRows } from "./support/store-rows";
import { readPurchaseRow } from "./support/sqlite";

const tempDirs: string[] = [];

afterEach(() => {
  for (const dir of tempDirs.splice(0)) rmSync(dir, { recursive: true, force: true });
});

describe("env: D1 시드", () => {
  it("env: 옛 칸만 쓰는 행은 sqliteD1() 에 들어가고 paid_at 이 넣은 문자열 그대로 읽힌다", async () => {
    const raw = sqliteD1();

    const inserted = await seedD1Rows(raw, { legacyColumnsOnly: true });
    const rows = await Promise.all(
      ["purchase-a", "purchase-c", "purchase-b", "purchase-h", "purchase-f", "purchase-d"].map(async (id) => {
        const row = await readPurchaseRow(raw, id);
        return row === null ? null : { id: row.id, product_id: row.product_id, settled: row.settled, paid_at: row.paid_at };
      }),
    );
    const count = await raw.prepare("select count(*) as n from purchases").first<{ n: number }>();

    expect(inserted).toEqual([
      "purchase-a",
      "purchase-b",
      "purchase-c",
      "purchase-e",
      "purchase-h",
      "purchase-p1",
      "purchase-p2",
      "purchase-p3",
      "purchase-p4",
      "purchase-f",
    ]);
    expect(count).toEqual({ n: 10 });
    expect(rows).toEqual([
      { id: "purchase-a", product_id: "luck-deep", settled: 1, paid_at: "2026-11-02T01:00:00.000Z" },
      { id: "purchase-c", product_id: "luck-deep", settled: 0, paid_at: "2026-11-02T01:00:00.000Z" },
      { id: "purchase-b", product_id: "match-deep", settled: 1, paid_at: "2026-12-02T00:00:00.000Z" },
      { id: "purchase-h", product_id: "luck-deep", settled: 1, paid_at: "2026-12-02T01:00:00.000Z" },
      { id: "purchase-f", product_id: "other-product", settled: 1, paid_at: "2026-11-02T01:00:00.000Z" },
      null,
    ]);
  });
});

describe("env: 파일 시드", () => {
  it("env: seedFileRows 가 쓴 store.json 은 JSON 으로 읽히고 purchases 키 수가 행 수와 같다", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "crossfate-store-rows-"));
    tempDirs.push(dir);

    seedFileRows(dir);
    const parsed = JSON.parse(readFileSync(path.join(dir, "store.json"), "utf8")) as {
      readings: unknown;
      matches: unknown;
      purchases: Record<string, unknown>;
    };

    expect({ readings: parsed.readings, matches: parsed.matches }).toEqual({ readings: {}, matches: {} });
    expect(Object.keys(parsed.purchases)).toHaveLength(10);
    expect(parsed.purchases["luck-deep:luck-subject-c"]).toEqual({
      id: "purchase-d",
      productId: "luck-deep",
      targetId: "luck-subject-c",
      transactionId: null,
      paidAt: "2026-11-02T01:00:00.000Z",
      settled: true,
      amount: 9900,
      paymentId: "payment-d",
      refundedAt: null,
      consentedAt: null,
      openedAt: "2026-11-02T02:00:00.000Z",
      refundClaimedAt: null,
      refundInquiryAt: null,
    });
    expect(parsed.purchases["luck-deep:luck-subject-b"]).toMatchObject({
      id: "purchase-c",
      settled: false,
      paidAt: "2026-11-02T01:00:00.000Z",
      openedAt: null,
    });
  });
});
