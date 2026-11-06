import { describe, expect, it } from "vitest";

import { numberedD1 } from "../../apps/web/lib/__tests__/numberedD1";
import { createD1PurchaseStore } from "../../apps/web/server/purchases/d1-purchase-store";
import { countConfirmedByChannel } from "../../apps/web/server/purchases/count-by-channel";
import { main } from "./count-purchases-by-channel.mjs";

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
    expect(result.lines.slice(0, 5)).toEqual(["채널: eximbay", "결제 확인 건수: 2", "그 가운데 환불: 1", "e1 USD 1.99", "e2 USD 1.99"]);
    expect(jsonLine(result)).toEqual({
      channel: "eximbay",
      count: 2,
      refunded: 1,
      purchases: [
        { id: "e1", currency: "USD", amount: 199, amountMajor: "1.99", paidAt: "" },
        { id: "e2", currency: "USD", amount: 199, amountMajor: "1.99", paidAt: "" },
      ],
    });
  });

  it("국내 채널을 읽으면 원화 금액을 환산 없이 그대로 낸다", async () => {
    const db = await seeded();

    const result = await main(["--channel", "domestic", "--remote"], {}, factoriesFor(db));

    expect(result.lines.slice(0, 4)).toEqual(["채널: domestic", "결제 확인 건수: 1", "그 가운데 환불: 0", "d1 KRW 9900"]);
  });

  it("같은 DB 에서 TS 함수의 건수와 환불 건수와 행이 끝 JSON 과 같다", async () => {
    const db = await seeded();

    const result = await main(["--channel", "eximbay", "--local"], {}, factoriesFor(db));

    expect(jsonLine(result)).toEqual(await countConfirmedByChannel(db, "eximbay"));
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
