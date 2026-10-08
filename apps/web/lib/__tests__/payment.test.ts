import type { ProductId } from "@crossfate/narrate";
import { describe, expect, it } from "vitest";

import { settlePayment, type SettleStore } from "../payment/settle";
import {
  encodeCustomData,
  verifyPayment,
  type PortonePayment,
  type VerifyContext,
} from "../payment/verify";

const PRICE = 1000;

function paid(over: Partial<PortonePayment> = {}): PortonePayment {
  return {
    id: "pay-1",
    status: "PAID",
    transactionId: "tx-1",
    amount: { total: PRICE },
    currency: "KRW",
    channel: { type: "LIVE" },
    customData: encodeCustomData("luck-deep", "abc"),
    paidAt: "2026-10-08T03:00:00Z",
    ...over,
  };
}

function ctx(over: Partial<VerifyContext> = {}): VerifyContext {
  return {
    paymentId: "pay-1",
    priceOf: () => PRICE,
    channelType: "LIVE",
    ...over,
  };
}

const EXPECTED = { productId: "luck-deep" as ProductId, targetId: "abc" };

describe("결제 확인 판정", () => {
  it("완료된 1,000원 원화 결제가 같은 대상이면 기록할 값을 돌려준다", () => {
    const r = verifyPayment(paid(), ctx({ expected: EXPECTED }));
    expect(r).toEqual({
      ok: true,
      record: {
        productId: "luck-deep",
        targetId: "abc",
        paymentId: "pay-1",
        transactionId: "tx-1",
        amount: 1000,
        paidAt: "2026-10-08T03:00:00Z",
      },
    });
  });

  it("금액이 상품 가격보다 1원이라도 적거나 많으면 amount 로 거절한다", () => {
    expect(verifyPayment(paid({ amount: { total: PRICE - 1 } }), ctx())).toEqual({
      ok: false,
      code: "amount",
    });
    expect(verifyPayment(paid({ amount: { total: PRICE + 1 } }), ctx())).toEqual({
      ok: false,
      code: "amount",
    });
  });

  it("조회 응답에 금액이 없으면 amount 로 거절한다", () => {
    expect(verifyPayment(paid({ amount: undefined }), ctx())).toEqual({
      ok: false,
      code: "amount",
    });
  });

  it("상태가 결제 완료가 아니면 not_paid 로 거절한다", () => {
    expect(verifyPayment(paid({ status: "READY" }), ctx())).toEqual({
      ok: false,
      code: "not_paid",
    });
  });

  it("브라우저가 말한 대상 아이디가 결제에 실린 것과 다르면 target 으로 거절한다", () => {
    const r = verifyPayment(
      paid(),
      ctx({ expected: { productId: "luck-deep", targetId: "other" } }),
    );
    expect(r).toEqual({ ok: false, code: "target" });
  });

  it("웹훅처럼 기대 대상이 없으면 결제에 실린 대상으로 기록한다", () => {
    const r = verifyPayment(paid(), ctx());
    expect(r.ok && r.record.targetId).toBe("abc");
  });

  it("통화가 원화가 아니면 currency 로 거절한다", () => {
    expect(verifyPayment(paid({ currency: "USD" }), ctx())).toEqual({
      ok: false,
      code: "currency",
    });
  });

  it("테스트 채널 결제는 운영 기대에서 channel 로 거절하고 테스트 기대에서는 받는다", () => {
    const testPayment = paid({ channel: { type: "TEST" } });
    expect(verifyPayment(testPayment, ctx())).toEqual({ ok: false, code: "channel" });
    expect(verifyPayment(testPayment, ctx({ channelType: "TEST" })).ok).toBe(true);
  });

  it("결제에 실린 customData 가 없거나 깨졌거나 모르는 상품이면 custom_data 로 거절한다", () => {
    for (const customData of [
      null,
      undefined,
      "{깨진",
      JSON.stringify({ p: "unknown", t: "abc" }),
      JSON.stringify({ p: "luck-deep" }),
    ]) {
      expect(verifyPayment(paid({ customData }), ctx())).toEqual({
        ok: false,
        code: "custom_data",
      });
    }
  });

  it("조회한 결제 아이디가 요청한 것과 다르면 payment_id 로 거절한다", () => {
    expect(verifyPayment(paid({ id: "pay-2" }), ctx())).toEqual({
      ok: false,
      code: "payment_id",
    });
  });

  it("위반이 여러 개면 payment_id, not_paid, custom_data, target, channel, currency, amount 순으로 먼저 걸린 것을 낸다", () => {
    const bad = paid({
      id: "pay-2",
      status: "READY",
      customData: null,
      channel: { type: "TEST" },
      currency: "USD",
      amount: { total: 1 },
    });
    expect(verifyPayment(bad, ctx())).toEqual({ ok: false, code: "payment_id" });
    expect(verifyPayment({ ...bad, id: "pay-1" }, ctx())).toEqual({
      ok: false,
      code: "not_paid",
    });
    expect(verifyPayment({ ...bad, id: "pay-1", status: "PAID" }, ctx({ expected: EXPECTED }))).toEqual({
      ok: false,
      code: "custom_data",
    });
    const withCustom = { ...bad, id: "pay-1", status: "PAID", customData: paid().customData };
    expect(
      verifyPayment(withCustom, ctx({ expected: { productId: "luck-deep", targetId: "x" } })),
    ).toEqual({ ok: false, code: "target" });
    expect(verifyPayment(withCustom, ctx())).toEqual({ ok: false, code: "channel" });
    expect(verifyPayment({ ...withCustom, channel: { type: "LIVE" } }, ctx())).toEqual({
      ok: false,
      code: "currency",
    });
    expect(
      verifyPayment({ ...withCustom, channel: { type: "LIVE" }, currency: "KRW" }, ctx()),
    ).toEqual({ ok: false, code: "amount" });
  });
});

interface Row {
  settled: boolean;
  paymentId: string | null;
}

/** 상품과 대상이 같으면 한 행인 저장소. 실제 저장소의 upsert 를 흉내 낸다. */
function fakeStore(initial?: Row) {
  const rows = new Map<string, Row>();
  if (initial) rows.set("luck-deep:abc", initial);
  const calls: unknown[][] = [];
  const store: SettleStore = {
    async findPurchase(productId, targetId) {
      return rows.get(`${productId}:${targetId}`) ?? null;
    },
    async recordPurchase(productId, targetId, transactionId, settled, payment) {
      calls.push([productId, targetId, transactionId, settled, payment]);
      rows.set(`${productId}:${targetId}`, { settled, paymentId: payment?.paymentId ?? null });
    },
  };
  return { store, rows, calls };
}

function recordOf(over: { paymentId?: string } = {}) {
  const r = verifyPayment(paid({ id: over.paymentId ?? "pay-1" }), ctx({ paymentId: over.paymentId ?? "pay-1" }));
  if (!r.ok) throw new Error("픽스처가 판정을 통과하지 못했다");
  return r.record;
}

describe("결제 기록 멱등", () => {
  it("브라우저 확인 뒤 같은 결제 아이디로 웹훅이 들어오면 구매 행은 한 줄이고 기록 호출은 한 번이다", async () => {
    const { store, rows, calls } = fakeStore();

    const first = await settlePayment(store, recordOf());
    const second = await settlePayment(store, recordOf());

    expect(first).toEqual({ ok: true, status: "recorded" });
    expect(second).toEqual({ ok: true, status: "already" });
    expect(rows.size).toBe(1);
    expect(calls).toEqual([["luck-deep", "abc", "tx-1", true, { amount: 1000, paymentId: "pay-1" }]]);
  });

  it("같은 결제 아이디가 동시에 들어와도 구매 행은 한 줄이다", async () => {
    const { store, rows } = fakeStore();

    const results = await Promise.all([
      settlePayment(store, recordOf()),
      settlePayment(store, recordOf()),
    ]);

    expect(results.every((r) => r.ok)).toBe(true);
    expect(rows.size).toBe(1);
  });

  it("무료 기간 기록이 있는 대상에 정상 결제가 들어오면 결제 기록으로 올린다", async () => {
    const { store, rows, calls } = fakeStore({ settled: false, paymentId: null });

    const r = await settlePayment(store, recordOf());

    expect(r).toEqual({ ok: true, status: "recorded" });
    expect(calls.length).toBe(1);
    expect(rows.get("luck-deep:abc")).toEqual({ settled: true, paymentId: "pay-1" });
  });

  it("다른 결제 아이디의 결제 기록이 있는 대상에는 덮어쓰지 않고 duplicate_payment 를 낸다", async () => {
    const { store, rows, calls } = fakeStore({ settled: true, paymentId: "pay-0" });

    const r = await settlePayment(store, recordOf({ paymentId: "pay-9" }));

    expect(r).toEqual({ ok: false, code: "duplicate_payment" });
    expect(calls.length).toBe(0);
    expect(rows.get("luck-deep:abc")?.paymentId).toBe("pay-0");
  });
});
