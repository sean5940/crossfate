/**
 * wrangler 판 구매 저장소가 `d1-purchase-store` 와 같은 행에 같은 답을 내는지 본다.
 *
 * wrangler 대신 시험용 SQLite 로 문장을 넘기는 `exec` 를 끼워 `createWranglerD1` 의 JSON 파싱까지 거친다.
 * wrangler 를 실제로 부르지 않는다. wrangler 출력처럼 행 목록이 필요해서 `node:sqlite` 를 이 파일에서 직접 연다.
 */

import { readdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { createWranglerD1 } from "../../../../../scripts/ops/refund-adapters.mjs";
import { createWranglerPurchaseStore } from "../ops-store";

interface SqliteDatabase {
  exec(sql: string): void;
  prepare(sql: string): {
    all(...values: unknown[]): Record<string, unknown>[];
    run(...values: unknown[]): unknown;
  };
}

type SeedRow = Record<string, string | number | null>;

const MIGRATIONS = fileURLToPath(new URL("../../../migrations", import.meta.url));

/** 채우기 기준 배포 시각이다. */
const DEPLOYED_AT = new Date("2026-11-03T00:00:00.000Z");
const DEPLOYED_ISO = "2026-11-03T00:00:00.000Z";
const BEFORE_ISO = "2026-11-02T01:00:00.000Z";
const OPENED_ISO = "2026-11-02T02:00:00.000Z";

function openDatabase(): SqliteDatabase {
  const { DatabaseSync } = createRequire(import.meta.url)("node:sqlite") as {
    DatabaseSync: new (location: string) => SqliteDatabase;
  };
  const sqlite = new DatabaseSync(":memory:");
  for (const file of readdirSync(MIGRATIONS).filter((f) => f.endsWith(".sql")).sort()) {
    sqlite.exec(readFileSync(path.join(MIGRATIONS, file), "utf8"));
  }
  return sqlite;
}

/** 이름마다 id·대상·결제 아이디가 달라 표의 유일 제약에 걸리지 않는다. 바꿀 칸만 `overrides` 로 준다. */
function row(name: string, overrides: SeedRow = {}): SeedRow {
  return {
    id: `purchase-${name}`,
    product_id: "luck-deep",
    target_id: `subject-${name}`,
    settled: 1,
    paid_at: BEFORE_ISO,
    amount: 4900,
    payment_id: `payment-${name}`,
    ...overrides,
  };
}

function seedStore(rows: readonly SeedRow[]) {
  const sqlite = openDatabase();
  for (const seed of rows) {
    const columns = Object.keys(seed);
    const marks = columns.map(() => "?").join(", ");
    sqlite.prepare(`insert into purchases (${columns.join(", ")}) values (${marks})`).run(...Object.values(seed));
  }
  const exec = async (_file: string, args: string[]): Promise<string> => {
    const sql = args[args.indexOf("--command") + 1] ?? "";
    return JSON.stringify([{ success: true, results: sqlite.prepare(sql).all() }]);
  };
  return { sqlite, store: createWranglerPurchaseStore(createWranglerD1({ target: "local", exec })) };
}

/** 저장소를 거치지 않고 표에서 직접 읽은 열람 시각이다. 채우기가 어느 행을 바꿨는지 확인하는 데 쓴다. */
function openedAtOf(sqlite: SqliteDatabase): Record<string, unknown> {
  const rows = sqlite.prepare("select id, opened_at from purchases").all();
  return Object.fromEntries(rows.map((r) => [r.id, r.opened_at]));
}

describe("wrangler 판 저장소의 backfillOpenedAt", () => {
  // 배포 직전 1ms 와 정각과 직후 1ms 를 함께 둬서 비교 방향이 바뀌면 드러나게 한다.
  const rows = [
    row("before-luck"),
    row("before-match", { product_id: "match-deep", paid_at: "2026-11-02T23:59:59.999Z" }),
    row("unconfirmed", { settled: 0 }),
    row("already-opened", { opened_at: OPENED_ISO }),
    row("at-deploy", { paid_at: DEPLOYED_ISO }),
    row("after-deploy", { paid_at: "2026-11-03T00:00:00.001Z" }),
    row("other-product", { product_id: "other-product" }),
  ];

  it("배포 시각 앞에 결제가 확인된 열지 않은 두 상품 구매 둘만 열람 시각을 배포 시각으로 채우고 바꾼 행 수 2 를 돌려준다", async () => {
    const { sqlite, store } = seedStore(rows);

    const result = await store.backfillOpenedAt(DEPLOYED_AT);

    expect(result).toEqual({ updated: 2 });
    expect(openedAtOf(sqlite)).toEqual({
      "purchase-before-luck": DEPLOYED_ISO,
      "purchase-before-match": DEPLOYED_ISO,
      "purchase-unconfirmed": null,
      "purchase-already-opened": OPENED_ISO,
      "purchase-at-deploy": null,
      "purchase-after-deploy": null,
      "purchase-other-product": null,
    });
  });

  it("같은 배포 시각으로 다시 부르면 바꾼 행 수 0 을 돌려준다", async () => {
    const { store } = seedStore(rows);
    await store.backfillOpenedAt(DEPLOYED_AT);

    const result = await store.backfillOpenedAt(DEPLOYED_AT);

    expect(result).toEqual({ updated: 0 });
  });

  // 문자열로 견주면 '2026-11-03T08:59:59+09:00' 이 '2026-11-03T00:00:00.000Z' 보다 커서 앞의 행을 놓친다.
  it("결제 확인 시각이 +09:00 꼴로 저장된 행은 같은 순간으로 읽어 배포 시각 앞의 행만 채운다", async () => {
    const { sqlite, store } = seedStore([
      row("offset-before", { paid_at: "2026-11-03T08:59:59+09:00" }),
      row("offset-after", { paid_at: "2026-11-03T09:00:01+09:00" }),
    ]);

    const result = await store.backfillOpenedAt(DEPLOYED_AT);

    expect(result).toEqual({ updated: 1 });
    expect(openedAtOf(sqlite)).toEqual({ "purchase-offset-before": DEPLOYED_ISO, "purchase-offset-after": null });
  });
});

describe("wrangler 판 저장소의 listPurchaseTimes", () => {
  it("상품 칸이 두 상품 밖인 행은 구매 시각 목록에 들지 않는다", async () => {
    const { store } = seedStore([row("plain"), row("other-product", { product_id: "other-product" })]);

    const times = await store.listPurchaseTimes();

    expect(times).toEqual([
      {
        product: "luck-deep",
        paymentConfirmedAt: new Date(BEFORE_ISO),
        openedAt: null,
        refundedAt: null,
        refundClaimedAt: null,
      },
    ]);
  });

  // 결제 확인 전 구매도 paid_at 은 표에서 비울 수 없어 값이 들어 있다.
  it("결제 확인 전 구매는 paid_at 에 값이 있어도 결제 확인 시각이 null 이다", async () => {
    const { store } = seedStore([row("unconfirmed", { settled: 0 })]);

    const times = await store.listPurchaseTimes();

    expect(times.map((t) => t.paymentConfirmedAt)).toEqual([null]);
  });

  it("결제 확인 시각이 +09:00 꼴로 저장된 구매는 같은 순간의 Date 로 읽힌다", async () => {
    const { store } = seedStore([row("offset", { paid_at: "2026-11-02T10:00:00+09:00" })]);

    const times = await store.listPurchaseTimes();

    expect(times.map((t) => t.paymentConfirmedAt?.toISOString())).toEqual(["2026-11-02T01:00:00.000Z"]);
  });
});
