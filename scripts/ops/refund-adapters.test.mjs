import { execFile } from "node:child_process";

import { describe, expect, it, vi } from "vitest";

import { d1Store } from "../../apps/web/lib/db/d1";
import { numberedD1 } from "../../apps/web/lib/__tests__/numberedD1";
import { sqliteD1 } from "../../apps/web/lib/__tests__/sqliteD1";
import { createD1PurchaseStore } from "../../apps/web/server/purchases/d1-purchase-store";
import {
  claimRefundSql,
  completeRefundSql,
  createPortoneClient,
  createWranglerD1,
  markRefundedSql,
  releaseRefundClaimSql,
  selectPurchaseSql,
} from "./refund-adapters.mjs";

vi.mock("node:child_process", async (original) => ({ ...(await original()), execFile: vi.fn() }));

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

describe("wrangler 를 실제로 부르는 함수", () => {
  const SQL = "select '비밀스러운 소원' as body;";
  const answerWith = (error, stdout) => execFile.mockImplementationOnce((_file, _args, _options, done) => done(error, stdout));
  const failed = () => createWranglerD1({ target: "local" }).query(SQL).then(() => null, (error) => error);

  it("기록 파일을 남기지 않게 하고 나머지 환경은 그대로 넘긴다", async () => {
    answerWith(null, JSON.stringify([{ success: true, results: [] }]));
    await createWranglerD1({ target: "local" }).query(SQL);
    expect(execFile.mock.lastCall[2].env).toEqual({ ...process.env, WRANGLER_WRITE_LOGS: "false", npm_config_logs_max: "0" });
  });

  it("실패하면 wrangler 가 적은 까닭을 옮기고 문장은 싣지 않는다", async () => {
    const thrown = Object.assign(new Error(`Command failed: npx wrangler --command ${SQL}`), { code: 1 });
    answerWith(thrown, JSON.stringify({ error: { text: `no such table: bell_paid_wishes in ${SQL}` } }));
    const told = await failed();
    expect(told.message).toBe("wrangler 가 실패했다: no such table: bell_paid_wishes in (문장 생략)");
    expect(told.cause).toBeUndefined();
    for (const stdout of ["", `깨진 출력 ${SQL}`, "{}"]) {
      answerWith(thrown, stdout);
      expect((await failed()).message).toBe("wrangler 가 실패했다: 종료 코드 1");
    }
  });
});

const CLAIM_AT = new Date("2026-11-04T01:00:00.000Z");
const REFUND_AT = new Date("2026-11-04T01:00:05.000Z");
const INQUIRY_AT = new Date("2026-11-02T05:00:00.000Z");

describe("처리 중 표시 SQL", () => {
  it.each([
    ["따옴표와 세미콜론이 든 결제 아이디로 선점하면", () => claimRefundSql("pay-1'; drop table purchases;--", CLAIM_AT)],
    ["문자열로 준 시각으로 선점하면", () => claimRefundSql("pay-1", "2026-11-04'; --")],
    ["문자열로 준 문의 시각으로 마무리하면", () => completeRefundSql("pay-1", REFUND_AT, "2026-11-02'; --")],
    ["따옴표가 든 결제 아이디로 해제하면", () => releaseRefundClaimSql("pay-1' or '1'='1")],
  ])("%s SQL 을 만들지 않고 던진다", (_name, build) => {
    expect(build).toThrow();
  });
});

describe("처리 중 표시 어댑터", () => {
  // 평범한 구매, 이미 연 구매, 잡았다 풀 구매, 결제 확인 전 구매, 취소 웹훅이 환불 시각만 먼저 쓴 구매
  const SEEDS = [
    { id: "p1", payment_id: "pay-1" },
    { id: "p2", payment_id: "pay-2", opened_at: "2026-11-03T01:00:00.000Z" },
    { id: "p3", payment_id: "pay-3" },
    { id: "p4", payment_id: "pay-4", settled: 0 },
    { id: "p5", payment_id: "pay-5", refunded_at: "2026-11-03T02:00:00.000Z" },
  ];
  const STEPS = [["claim", 1], ["claim", 1], ["complete", 1], ["claim", 1], ["claim", 2], ["claim", 3], ["release", 3], ["complete", 3], ["claim", 4], ["claim", 5]];

  async function seeded(db) {
    for (const seed of SEEDS) {
      const row = { product_id: "luck-deep", target_id: `s-${seed.id}`, settled: 1, paid_at: "2026-11-02T01:00:00.000Z", amount: 4900, ...seed };
      const columns = Object.keys(row);
      await db
        .prepare(`insert into purchases (${columns.join(", ")}) values (${columns.map(() => "?").join(", ")})`)
        .bind(...Object.values(row))
        .run();
    }
    return db;
  }

  // wrangler 대신 --command 로 받은 SQL 을 시험 SQLite 에 돌리고 첫 행을 wrangler 출력 꼴로 돌려준다.
  const execOn = (db) => async (_file, args) => {
    const row = await db.prepare(args[args.indexOf("--command") + 1]).first();
    return JSON.stringify([{ success: true, results: row ? [row] : [] }]);
  };

  const viaSql = (db) => {
    const d1 = createWranglerD1({ target: "local", exec: execOn(db) });
    return {
      claim: (n) => d1.claimRefund(`pay-${n}`, CLAIM_AT),
      complete: async (n) => ((await d1.completeRefund(`pay-${n}`, REFUND_AT, INQUIRY_AT)) ? "completed" : "rejected"),
      release: (n) => d1.releaseRefundClaim(`pay-${n}`).then(() => "released"),
    };
  };
  const viaStore = (db) => {
    const store = createD1PurchaseStore(db);
    return {
      claim: (n) => store.claimRefund(`p${n}`, CLAIM_AT),
      complete: (n) => store.completeRefund(`p${n}`, REFUND_AT, INQUIRY_AT).then(() => "completed", () => "rejected"),
      release: (n) => store.releaseRefundClaim(`p${n}`).then(() => "released"),
    };
  };

  async function runSteps(db, ops) {
    const outcomes = [];
    for (const [op, n] of STEPS) outcomes.push(await ops[op](n));
    const { results } = await db.prepare("select id, refund_claimed_at, refunded_at, refund_inquiry_at from purchases order by id").run();
    return { outcomes, rows: results };
  }

  it("같은 선점·마무리·해제 순서를 TS D1 저장소로 돌린 결과와 행 상태가 같다", async () => {
    const storeDb = await seeded(numberedD1());
    const viaTs = await runSteps(storeDb, viaStore(storeDb));
    const sqlDb = await seeded(sqliteD1());
    const viaMjs = await runSteps(sqlDb, viaSql(sqlDb));

    expect(viaMjs).toEqual(viaTs);
    expect(viaTs.outcomes).toEqual(["claimed", "claim_in_progress", "completed", "already_refunded", "opened", "claimed", "released", "rejected", "already_refunded", "already_refunded"]);
    expect(viaTs.rows[0]).toMatchObject({ refund_claimed_at: CLAIM_AT.toISOString(), refunded_at: REFUND_AT.toISOString(), refund_inquiry_at: INQUIRY_AT.toISOString() });
  });

  describe("선점 SQL 이 행을 바꾸지 못했을 때", () => {
    const row = (extra = {}) => ({ payment_id: "pay-1", settled: 1, paid_at: "2026-11-02T01:00:00.000Z", opened_at: null, refunded_at: null, refund_claimed_at: null, refund_inquiry_at: null, ...extra });
    function d1With(outputs) {
      const queue = [...outputs];
      const exec = vi.fn(async () => JSON.stringify([{ success: true, results: queue.shift() }]));
      return { exec, d1: createWranglerD1({ target: "local", exec }) };
    }

    it.each([
      ["갱신한 행이 있으면 다시 읽지 않고 claimed 를 돌려준다", [[row()]], "claimed"],
      ["갱신한 행이 없고 열람 시각이 있으면 다시 읽어 opened 를 돌려준다", [[], [row({ opened_at: "2026-11-03T01:00:00.000Z" })]], "opened"],
      ["갱신한 행이 없고 구매 행도 없으면 다시 읽어 already_refunded 를 돌려준다", [[], []], "already_refunded"],
    ])("%s", async (_name, outputs, expected) => {
      const { exec, d1 } = d1With(outputs);
      expect(await d1.claimRefund("pay-1", CLAIM_AT)).toBe(expected);
      const sqls = exec.mock.calls.map(([, args]) => args[args.indexOf("--command") + 1]);
      expect(sqls).toEqual([claimRefundSql("pay-1", CLAIM_AT), selectPurchaseSql("pay-1")].slice(0, outputs.length));
    });

    it("갱신한 행이 없는데 다시 읽으니 선점할 수 있는 상태면 던진다", async () => {
      await expect(d1With([[], [row()]]).d1.claimRefund("pay-1", CLAIM_AT)).rejects.toThrow();
    });
  });
});
