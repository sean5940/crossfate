import type { ProductId } from "@crossfate/narrate";
import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from "vitest";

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
    amount: { total: PRICE, paid: PRICE, cancelled: 0 },
    currency: "KRW",
    channel: { type: "LIVE", key: "channel-1" },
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
    channelKey: "channel-1",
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
    const amountOf = (n: number) => ({ total: n, paid: n, cancelled: 0 });
    expect(verifyPayment(paid({ amount: amountOf(PRICE - 1) }), ctx())).toEqual({
      ok: false,
      code: "amount",
    });
    expect(verifyPayment(paid({ amount: amountOf(PRICE + 1) }), ctx())).toEqual({
      ok: false,
      code: "amount",
    });
  });

  // 2026-11-01 부터 해외 접속 판매(원화 2,900원)도 국내와 같은 KG이니시스 채널로 들어온다.
  it("덧붙여 받는 금액(해외 판매가)으로 낸 결제는 그 금액으로 기록하고 그 밖의 금액은 거절한다", () => {
    const amountOf = (n: number) => ({ total: n, paid: n, cancelled: 0 });
    const withOverseas = ctx({ expected: EXPECTED, extraPrices: [2900] });

    const overseas = verifyPayment(paid({ amount: amountOf(2900) }), withOverseas);
    expect(overseas.ok && overseas.record.amount).toBe(2900);
    expect(verifyPayment(paid({ amount: amountOf(PRICE) }), withOverseas).ok).toBe(true);
    expect(verifyPayment(paid({ amount: amountOf(1999) }), withOverseas)).toEqual({ ok: false, code: "amount" });
    expect(verifyPayment(paid({ amount: { total: 2900, paid: PRICE, cancelled: 0 } }), withOverseas)).toEqual({
      ok: false,
      code: "amount",
    });
    // 덧붙인 금액이 없으면 해외 판매가는 받지 않는다.
    expect(verifyPayment(paid({ amount: amountOf(2900) }), ctx())).toEqual({ ok: false, code: "amount" });
  });

  it("가격표에 없는 상품은 덧붙인 금액과 같아도 거절한다", () => {
    const r = verifyPayment(
      paid({ amount: { total: 2900, paid: 2900, cancelled: 0 } }),
      ctx({ priceOf: () => undefined, extraPrices: [2900] }),
    );
    expect(r).toEqual({ ok: false, code: "amount" });
  });

  // 쿠폰·포인트로 total 은 1,000원이지만 실제로 낸 돈(paid)은 적은 결제다.
  it("총액은 상품 가격이지만 실제 결제 금액이 그보다 적으면 amount 로 거절한다", () => {
    const discounted = paid({ amount: { total: PRICE, paid: 1, cancelled: 0 } });
    expect(verifyPayment(discounted, ctx())).toEqual({ ok: false, code: "amount" });
  });

  it("실제 결제 금액이 상품 가격과 같아도 총액이 다르면 amount 로 거절한다", () => {
    const odd = paid({ amount: { total: PRICE + 500, paid: PRICE, cancelled: 0 } });
    expect(verifyPayment(odd, ctx())).toEqual({ ok: false, code: "amount" });
  });

  it("조회 응답에 실제 결제 금액이 없으면 amount 로 거절한다", () => {
    const noPaid = paid({ amount: { total: PRICE, cancelled: 0 } });
    expect(verifyPayment(noPaid, ctx())).toEqual({ ok: false, code: "amount" });
  });

  // 결제 뒤 환불로 취소된 금액이 있는 결제는 리포트를 열 근거가 못 된다.
  it("취소된 금액이 1원이라도 있으면 amount 로 거절한다", () => {
    const refunded = paid({ amount: { total: PRICE, paid: PRICE, cancelled: 1 } });
    expect(verifyPayment(refunded, ctx())).toEqual({ ok: false, code: "amount" });
  });

  it("조회 응답에 취소 금액 필드가 없으면 amount 로 거절한다", () => {
    const noCancelled = paid({ amount: { total: PRICE, paid: PRICE } });
    expect(verifyPayment(noCancelled, ctx())).toEqual({ ok: false, code: "amount" });
  });

  // 같은 상점의 다른 채널로 낸 결제 아이디를 들고 와도 우리 채널의 결제가 아니다.
  it("결제 채널 키가 설정한 키와 다르거나 없으면 channel 로 거절한다", () => {
    const other = paid({ channel: { type: "LIVE", key: "channel-2" } });
    expect(verifyPayment(other, ctx())).toEqual({ ok: false, code: "channel" });
    const noKey = paid({ channel: { type: "LIVE" } });
    expect(verifyPayment(noKey, ctx())).toEqual({ ok: false, code: "channel" });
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
    const testPayment = paid({ channel: { type: "TEST", key: "channel-1" } });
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
      channel: { type: "TEST", key: "channel-1" },
      currency: "USD",
      amount: { total: 1, paid: 1, cancelled: 0 },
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
    const liveChannel = { type: "LIVE", key: "channel-1" };
    expect(verifyPayment({ ...withCustom, channel: liveChannel }, ctx())).toEqual({
      ok: false,
      code: "currency",
    });
    expect(
      verifyPayment({ ...withCustom, channel: liveChannel, currency: "KRW" }, ctx()),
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
      const key = `${productId}:${targetId}`;
      const current = rows.get(key);
      // 실제 저장소처럼 이미 결제가 붙은 행은 덮지 않고 그 행을 돌려준다.
      if (current?.paymentId) return current;
      const row = { settled, paymentId: payment?.paymentId ?? null };
      rows.set(key, row);
      return row;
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
  // 중복 결제 테스트의 거절 로그가 테스트 출력에 섞이지 않게 막고, 새 테스트가 그 로그를 읽는 데도 쓴다.
  let errorSpy: MockInstance<typeof console.error>;
  beforeEach(() => {
    errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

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

  // 두 요청이 모두 "기록 없음" 을 읽은 뒤 저장하는 경쟁이다. 늦게 저장한 쪽은 덮지 못한다.
  it("조회 때는 비어 있었지만 저장 직전에 다른 결제가 붙었으면 duplicate_payment 를 낸다", async () => {
    const { store, rows } = fakeStore();
    const racing: SettleStore = {
      findPurchase: async () => null,
      recordPurchase: async (...args) => {
        rows.set("luck-deep:abc", { settled: true, paymentId: "pay-0" });
        return store.recordPurchase(...args);
      },
    };

    const r = await settlePayment(racing, recordOf({ paymentId: "pay-9" }));

    expect(r).toEqual({ ok: false, code: "duplicate_payment" });
    expect(rows.get("luck-deep:abc")?.paymentId).toBe("pay-0");
  });

  it("저장소가 이 결제 아이디는 다른 대상에 이미 쓰였다고 알리면 duplicate_payment 를 낸다", async () => {
    const used: SettleStore = {
      findPurchase: async () => null,
      recordPurchase: async () => null,
    };

    expect(await settlePayment(used, recordOf())).toEqual({
      ok: false,
      code: "duplicate_payment",
    });
  });

  it("서로 다른 두 결제가 같은 대상에 동시에 들어오면 하나만 기록되고 하나는 duplicate_payment 를 낸다", async () => {
    const { store, rows } = fakeStore();

    const results = await Promise.all([
      settlePayment(store, recordOf({ paymentId: "pay-1" })),
      settlePayment(store, recordOf({ paymentId: "pay-2" })),
    ]);

    expect(results.filter((r) => r.ok)).toHaveLength(1);
    expect(results.filter((r) => !r.ok)).toEqual([{ ok: false, code: "duplicate_payment" }]);
    expect(rows.size).toBe(1);
  });

  // 운영자는 서버 로그만 보고 이중 결제를 찾는다. 구매자 정보는 로그에 남기면 안 된다.
  it("다른 결제가 기록된 대상에 결제를 기록하려 하면 결제·상품·대상 아이디만 담은 로그를 한 줄 남긴다", async () => {
    const buyer = { name: "감시용구매자", phoneNumber: "010-9999-0000", email: "watch-buyer@example.com" };
    const payment = { ...paid({ id: "pay-9" }), customer: buyer } as PortonePayment;
    const verified = verifyPayment(payment, ctx({ paymentId: "pay-9" }));
    if (!verified.ok) throw new Error("픽스처가 판정을 통과하지 못했다");
    // 구매자 값이 입력에 실제로 들어 있어야 "로그에 없다"는 단언이 의미가 있다.
    for (const value of Object.values(buyer)) expect(JSON.stringify(payment)).toContain(value);
    const { store } = fakeStore({ settled: true, paymentId: "pay-0" });

    const r = await settlePayment(store, verified.record);

    expect(r).toEqual({ ok: false, code: "duplicate_payment" });
    expect(errorSpy).toHaveBeenCalledTimes(1);
    const logged = JSON.stringify(errorSpy.mock.calls[0]);
    expect(logged).toContain("paymentId=pay-9");
    expect(logged).toContain("productId=luck-deep");
    expect(logged).toContain("targetId=abc");
    for (const value of Object.values(buyer)) expect(logged).not.toContain(value);
  });

  // 조회에서는 걸리지 않고 저장 직전에 다른 결제가 붙는 경로도 같은 로그를 남겨야 이중 결제를 놓치지 않는다.
  it("조회 때는 비어 있었지만 저장 직전에 다른 결제가 붙으면 중복 결제 로그를 한 줄 남긴다", async () => {
    const { store, rows } = fakeStore();
    const racing: SettleStore = {
      findPurchase: async () => null,
      recordPurchase: async (...args) => {
        rows.set("luck-deep:abc", { settled: true, paymentId: "pay-0" });
        return store.recordPurchase(...args);
      },
    };

    await settlePayment(racing, recordOf({ paymentId: "pay-9" }));

    expect(errorSpy).toHaveBeenCalledTimes(1);
    expect(JSON.stringify(errorSpy.mock.calls[0])).toContain("paymentId=pay-9");
  });

  // 거절하기 전에 먼저 로그를 찍는 실수를 막는다. 앞의 두 테스트는 거절하는 경로라 그 실수에도 통과한다.
  it("정상 결제를 기록하고 같은 결제를 다시 기록해도 중복 결제 로그를 남기지 않는다", async () => {
    const { store } = fakeStore();

    const first = await settlePayment(store, recordOf());
    const second = await settlePayment(store, recordOf());

    expect([first, second]).toEqual([
      { ok: true, status: "recorded" },
      { ok: true, status: "already" },
    ]);
    expect(errorSpy).not.toHaveBeenCalled();
  });
});

describe("결제 기록의 동의 시각", () => {
  // 브라우저 확인과 웹훅이 읽어 온 시각이 저장소 기록 호출에 실려야 구매 행에 남는다.
  // 시각이 없는 쪽은 위 "결제 기록 멱등" 의 첫 테스트가 받는다. 기록 호출 인자에 동의 시각 키가 없어야 통과한다.
  it("동의 시각을 주고 결제를 기록하면 저장소에 넘기는 결제 정보에 그 시각이 실린다", async () => {
    const { store, calls } = fakeStore();

    const r = await settlePayment(store, recordOf(), "2026-10-10T03:04:05.000Z");

    expect(r).toEqual({ ok: true, status: "recorded" });
    expect(calls).toEqual([
      [
        "luck-deep",
        "abc",
        "tx-1",
        true,
        { amount: 1000, paymentId: "pay-1", consentedAt: "2026-10-10T03:04:05.000Z" },
      ],
    ]);
  });
});
