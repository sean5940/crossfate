import { describe, expect, it, vi } from "vitest";

import type { Purchase } from "../db/types";
import type { PaymentConfig } from "../payment/config";
import { confirmPortonePayment, targetExists, type ConfirmStore } from "../payment/confirm";
import { encodeConsentCustomData } from "../payment/consent";
import { encodeCustomData } from "../payment/verify";

// 테스트용 가짜 값. 실제 비밀이 아니다.
const CONFIG: Extract<PaymentConfig, { mode: "portone" }> = {
  mode: "portone",
  apiSecret: "api-secret",
  webhookSecret: "whsec_abc",
  storeId: "store",
  channelKey: "channel",
  channelType: "LIVE",
};

const PAYMENT_ID = "0b0f2a52-6f0c-4c6e-9a43-0d1f5f5d3a11";

function paidBody(paymentId = PAYMENT_ID) {
  return {
    id: paymentId,
    status: "PAID",
    transactionId: "tx-1",
    amount: { total: 1000, paid: 1000, cancelled: 0 },
    currency: "KRW",
    channel: { type: "LIVE", key: "channel" },
    customData: encodeCustomData("luck-deep", "abc"),
    paidAt: "2026-10-08T03:00:00Z",
  };
}

function fakeFetch(body: unknown = paidBody()) {
  return vi.fn(async () => new Response(JSON.stringify(body), { status: 200 })) as unknown as typeof fetch;
}

function purchase(over: Partial<Purchase>): Purchase {
  return {
    id: "p1",
    productId: "luck-deep",
    targetId: "abc",
    transactionId: null,
    paidAt: "2026-10-08T03:00:00.000Z",
    settled: false,
    amount: null,
    paymentId: null,
    refundedAt: null,
    consentedAt: null,
    ...over,
  };
}

/** 결과 abc 와 궁합 m1 만 있는 저장소. 구매는 목록으로 준다. */
function fakeStore(purchases: Purchase[] = []) {
  const rows = [...purchases];
  const store: ConfirmStore = {
    getReading: async (id) =>
      id === "abc" ? { id, input: { date: "1994-03-15" }, createdAt: "2026-10-01T00:00:00Z" } : null,
    getMatch: async (id) =>
      id === "m1" ? { id, a: "abc", b: "def", createdAt: "2026-10-01T00:00:00Z" } : null,
    findPurchase: async (productId, targetId) =>
      rows.find((p) => p.productId === productId && p.targetId === targetId) ?? null,
    recordPurchase: vi.fn(async (productId, targetId, transactionId, settled, payment) => {
      const row = purchase({
        productId,
        targetId,
        transactionId,
        settled,
        amount: payment?.amount ?? null,
        paymentId: payment?.paymentId ?? null,
        consentedAt: payment?.consentedAt ?? null,
      });
      rows.push(row);
      return row;
    }),
  };
  return { store, rows };
}

async function confirm(over: {
  paymentId?: string;
  productId?: "luck-deep" | "match-deep";
  targetId?: string;
  store?: ConfirmStore;
  fetchImpl?: typeof fetch;
}) {
  return confirmPortonePayment({
    config: CONFIG,
    store: over.store ?? fakeStore().store,
    fetchImpl: over.fetchImpl ?? fakeFetch(),
    request: {
      productId: over.productId ?? "luck-deep",
      targetId: over.targetId ?? "abc",
      paymentId: over.paymentId ?? PAYMENT_ID,
    },
  });
}

describe("결제 확인 요청 걸러내기", () => {
  it("UUID 모양 결제 아이디는 통과해 포트원에 묻고 기록한다", async () => {
    const { store, rows } = fakeStore();
    const fetchImpl = fakeFetch();

    expect(await confirm({ store, fetchImpl })).toEqual({ ok: true });
    expect(fetchImpl).toHaveBeenCalledTimes(1);
    expect(rows[0]?.paymentId).toBe(PAYMENT_ID);
  });

  // 임의 문자열로 포트원 조회를 남발하거나 경로를 바꿔 다른 주소를 조회하게 만드는 요청이다.
  it.each([
    ["", "빈 문자열"],
    ["../payments", "경로 이동"],
    ["pay?x=1", "질의 문자열"],
    ["pay id", "공백"],
    ["가나다", "한글"],
    ["a".repeat(65), "65자"],
  ])("결제 아이디가 %j (%s) 이면 포트원에 묻지 않고 거절한다", async (paymentId) => {
    const fetchImpl = fakeFetch();
    expect(await confirm({ paymentId, fetchImpl })).toEqual({ ok: false, retryable: false });
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  // 2026-11-01 부터 해외 접속 판매(원화 2,900원)도 같은 KG이니시스 채널로 들어온다.
  it("해외 판매가 2,900원 결제는 확인하고 그 금액을 구매 행에 남긴다", async () => {
    const { store, rows } = fakeStore();
    const body = { ...paidBody(), amount: { total: 2900, paid: 2900, cancelled: 0 } };

    expect(await confirm({ store, fetchImpl: fakeFetch(body) })).toEqual({ ok: true });
    expect(rows[0]?.amount).toBe(2900);
  });

  it("국내가도 해외 판매가도 아닌 금액은 거절한다", async () => {
    const { store, rows } = fakeStore();
    const body = { ...paidBody(), amount: { total: 1999, paid: 1999, cancelled: 0 } };

    expect(await confirm({ store, fetchImpl: fakeFetch(body) })).toEqual({ ok: false, retryable: false });
    expect(rows).toHaveLength(0);
  });

  it("결제 아이디가 64자면 통과한다", async () => {
    const fetchImpl = fakeFetch(paidBody("a".repeat(64)));
    expect(await confirm({ paymentId: "a".repeat(64), fetchImpl })).toEqual({ ok: true });
  });

  it("결과가 없는 대상이면 포트원에 묻지 않고 거절한다", async () => {
    const fetchImpl = fakeFetch();
    expect(await confirm({ targetId: "없는결과", fetchImpl })).toEqual({
      ok: false,
      retryable: false,
    });
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it("궁합이 없는 대상이면 포트원에 묻지 않고 거절한다", async () => {
    const fetchImpl = fakeFetch();
    expect(await confirm({ productId: "match-deep", targetId: "abc", fetchImpl })).toEqual({
      ok: false,
      retryable: false,
    });
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it("이미 이 결제로 열린 대상이면 포트원에 묻지 않고 성공을 낸다", async () => {
    const { store } = fakeStore([purchase({ settled: true, paymentId: PAYMENT_ID, amount: 1000 })]);
    const fetchImpl = fakeFetch();

    expect(await confirm({ store, fetchImpl })).toEqual({ ok: true });
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it("다른 결제로 이미 열린 대상이면 포트원에 묻지 않고 거절한다", async () => {
    const { store } = fakeStore([purchase({ settled: true, paymentId: "pay-0", amount: 1000 })]);
    const fetchImpl = fakeFetch();

    expect(await confirm({ store, fetchImpl })).toEqual({ ok: false, retryable: false });
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it("무료 기간 기록만 있는 대상은 포트원에 물어 결제 기록으로 올린다", async () => {
    const { store } = fakeStore([purchase({ settled: false, paymentId: null })]);
    const fetchImpl = fakeFetch();

    expect(await confirm({ store, fetchImpl })).toEqual({ ok: true });
    expect(fetchImpl).toHaveBeenCalledTimes(1);
    expect(store.recordPurchase).toHaveBeenCalledTimes(1);
  });
});

describe("결제 확인이 구매 행에 남기는 동의 시각", () => {
  const CONSENTED_AT = "2026-10-10T03:04:05.000Z";

  /** 서버가 결제 준비 때 서명한 증거가 실린 결제 조회 응답. */
  async function signedPaidBody() {
    const customData = await encodeConsentCustomData(CONFIG.apiSecret, {
      paymentId: PAYMENT_ID,
      productId: "luck-deep",
      targetId: "abc",
      consentedAt: CONSENTED_AT,
    });
    return { ...paidBody(), customData };
  }

  // 서명된 시각이 구매 행에 실제로 남는지 보는 양성 대조다. 아래 두 테스트의 null 단언은 이 테스트가 통과해야 의미가 있다.
  it("서명된 동의 증거가 실린 결제를 확인하면 구매 행에 그 시각이 남는다", async () => {
    const { store, rows } = fakeStore();
    const fetchImpl = fakeFetch(await signedPaidBody());

    expect(await confirm({ store, fetchImpl })).toEqual({ ok: true });
    expect(rows[0]?.consentedAt).toBe(CONSENTED_AT);
  });

  // 증거는 부가 기록이다. 증거가 없다고 돈을 낸 사용자의 리포트를 막으면 안 된다.
  it("동의 증거가 없는 결제도 기록하고 동의 시각은 비워 둔다", async () => {
    const { store, rows } = fakeStore();

    expect(await confirm({ store })).toEqual({ ok: true });
    expect(rows[0]?.paymentId).toBe(PAYMENT_ID);
    expect(rows[0]?.consentedAt).toBeNull();
  });

  // 시각을 고쳐 쓴 증거는 서명이 맞지 않는다. 그래도 결제 확인은 이미 통과했으니 거절하지 않고 시각만 비운다.
  it("동의 증거의 시각이 변조된 결제도 거절하지 않고 기록하되 동의 시각은 비워 둔다", async () => {
    const { store, rows } = fakeStore();
    const signed = await signedPaidBody();
    const tampered = JSON.stringify({
      ...JSON.parse(signed.customData),
      c: "2026-10-10T03:04:06.000Z",
    });
    const fetchImpl = fakeFetch({ ...signed, customData: tampered });

    expect(await confirm({ store, fetchImpl })).toEqual({ ok: true });
    expect(rows[0]?.paymentId).toBe(PAYMENT_ID);
    expect(rows[0]?.consentedAt).toBeNull();
  });
});

describe("targetExists", () => {
  it("결과 상품은 결과가 있을 때만, 궁합 상품은 궁합이 있을 때만 참이다", async () => {
    const { store } = fakeStore();
    expect(await targetExists(store, "luck-deep", "abc")).toBe(true);
    expect(await targetExists(store, "luck-deep", "m1")).toBe(false);
    expect(await targetExists(store, "match-deep", "m1")).toBe(true);
    expect(await targetExists(store, "match-deep", "abc")).toBe(false);
  });
});
