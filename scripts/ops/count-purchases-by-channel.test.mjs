import { describe, expect, it } from "vitest";

import { numberedD1 } from "../../apps/web/lib/__tests__/numberedD1";
import { createD1PurchaseStore } from "../../apps/web/server/purchases/d1-purchase-store";
import { countConfirmedByChannel } from "../../apps/web/server/purchases/count-by-channel";
import { main, parseArgs } from "./count-purchases-by-channel.mjs";
import { EXIT } from "./refund-rules.mjs";

const USAGE_LINE =
  "사용: node scripts/ops/count-purchases-by-channel.mjs --channel <domestic|eximbay> (--local | --remote) [--env <이름>] [--first-day <YYYY-MM-DD> --days <N>]";
const PAID_AT = "2026-11-02T01:00:00.000Z";
const CLAIM_AT = new Date("2026-11-03T01:00:00.000Z");
const REFUND_AT = new Date("2026-11-03T02:00:00.000Z");
const INQUIRY_AT = new Date("2026-11-03T00:30:00.000Z");

async function insert(db, { id, channel, currency, amount, settled, paidAt = PAID_AT }) {
  await db
    .prepare(
      "insert into purchases (id, product_id, target_id, settled, paid_at, amount, payment_id, currency, pay_channel) values (?1, 'luck-deep', ?2, ?3, ?4, ?5, ?6, ?7, ?8)",
    )
    .bind(id, `subject-${id}`, settled, paidAt, amount, `pay-${id}`, currency, channel)
    .run();
}

/** 엑심베이 결제 확인 2건(하나는 환불)과 결제 확인 전 1건, 국내 1건이 든 시험 DB 다. */
async function seeded() {
  const db = numberedD1();
  await insert(db, { id: "e1", channel: "eximbay", currency: "USD", amount: 199, settled: 1 });
  await insert(db, { id: "e2", channel: "eximbay", currency: "USD", amount: 199, settled: 1, paidAt: "2026-11-02T02:00:00.000Z" });
  await insert(db, { id: "e3", channel: "eximbay", currency: "USD", amount: 199, settled: 0 });
  await insert(db, { id: "d1", channel: "domestic", currency: "KRW", amount: 9900, settled: 1 });
  const store = createD1PurchaseStore(db);
  await store.claimRefund("e2", CLAIM_AT);
  await store.completeRefund("e2", REFUND_AT, INQUIRY_AT);
  return db;
}

function factoriesFor(db) {
  return { createWranglerD1: () => ({ query: async (sql) => (await db.prepare(sql).run()).results }) };
}

function jsonLine(result) {
  return JSON.parse(result.lines[result.lines.length - 1]);
}

describe("채널별 결제 확인 건수 스크립트", () => {
  it("엑심베이 채널을 읽으면 결제 확인 건수와 환불 건수와 행 줄과 끝 JSON 을 낸다", async () => {
    const db = await seeded();

    const result = await main(["--channel", "eximbay", "--local"], {}, factoriesFor(db));

    expect(result.exitCode).toBe(0);
    expect(result.lines.slice(0, 5)).toEqual([
      "채널: eximbay",
      "결제 확인 건수: 2",
      "그 가운데 환불: 1",
      `e1 USD 1.99 ${PAID_AT}`,
      "e2 USD 1.99 2026-11-02T02:00:00.000Z",
    ]);
    expect(jsonLine(result)).toEqual({
      channel: "eximbay",
      count: 2,
      refunded: 1,
      purchases: [
        { id: "e1", currency: "USD", amount: 199, amountMajor: "1.99", paidAt: PAID_AT },
        { id: "e2", currency: "USD", amount: 199, amountMajor: "1.99", paidAt: "2026-11-02T02:00:00.000Z" },
      ],
    });
  });

  it("국내 채널을 읽으면 원화 금액을 환산 없이 그대로 낸다", async () => {
    const db = await seeded();

    const result = await main(["--channel", "domestic", "--remote"], {}, factoriesFor(db));

    expect(result.lines.slice(0, 4)).toEqual(["채널: domestic", "결제 확인 건수: 1", "그 가운데 환불: 0", `d1 KRW 9900 ${PAID_AT}`]);
  });

  it("같은 DB 에서 TS 함수의 건수와 환불 건수와 행이 끝 JSON 과 같다", async () => {
    const db = await seeded();

    const result = await main(["--channel", "eximbay", "--local"], {}, factoriesFor(db));

    expect(jsonLine(result)).toEqual(await countConfirmedByChannel(db, "eximbay"));
  });

  it("구간 인자를 주면 같은 DB 의 TS 함수와 건수와 행이 끝 JSON 과 같다", async () => {
    const db = await seeded();
    await insert(db, { id: "e4", channel: "eximbay", currency: "USD", amount: 199, settled: 1, paidAt: "2026-11-20T00:00:00+09:00" });
    const window = { firstDay: "2026-11-20", days: 90 };

    const result = await main(["--channel", "eximbay", "--local", "--first-day", "2026-11-20", "--days", "90"], {}, factoriesFor(db));

    expect(jsonLine(result)).toEqual(await countConfirmedByChannel(db, "eximbay", window));
    expect(jsonLine(result).count).toBe(1);
  });

  it("첫날 00:00 KST 구매는 세고 구간이 끝나는 자정 구매는 세지 않는다", async () => {
    const db = numberedD1();
    await insert(db, { id: "before", channel: "eximbay", currency: "USD", amount: 199, settled: 1, paidAt: "2026-11-19T14:59:59.000Z" });
    await insert(db, { id: "first", channel: "eximbay", currency: "USD", amount: 199, settled: 1, paidAt: "2026-11-19T15:00:00.000Z" });
    await insert(db, { id: "last", channel: "eximbay", currency: "USD", amount: 199, settled: 1, paidAt: "2026-11-21T14:59:59.000Z" });
    await insert(db, { id: "end", channel: "eximbay", currency: "USD", amount: 199, settled: 1, paidAt: "2026-11-22T00:00:00+09:00" });

    const result = await main(["--channel", "eximbay", "--local", "--first-day", "2026-11-20", "--days", "2"], {}, factoriesFor(db));

    expect(jsonLine(result).purchases.map((purchase) => purchase.id)).toEqual(["first", "last"]);
  });

  it("구간 안에 오프셋 없는 결제 시각이 있으면 종료 코드가 0 이 아니다", async () => {
    const db = numberedD1();
    await insert(db, { id: "naive", channel: "eximbay", currency: "USD", amount: 199, settled: 1, paidAt: "2026-11-20T01:00:00" });

    const result = await main(["--channel", "eximbay", "--local", "--first-day", "2026-11-20", "--days", "2"], {}, factoriesFor(db));

    expect(result.exitCode).toBe(EXIT.USAGE);
    expect(result.lines[0]).toContain("결제 시각을 읽지 못했다");
  });

  it.each([
    ["없는 날짜", "2026-02-30T01:00:00Z"],
    ["24시", "2026-11-20T24:00:00Z"],
    ["60분 오프셋", "2026-11-20T01:00:00+09:60"],
  ])("결제 시각이 %s 이면 TS 함수처럼 읽지 못하고 종료 코드가 0 이 아니다", async (_name, paidAt) => {
    const db = numberedD1();
    await insert(db, { id: "bad", channel: "eximbay", currency: "USD", amount: 199, settled: 1, paidAt });

    const result = await main(["--channel", "eximbay", "--local", "--first-day", "2026-11-20", "--days", "2"], {}, factoriesFor(db));

    expect(result.exitCode).toBe(EXIT.USAGE);
    expect(result.lines[0]).toContain("결제 시각을 읽지 못했다");
    await expect(countConfirmedByChannel(db, "eximbay", { firstDay: "2026-11-20", days: 2 })).rejects.toThrow();
  });

  it("--first-day 와 --days 를 주면 인자의 구간으로 읽고 안 주면 구간이 없다", () => {
    const withWindow = parseArgs(["--channel", "eximbay", "--remote", "--first-day", "2026-11-20", "--days", "90"]);
    const without = parseArgs(["--channel", "eximbay", "--remote"]);

    expect([withWindow.args.window, without.args.window]).toEqual([{ firstDay: "2026-11-20", days: 90 }, null]);
  });

  it.each([
    ["--first-day 만 주면", ["--channel", "eximbay", "--local", "--first-day", "2026-11-20"]],
    ["--days 만 주면", ["--channel", "eximbay", "--local", "--days", "90"]],
    ["--days 가 0 이면", ["--channel", "eximbay", "--local", "--first-day", "2026-11-20", "--days", "0"]],
    ["--days 가 소수이면", ["--channel", "eximbay", "--local", "--first-day", "2026-11-20", "--days", "9.5"]],
    ["--days 가 숫자가 아니면", ["--channel", "eximbay", "--local", "--first-day", "2026-11-20", "--days", "abc"]],
    ["--first-day 의 달이 13 이면", ["--channel", "eximbay", "--local", "--first-day", "2026-13-01", "--days", "90"]],
    ["--first-day 의 일이 한 자리이면", ["--channel", "eximbay", "--local", "--first-day", "2026-11-2", "--days", "90"]],
    ["--first-day 가 없는 날짜이면", ["--channel", "eximbay", "--local", "--first-day", "2026-02-30", "--days", "90"]],
  ])("%s 사용법 오류로 끝나고 D1 을 읽지 않는다", async (_name, argv) => {
    let queried = false;
    const factories = { createWranglerD1: () => ({ query: async () => ((queried = true), []) }) };

    const result = await main(argv, {}, factories);

    expect(result.exitCode).toBe(EXIT.USAGE);
    expect(result.lines).toContain(USAGE_LINE);
    expect(queried).toBe(false);
  });

  it("--first-day 만 주면 둘을 함께 달라는 안내가 첫 줄이다", async () => {
    const result = await main(["--channel", "eximbay", "--local", "--first-day", "2026-11-20"], {}, factoriesFor(numberedD1()));

    expect(result.lines[0]).toBe("--first-day 와 --days 는 함께 준다.");
  });

  it.each([
    ["--channel 이 없으면", ["--local"]],
    ["--channel 값이 domestic 과 eximbay 밖이면", ["--channel", "foo", "--local"]],
    ["--channel 에 값이 없으면", ["--local", "--channel"]],
    ["--local 도 --remote 도 없으면", ["--channel", "eximbay"]],
    ["--local 과 --remote 를 함께 주면", ["--channel", "eximbay", "--local", "--remote"]],
  ])("%s 종료 코드가 0 이 아니고 D1 을 읽지 않는다", async (_name, argv) => {
    let queried = false;
    const factories = { createWranglerD1: () => ({ query: async () => ((queried = true), []) }) };

    const result = await main(argv, {}, factories);

    expect(result.exitCode).not.toBe(0);
    expect(queried).toBe(false);
  });

  it("D1 조회가 던지면 종료 코드가 0 이 아니다", async () => {
    const factories = { createWranglerD1: () => ({ query: async () => { throw new Error("wrangler 실패"); } }) };

    const result = await main(["--channel", "eximbay", "--local"], {}, factories);

    expect(result.exitCode).not.toBe(0);
  });
});
