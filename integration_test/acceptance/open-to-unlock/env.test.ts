/**
 * 인수 테스트가 node 환경에서 기대는 사실을 확인하는 파일이다.
 * 시간대를 런타임에 바꿀 수 있는지, server-only 를 대체하면 서버 모듈을 불러올 수 있는지,
 * 시험용 SQLite(sqliteD1)가 인수 테스트의 SQL 꼴(returning, ?1 자리표시, julianday)을 받는지를 본다.
 */

import { afterEach, describe, expect, it, vi } from "vitest";

import { sqliteD1 } from "@/lib/__tests__/sqliteD1";

// 루트 node_modules 에는 server-only 가 없고 apps/web 에만 있다.
// vi.mock("server-only", ...) 는 키가 어긋나 "This module cannot be imported from a Client Component module" 로 실패한다.
// 그래서 apps/web 쪽 실제 파일 경로로 대체한다.
vi.mock("@/node_modules/server-only/index.js", () => ({}));

const originalTz = process.env.TZ;

afterEach(() => {
  if (originalTz === undefined) delete process.env.TZ;
  else process.env.TZ = originalTz;
});

describe("env: node 실행 환경", () => {
  it("env: TZ 를 UTC 에서 Asia/Seoul 로 바꾸면 로컬 시각 오프셋이 0분에서 -540분으로 따라 바뀐다", () => {
    process.env.TZ = "UTC";
    expect(new Date(2026, 0, 1).getTimezoneOffset()).toBe(0);

    process.env.TZ = "Asia/Seoul";
    expect(new Date(2026, 0, 1).getTimezoneOffset()).toBe(-540);
  });

  it("env: server-only 를 대체하면 report-content 를 불러오고 loadReportSections 가 함수로 나온다", async () => {
    const reportContent = await import("@/server/open-step/report-content");

    expect(typeof reportContent.loadReportSections).toBe("function");
  });
});

describe("env: SQLite 방언", () => {
  const insertPurchase = async (db: ReturnType<typeof sqliteD1>) => {
    await db
      .prepare(
        "insert into purchases (id, product_id, target_id, settled, paid_at, amount, payment_id) values (?, ?, ?, ?, ?, ?, ?)",
      )
      .bind("purchase-1", "luck-deep", "luck-subject-a", 1, "2026-11-02T10:00:00+09:00", 9900, "pay-1")
      .run();
  };

  it("env: 익명 ? 자리표시의 update returning 은 처음에는 바뀐 값을 돌려주고 같은 문장을 다시 부르면 null 이다", async () => {
    const db = sqliteD1();
    await insertPurchase(db);
    const sql = "update purchases set refunded_at = ? where id = ? and refunded_at is null returning refunded_at";

    const first = await db.prepare(sql).bind("2026-11-03T10:00:00+09:00", "purchase-1").first<{ refunded_at: string }>();
    const again = await db.prepare(sql).bind("2026-11-04T10:00:00+09:00", "purchase-1").first<{ refunded_at: string }>();

    expect(first).toEqual({ refunded_at: "2026-11-03T10:00:00+09:00" });
    expect(again).toBeNull();
  });

  // ADR-0001 의 SQL 은 ?1 ?2 꼴이지만 node:sqlite 는 이 꼴에 위치 인자를 묶지 못한다.
  // 감싸지 않은 sqliteD1() 은 그대로 던지므로, ?1 꼴을 쓰는 시험은 지원 모듈의 감싼 D1 을 거쳐야 한다.
  it("env: sqliteD1() 에 ?1 ?2 자리표시로 위치 인자를 묶으면 column index out of range 로 던진다", async () => {
    const db = sqliteD1();
    await insertPurchase(db);
    const sql = "update purchases set refunded_at = ?1 where id = ?2 and refunded_at is null returning refunded_at";

    const update = db.prepare(sql).bind("2026-11-03T10:00:00+09:00", "purchase-1").first<{ refunded_at: string }>();

    await expect(update).rejects.toThrow("column index out of range");
  });

  it("env: julianday 로 비교하면 +09:00 오프셋의 09:30 이 Z 표기 01:00 보다 앞선 시각이다", async () => {
    const db = sqliteD1();

    const row = await db
      .prepare("select julianday('2026-12-02T09:30:00+09:00') < julianday('2026-12-02T01:00:00Z') as earlier")
      .first<{ earlier: number }>();

    expect(row).toEqual({ earlier: 1 });
  });
});
