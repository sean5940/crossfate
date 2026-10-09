import { describe, expect, it, vi } from "vitest";

import type { PaymentConfig } from "../payment/config";
import type { SettleStore } from "../payment/settle";
import { encodeCustomData } from "../payment/verify";
import { processWebhook } from "../payment/webhookOutcome";

// 테스트용 가짜 비밀. 실제 값이 아니다.
const KEY_BYTES = new Uint8Array(24).map((_, i) => i + 1);
const SECRET = `whsec_${btoa(String.fromCharCode(...KEY_BYTES))}`;
const NOW = 1_800_000_000;
const BODY = JSON.stringify({ type: "Transaction.Paid", data: { paymentId: "pay-1" } });

const CONFIG: PaymentConfig = {
  mode: "portone",
  apiSecret: "api-secret",
  webhookSecret: SECRET,
  storeId: "store",
  channelKey: "channel",
  channelType: "LIVE",
};

async function sign(body: string) {
  const key = await crypto.subtle.importKey(
    "raw",
    KEY_BYTES,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const mac = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(`msg-1.${NOW}.${body}`),
  );
  return `v1,${btoa(String.fromCharCode(...new Uint8Array(mac)))}`;
}

async function signedHeaders(body = BODY) {
  return { id: "msg-1", timestamp: String(NOW), signature: await sign(body) };
}

function paidBody(over: Record<string, unknown> = {}) {
  return {
    id: "pay-1",
    status: "PAID",
    transactionId: "tx-1",
    amount: { total: 1000, paid: 1000, cancelled: 0 },
    currency: "KRW",
    channel: { type: "LIVE", key: "channel" },
    customData: encodeCustomData("luck-deep", "abc"),
    paidAt: "2026-10-08T03:00:00Z",
    ...over,
  };
}

function fakeFetch(status: number, body: unknown = {}) {
  return vi.fn(async () => new Response(JSON.stringify(body), { status })) as unknown as typeof fetch;
}

function fakeStore() {
  const rows: { paymentId: string | null; settled: boolean }[] = [];
  const store: SettleStore = {
    findPurchase: async () => rows[0] ?? null,
    recordPurchase: vi.fn(async (_p, _t, _tx, settled, payment) => {
      const row = { paymentId: payment?.paymentId ?? null, settled };
      rows[0] = row;
      return row;
    }),
  };
  return { store, rows };
}

async function run(over: {
  config?: PaymentConfig;
  fetchImpl?: typeof fetch;
  store?: SettleStore;
  rawBody?: string;
  headers?: Awaited<ReturnType<typeof signedHeaders>>;
}) {
  const rawBody = over.rawBody ?? BODY;
  return processWebhook({
    config: over.config ?? CONFIG,
    rawBody,
    headers: over.headers ?? (await signedHeaders(rawBody)),
    nowSeconds: NOW,
    store: over.store ?? fakeStore().store,
    priceOf: () => 1000,
    fetchImpl: over.fetchImpl ?? fakeFetch(200, paidBody()),
  });
}

describe("웹훅 처리 결과의 응답 코드", () => {
  it("포트원 설정이 아니면 서명을 보기 전에 404 를 낸다", async () => {
    expect(await run({ config: { mode: "dev" } })).toBe(404);
    expect(await run({ config: { mode: "misconfigured", missing: ["PORTONE_STORE_ID"] } })).toBe(
      404,
    );
  });

  it("서명이 틀린 요청은 조회 없이 400 을 낸다", async () => {
    const fetchImpl = fakeFetch(200, paidBody());
    const status = await run({
      headers: { id: "msg-1", timestamp: String(NOW), signature: "v1,AAAA" },
      fetchImpl,
    });
    expect(status).toBe(400);
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it("결제 완료가 아닌 type 은 조회 없이 200 을 낸다", async () => {
    const fetchImpl = fakeFetch(200, paidBody());
    const rawBody = JSON.stringify({ type: "Transaction.Cancelled", data: { paymentId: "pay-1" } });
    expect(await run({ rawBody, fetchImpl })).toBe(200);
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it("결제 조회가 5xx 로 실패하면 포트원이 다시 보내도록 500 을 낸다", async () => {
    expect(await run({ fetchImpl: fakeFetch(503) })).toBe(500);
  });

  it("결제 조회가 404 면 다시 보내도 소용없으니 200 을 낸다", async () => {
    expect(await run({ fetchImpl: fakeFetch(404) })).toBe(200);
  });

  // API 비밀을 바꾸는 중이거나 포트원이 잠시 막은 때다. 200 으로 넘기면 진짜 결제가 영영 안 열린다.
  it.each([401, 403, 408, 429])(
    "결제 조회가 %i 로 실패하면 나중에 나을 수 있으니 포트원이 다시 보내도록 500 을 낸다",
    async (status) => {
      const { store, rows } = fakeStore();
      expect(await run({ fetchImpl: fakeFetch(status), store })).toBe(500);
      expect(rows).toHaveLength(0);
    },
  );

  it("결제 조회 응답이 JSON 이 아니면 다시 보내도 소용없으니 200 을 낸다", async () => {
    const broken = vi.fn(async () => new Response("<html>", { status: 200 })) as unknown as typeof fetch;
    expect(await run({ fetchImpl: broken })).toBe(200);
  });

  it("금액이 다른 결제는 기록하지 않고 200 을 낸다", async () => {
    const { store, rows } = fakeStore();
    const fetchImpl = fakeFetch(200, paidBody({ amount: { total: 999, paid: 999, cancelled: 0 } }));
    expect(await run({ fetchImpl, store })).toBe(200);
    expect(rows).toHaveLength(0);
  });

  it("다른 채널로 낸 결제는 기록하지 않고 200 을 낸다", async () => {
    const { store, rows } = fakeStore();
    const fetchImpl = fakeFetch(200, paidBody({ channel: { type: "LIVE", key: "other-channel" } }));
    expect(await run({ fetchImpl, store })).toBe(200);
    expect(rows).toHaveLength(0);
  });

  it("조회부터 기록까지 정상이면 구매 행 하나를 남기고 200 을 낸다", async () => {
    const { store, rows } = fakeStore();
    expect(await run({ store })).toBe(200);
    expect(rows).toEqual([{ paymentId: "pay-1", settled: true }]);
  });

  it("같은 웹훅이 다시 와도 구매 기록은 한 번만 쓰고 200 을 낸다", async () => {
    const { store } = fakeStore();
    await run({ store });
    expect(await run({ store })).toBe(200);
    expect(store.recordPurchase).toHaveBeenCalledTimes(1);
  });

  it("이미 다른 결제가 기록된 대상의 중복 결제는 덮지 않고 200 을 낸다", async () => {
    const { store, rows } = fakeStore();
    rows[0] = { paymentId: "pay-0", settled: true };
    expect(await run({ store })).toBe(200);
    expect(rows[0]?.paymentId).toBe("pay-0");
    expect(store.recordPurchase).not.toHaveBeenCalled();
  });
});
