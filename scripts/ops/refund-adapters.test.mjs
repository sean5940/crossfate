import { describe, expect, it, vi } from "vitest";

import { d1Store } from "../../apps/web/lib/db/d1";
import { sqliteD1 } from "../../apps/web/lib/__tests__/sqliteD1";
import {
  createPortoneClient,
  createWranglerD1,
  markRefundedSql,
  selectPurchaseSql,
} from "./refund-adapters.mjs";

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), { status });
}

describe("포트원 클라이언트", () => {
  it("결제를 조회하면 PortOne 인증 헤더로 결제 주소에 GET 을 보내고 본문을 돌려준다", async () => {
    const fetchImpl = vi.fn(async () => jsonResponse({ id: "pay-1", status: "PAID" }));
    const result = await createPortoneClient({ apiSecret: "s3cret", fetchImpl }).getPayment("pay-1");
    expect(result).toEqual({ kind: "found", payment: { id: "pay-1", status: "PAID" } });
    const [url, init] = fetchImpl.mock.calls[0];
    expect(url).toBe("https://api.portone.io/payments/pay-1");
    expect(init.headers.Authorization).toBe("PortOne s3cret");
  });

  it("없는 결제를 조회하면 not_found 를 돌려준다", async () => {
    const fetchImpl = vi.fn(async () => jsonResponse({}, 404));
    expect(await createPortoneClient({ apiSecret: "s", fetchImpl }).getPayment("pay-1")).toEqual({ kind: "not_found" });
  });

  it("조회가 401 이면 상태 코드만 담은 error 를 돌려주고 비밀은 담지 않는다", async () => {
    const fetchImpl = vi.fn(async () => jsonResponse({}, 401));
    const result = await createPortoneClient({ apiSecret: "s3cret", fetchImpl }).getPayment("pay-1");
    expect(result).toMatchObject({ kind: "error" });
    expect(result.message).toContain("401");
    expect(result.message).not.toContain("s3cret");
  });

  it("취소를 요청하면 cancel 주소에 사유와 ADMIN 요청자와 취소 가능 금액을 JSON 으로 보낸다", async () => {
    const fetchImpl = vi.fn(async () => jsonResponse({ cancellation: { status: "SUCCEEDED" } }));
    const result = await createPortoneClient({ apiSecret: "s", fetchImpl }).cancelPayment("pay-1", {
      reason: "중복 결제",
      currentCancellableAmount: 1000,
    });
    expect(result).toEqual({ kind: "ok", status: "SUCCEEDED" });
    const [url, init] = fetchImpl.mock.calls[0];
    expect(url).toBe("https://api.portone.io/payments/pay-1/cancel");
    expect(init.method).toBe("POST");
    expect(init.headers["Content-Type"]).toBe("application/json");
    expect(JSON.parse(init.body)).toEqual({ reason: "중복 결제", requester: "ADMIN", currentCancellableAmount: 1000 });
  });

  it.each(["REQUESTED", "FAILED"])("취소 응답 상태가 %s 면 그 상태를 돌려준다", async (status) => {
    const fetchImpl = vi.fn(async () => jsonResponse({ cancellation: { status } }));
    const result = await createPortoneClient({ apiSecret: "s", fetchImpl }).cancelPayment("pay-1", {
      reason: "x",
      currentCancellableAmount: 1,
    });
    expect(result).toEqual({ kind: "ok", status });
  });

  it("취소 응답에 상태가 없으면 error 를 돌려준다", async () => {
    const fetchImpl = vi.fn(async () => jsonResponse({ cancellation: {} }));
    const result = await createPortoneClient({ apiSecret: "s", fetchImpl }).cancelPayment("pay-1", {
      reason: "x",
      currentCancellableAmount: 1,
    });
    expect(result).toMatchObject({ kind: "error" });
  });
});

describe("기록 SQL", () => {
  async function seed(db) {
    const store = d1Store(db);
    await store.recordPurchase("luck-deep", "abc", "tx-1", true, { amount: 1000, paymentId: "pay-1" });
    await store.recordPurchase("luck-deep", "other", "tx-2", true, { amount: 1000, paymentId: "pay-2" });
    return store;
  }

  it("해당 결제 아이디의 행에서 환불 시각만 채우고 두 번째 호출은 처음 시각을 덮지 않는다", async () => {
    const db = sqliteD1();
    await seed(db);
    const first = await db.prepare(markRefundedSql("pay-1", "2026-10-09T01:00:00.000Z")).first();
    expect(first).toMatchObject({ payment_id: "pay-1", refunded_at: "2026-10-09T01:00:00.000Z", target_id: "abc" });
    const again = await db.prepare(markRefundedSql("pay-1", "2026-10-10T01:00:00.000Z")).first();
    expect(again).toBeNull();
    const row = await db.prepare(selectPurchaseSql("pay-1")).first();
    expect(row.refunded_at).toBe("2026-10-09T01:00:00.000Z");
    const other = await db.prepare(selectPurchaseSql("pay-2")).first();
    expect(other.refunded_at).toBeNull();
  });

  it("없는 결제 아이디에는 아무 행도 바꾸지 않는다", async () => {
    const db = sqliteD1();
    await seed(db);
    expect(await db.prepare(markRefundedSql("pay-9", "2026-10-09T01:00:00.000Z")).first()).toBeNull();
    expect((await db.prepare(selectPurchaseSql("pay-1")).first()).refunded_at).toBeNull();
  });

  it("같은 시나리오를 저장소 함수로 돌린 최종 환불 시각과 같다", async () => {
    const sqlDb = sqliteD1();
    await seed(sqlDb);
    await sqlDb.prepare(markRefundedSql("pay-1", "2026-10-09T01:00:00.000Z")).first();
    await sqlDb.prepare(markRefundedSql("pay-1", "2026-10-10T01:00:00.000Z")).first();

    const storeDb = sqliteD1();
    const store = await seed(storeDb);
    await store.markPurchaseRefunded("pay-1", "2026-10-09T01:00:00.000Z");
    await store.markPurchaseRefunded("pay-1", "2026-10-10T01:00:00.000Z");

    const viaSql = await sqlDb.prepare(selectPurchaseSql("pay-1")).first();
    const viaStore = await storeDb.prepare(selectPurchaseSql("pay-1")).first();
    expect(viaSql.refunded_at).toBe(viaStore.refunded_at);
    expect(viaSql.amount).toBe(viaStore.amount);
  });

  it("따옴표와 세미콜론이 든 결제 아이디는 SQL 을 만들지 않고 던진다", () => {
    expect(() => markRefundedSql("pay-1'; drop table purchases;--", "2026-10-09T01:00:00.000Z")).toThrow();
    expect(() => selectPurchaseSql("pay-1' or '1'='1")).toThrow();
  });

  it("형식이 틀린 시각은 SQL 을 만들지 않고 던진다", () => {
    expect(() => markRefundedSql("pay-1", "2026-10-09'; --")).toThrow();
  });
});

describe("wrangler D1 어댑터", () => {
  it("--local 이면 --env 없이 --command 한 개와 --json 으로 부르고 첫 행을 돌려준다", async () => {
    const exec = vi.fn(async () => JSON.stringify([{ success: true, results: [{ payment_id: "pay-1" }] }]));
    const row = await createWranglerD1({ target: "local", exec, cwd: "/web" }).findByPaymentId("pay-1");
    expect(row).toEqual({ payment_id: "pay-1" });
    const [file, args, options] = exec.mock.calls[0];
    expect(file).toBe("npx");
    expect(options.cwd).toBe("/web");
    expect(args).toEqual([
      "--no-install", "wrangler", "d1", "execute", "DB", "--local",
      "--command", selectPurchaseSql("pay-1"), "--json",
    ]);
  });

  it("--remote 와 --env 를 주면 인자에 그대로 들어간다", async () => {
    const exec = vi.fn(async () => JSON.stringify([{ success: true, results: [] }]));
    await createWranglerD1({ target: "remote", wranglerEnv: "dev", exec }).findByPaymentId("pay-1");
    const args = exec.mock.calls[0][1];
    expect(args.slice(5, 8)).toEqual(["--remote", "--env", "dev"]);
  });

  it("결과 행이 없으면 null 을 돌려준다", async () => {
    const exec = vi.fn(async () => JSON.stringify([{ success: true, results: [] }]));
    expect(await createWranglerD1({ target: "local", exec }).findByPaymentId("pay-1")).toBeNull();
  });

  it("update 가 행을 돌려주지 않으면 select 로 현재 행을 읽어 돌려준다", async () => {
    const outputs = [
      JSON.stringify([{ success: true, results: [] }]),
      JSON.stringify([{ success: true, results: [{ payment_id: "pay-1", refunded_at: "2026-10-08T00:00:00.000Z" }] }]),
    ];
    const exec = vi.fn(async () => outputs.shift());
    const row = await createWranglerD1({ target: "local", exec }).markRefunded("pay-1", "2026-10-09T01:00:00.000Z");
    expect(row.refunded_at).toBe("2026-10-08T00:00:00.000Z");
    expect(exec).toHaveBeenCalledTimes(2);
  });

  it("출력이 JSON 이 아니면 던진다", async () => {
    const exec = vi.fn(async () => "Error: nope");
    await expect(createWranglerD1({ target: "local", exec }).findByPaymentId("pay-1")).rejects.toThrow();
  });

  it("success 가 거짓이면 던진다", async () => {
    const exec = vi.fn(async () => JSON.stringify([{ success: false, results: [] }]));
    await expect(createWranglerD1({ target: "local", exec }).findByPaymentId("pay-1")).rejects.toThrow();
  });
});
