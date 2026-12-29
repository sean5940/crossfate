import { afterEach, describe, expect, it, vi } from "vitest";

import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";
import { eximbayPendingRecord } from "@/server/purchases/__tests__/eximbay-fixtures";
import { purchaseRecord } from "@/server/purchases/__tests__/support/store-fixtures";
import type { PurchaseStore } from "@/server/purchases/purchase-store";
import { createMemoryPaidWishStore } from "@/server/wish/memory-wish-store";
import { wishCustomData } from "@/server/wish/settle";
import type { PaidWishStore } from "@/server/wish/wish-store";

import { d1Store } from "../db/d1";
import type { PaymentConfig } from "../payment/config";
import { encodeConsentCustomData } from "../payment/consent";
import { encodeCustomData } from "../payment/verify";
import { processWebhook, type WebhookStore } from "../payment/webhookOutcome";
import { sqliteD1 } from "./sqliteD1";

// 테스트용 가짜 비밀. 실제 값이 아니다.
const KEY_BYTES = new Uint8Array(24).map((_, i) => i + 1);
const SECRET = `whsec_${btoa(String.fromCharCode(...KEY_BYTES))}`;
const NOW = 1_800_000_000;
const BODY = JSON.stringify({ type: "Transaction.Paid", data: { paymentId: "pay-1" } });

const API_SECRET = "api-secret";

const CONFIG: PaymentConfig = {
  mode: "portone",
  apiSecret: API_SECRET,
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
  const store: WebhookStore = {
    findPurchase: async () => rows[0] ?? null,
    recordPurchase: vi.fn(async (_p, _t, _tx, settled, payment) => {
      const row = { paymentId: payment?.paymentId ?? null, settled };
      rows[0] = row;
      return row;
    }),
    markPurchaseRefunded: vi.fn(async () => null),
  };
  return { store, rows };
}

async function run(over: {
  config?: PaymentConfig;
  fetchImpl?: typeof fetch;
  store?: WebhookStore;
  rawBody?: string;
  headers?: Awaited<ReturnType<typeof signedHeaders>>;
  nowSeconds?: number;
  purchaseStore?: PurchaseStore;
  wishStore?: PaidWishStore;
  noteRefused?: (product: string, code: string) => void;
}) {
  const rawBody = over.rawBody ?? BODY;
  return processWebhook({
    config: over.config ?? CONFIG,
    rawBody,
    headers: over.headers ?? (await signedHeaders(rawBody)),
    nowSeconds: over.nowSeconds ?? NOW,
    store: over.store ?? fakeStore().store,
    priceOf: () => 1000,
    fetchImpl: over.fetchImpl ?? fakeFetch(200, paidBody()),
    purchaseStore: over.purchaseStore,
    wishStore: over.wishStore,
    noteRefused: over.noteRefused,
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

  it("알 수 없는 type 은 조회 없이 200 을 낸다", async () => {
    const fetchImpl = fakeFetch(200, paidBody());
    const rawBody = JSON.stringify({ type: "Transaction.Ready", data: { paymentId: "pay-1" } });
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

describe("웹훅이 구매 행에 남기는 동의 시각", () => {
  const CONSENTED_AT = "2026-10-10T03:04:05.000Z";

  // 모의 저장소로는 시각이 값 그대로 남는지와 이미 든 시각이 지워지지 않는지를 확인하지 못한다. 실제 SQL 저장소를 쓴다.
  function emptyStore() {
    return d1Store(sqliteD1());
  }

  // 웹훅만 도착했고 결제에 동의 증거도 없는 경우다. 구매는 기록되고 동의 시각은 비며 열람 조건(환불 시각이 비어 있음)은 그대로다.
  it("동의 증거가 없는 결제의 웹훅만으로 기록하면 동의 시각과 환불 시각이 비어 있는 구매 행이 생긴다", async () => {
    const store = emptyStore();

    expect(await run({ store })).toBe(200);
    expect(await store.findPurchase("luck-deep", "abc")).toMatchObject({
      paymentId: "pay-1",
      settled: true,
      consentedAt: null,
      refundedAt: null,
    });
  });

  // 같은 결제를 브라우저 확인이 먼저 기록했다면 증거 없는 웹훅이 와도 그 시각이 지워지면 안 된다.
  it("브라우저 확인으로 동의 시각이 든 구매는 증거 없는 같은 결제의 웹훅이 와도 시각이 그대로다", async () => {
    const store = emptyStore();
    await store.recordPurchase("luck-deep", "abc", "tx-1", true, {
      amount: 1000,
      paymentId: "pay-1",
      consentedAt: CONSENTED_AT,
    });

    expect(await run({ store })).toBe(200);
    expect((await store.findPurchase("luck-deep", "abc"))?.consentedAt).toBe(CONSENTED_AT);
  });

  // 웹훅이 브라우저 확인보다 먼저 와도 결제에 서명된 증거가 실려 있으면 시각이 사라지지 않는다.
  it("서명된 동의 증거가 실린 결제의 웹훅이 구매 행을 만들면 그 시각이 남는다", async () => {
    const store = emptyStore();
    const customData = await encodeConsentCustomData(API_SECRET, {
      paymentId: "pay-1",
      productId: "luck-deep",
      targetId: "abc",
      consentedAt: CONSENTED_AT,
    });
    const fetchImpl = fakeFetch(200, paidBody({ customData }));

    expect(await run({ store, fetchImpl })).toBe(200);
    expect((await store.findPurchase("luck-deep", "abc"))?.consentedAt).toBe(CONSENTED_AT);
  });
});

describe("취소 웹훅 처리", () => {
  function cancelBody(type: string) {
    return JSON.stringify({ type, data: { paymentId: "pay-1" } });
  }

  // 취소된 결제의 조회 응답. 결제 확인 판정(verifyPayment)은 이 모양을 거절한다.
  // 그래서 환불이 기록되면 취소 웹훅이 그 판정을 거치지 않는다는 증거도 된다.
  function cancelledPayment(status: string) {
    return paidBody({ status, amount: { total: 1000, paid: 1000, cancelled: 1000 } });
  }

  // 구매 행 하나가 든 실제 SQL 저장소. 모의 저장소로는 환불 시각이 처음 값으로 남는지 확인하지 못한다.
  async function purchasedStore() {
    const store = d1Store(sqliteD1());
    await store.recordPurchase("luck-deep", "abc", "tx-1", true, { amount: 1000, paymentId: "pay-1" });
    return store;
  }

  afterEach(() => {
    vi.restoreAllMocks();
  });

  // 시각은 서명 헤더의 시각(NOW)이 아니라 웹훅을 처리한 시각(nowSeconds)으로 남아야 한다.
  it.each([
    ["Transaction.Cancelled", "CANCELLED"],
    ["Transaction.PartialCancelled", "PARTIAL_CANCELLED"],
  ])(
    "%s 웹훅에 조회가 %s 를 돌려주면 처리 시각으로 환불을 한 번 기록하고 200 을 낸다",
    async (type, status) => {
      const { store } = fakeStore();
      const fetchImpl = fakeFetch(200, cancelledPayment(status));
      expect(await run({ rawBody: cancelBody(type), fetchImpl, store, nowSeconds: NOW + 60 })).toBe(
        200,
      );
      expect(store.markPurchaseRefunded).toHaveBeenCalledTimes(1);
      expect(store.markPurchaseRefunded).toHaveBeenCalledWith("pay-1", "2027-01-15T08:01:00.000Z");
    },
  );

  // 웹훅 본문에 취소라고 적혀 있어도 상태는 조회가 정본이다. 거짓 취소로 남의 리포트를 잠그지 못해야 한다.
  it("웹훅은 취소 type 이어도 조회가 PAID 면 환불을 기록하지 않고 200 을 낸다", async () => {
    const { store } = fakeStore();
    const rawBody = cancelBody("Transaction.Cancelled");
    expect(await run({ rawBody, fetchImpl: fakeFetch(200, paidBody()), store })).toBe(200);
    expect(store.markPurchaseRefunded).not.toHaveBeenCalled();
  });

  // 부분 환불 기능이 없어 부분 취소도 환불로 잠근다. 운영자가 알아볼 수 있게 로그에 부분 취소라고 남긴다.
  it("조회가 PARTIAL_CANCELLED 면 부분 취소를 환불로 기록했다는 로그를 한 줄 남긴다", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const fetchImpl = fakeFetch(200, cancelledPayment("PARTIAL_CANCELLED"));
    const rawBody = cancelBody("Transaction.PartialCancelled");
    await run({ rawBody, fetchImpl, store: await purchasedStore() });
    expect(warn).toHaveBeenCalledTimes(1);
    const line = String(warn.mock.calls[0]?.[0]);
    expect(line).toContain("pay-1");
    expect(line).toContain("부분 취소");
  });

  // 환불 스크립트가 먼저 기록했거나 포트원이 같은 웹훅을 다시 보내면 같은 취소가 두 번 온다.
  it("같은 취소 웹훅이 처리 시각을 달리해 두 번 와도 환불 시각은 처음 처리한 시각이다", async () => {
    const store = await purchasedStore();
    const rawBody = cancelBody("Transaction.Cancelled");
    const fetchImpl = fakeFetch(200, cancelledPayment("CANCELLED"));
    await run({ rawBody, fetchImpl, store, nowSeconds: NOW + 60 });
    await run({ rawBody, fetchImpl, store, nowSeconds: NOW + 120 });
    const saved = await store.findPurchase("luck-deep", "abc");
    expect(saved?.refundedAt).toBe("2027-01-15T08:01:00.000Z");
  });

  it.each([
    [503, 500],
    [404, 200],
  ])(
    "취소 웹훅의 결제 조회가 %i 로 실패하면 환불을 기록하지 않고 %i 를 낸다",
    async (fetchStatus, expected) => {
      const { store } = fakeStore();
      const rawBody = cancelBody("Transaction.Cancelled");
      expect(await run({ rawBody, fetchImpl: fakeFetch(fetchStatus), store })).toBe(expected);
      expect(store.markPurchaseRefunded).not.toHaveBeenCalled();
    },
  );

  // 저장소 예외를 잡아 200 으로 바꾸면 포트원이 다시 보내지 않아 환불이 영영 기록되지 않는다.
  // 예외가 그대로 나가야 Next 가 500 을 내고 포트원이 같은 웹훅을 다시 보낸다.
  it("저장소가 환불 시각을 쓰다 예외를 던지면 200 을 내지 않고 그 예외로 끝난다", async () => {
    const store: WebhookStore = {
      ...fakeStore().store,
      markPurchaseRefunded: vi.fn(async () => {
        throw new Error("저장소 연결이 끊겼다");
      }),
    };
    const fetchImpl = fakeFetch(200, cancelledPayment("CANCELLED"));
    const rawBody = cancelBody("Transaction.Cancelled");
    await expect(run({ rawBody, fetchImpl, store })).rejects.toThrow("저장소 연결이 끊겼다");
  });

  // 이중 결제를 --orphan 으로 취소하면 그 결제 아이디의 구매 행이 없다. 500 을 내면 포트원이 의미 없이 다시 보낸다.
  it("취소된 결제의 구매 행이 없으면 다시 보내지 않도록 200 을 내고 로그를 한 줄 남긴다", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const fetchImpl = fakeFetch(200, cancelledPayment("CANCELLED"));
    const rawBody = cancelBody("Transaction.Cancelled");
    expect(await run({ rawBody, fetchImpl, store: d1Store(sqliteD1()) })).toBe(200);
    expect(warn).toHaveBeenCalledTimes(1);
    expect(String(warn.mock.calls[0]?.[0])).toContain("pay-1");
  });

  it("조회 응답의 결제 아이디가 웹훅과 다르면 환불을 기록하지 않고 200 을 낸다", async () => {
    const { store } = fakeStore();
    const fetchImpl = fakeFetch(200, { ...cancelledPayment("CANCELLED"), id: "pay-other" });
    const rawBody = cancelBody("Transaction.Cancelled");
    expect(await run({ rawBody, fetchImpl, store })).toBe(200);
    expect(store.markPurchaseRefunded).not.toHaveBeenCalled();
  });

  // 서명 확인이 먼저다. 위조한 취소 웹훅으로 남의 리포트를 잠그지 못해야 한다.
  it("서명이 틀린 취소 웹훅은 조회도 환불 기록도 없이 400 을 낸다", async () => {
    const { store } = fakeStore();
    const fetchImpl = fakeFetch(200, cancelledPayment("CANCELLED"));
    const status = await run({
      rawBody: cancelBody("Transaction.Cancelled"),
      headers: { id: "msg-1", timestamp: String(NOW), signature: "v1,AAAA" },
      fetchImpl,
      store,
    });
    expect(status).toBe(400);
    expect(fetchImpl).not.toHaveBeenCalled();
    expect(store.markPurchaseRefunded).not.toHaveBeenCalled();
  });
});

describe("막힌 결제 웹훅", () => {
  const rawBody = JSON.stringify({ type: "Transaction.Failed", data: { paymentId: "pay-1" } });
  const refused = (over: Record<string, unknown> = {}) =>
    paidBody({
      status: "FAILED",
      amount: { total: 1000, paid: 0, cancelled: 0 },
      failure: { reason: "PG사 결제 실패", pgCode: "00HH", pgMessage: "서브가맹점 정보 미확인" },
      ...over,
    });

  async function refuse(over: Record<string, unknown> = {}, fetchStatus = 200) {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const { store } = fakeStore();
    const noteRefused = vi.fn();
    const status = await run({ rawBody, fetchImpl: fakeFetch(fetchStatus, refused(over)), store, wishStore: createMemoryPaidWishStore(), noteRefused });
    expect(store.recordPurchase).not.toHaveBeenCalled();
    expect(store.markPurchaseRefunded).not.toHaveBeenCalled();
    return { status, counted: noteRefused.mock.calls, lines: warn.mock.calls.flat() };
  }

  afterEach(() => vi.restoreAllMocks());

  it.each([
    ["luck-deep", encodeCustomData("luck-deep", "abc")],
    ["bell-wish", wishCustomData("wish-1")],
    ["other", ""],
    ["other", JSON.stringify({ p: "누가 지어낸 값", t: "x" })],
  ])("무엇을 사다 막혔는지 %s 로 한 번 세고 까닭을 남기며 200 을 낸다", async (product, customData) => {
    expect(await refuse({ customData })).toEqual({
      status: 200,
      counted: [[product, "00HH"]],
      lines: [`[payment] 결제 안 됨 pay-1: ${product} 00HH 서브가맹점 정보 미확인`],
    });
  });

  it.each([
    ["없으면", undefined, "까닭 없음"],
    ["비어 있으면", null, "까닭 없음"],
    ["꼴이 다르면", { reason: "막힘", pgCode: "코드 / 아님" }, "막힘"],
  ])("오류 코드가 %s none 으로 센다", async (_name, failure, words) => {
    const { status, counted, lines } = await refuse({ failure });
    expect({ status, counted }).toEqual({ status: 200, counted: [["luck-deep", "none"]] });
    expect(lines).toEqual([`[payment] 결제 안 됨 pay-1: luck-deep none ${words}`]);
  });

  it.each([
    ["같은 번호로 다시 내서 이미 결제됐으면", { status: "PAID" }],
    ["조회한 결제 번호가 다르면", { id: "pay-other" }],
  ])("%s 세지 않고 200 을 낸다", async (_name, over) => {
    expect(await refuse(over)).toEqual({ status: 200, counted: [], lines: [] });
  });

  it("조회가 실패하면 세지 않고 포트원이 다시 보내게 한다", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(await refuse({}, 503)).toEqual({ status: 500, counted: [], lines: [] });
  });
});

describe("웹훅의 엑심베이 결제 확인", () => {
  const eximbayPaid = (total: number, currency = "USD") =>
    paidBody({ amount: { total, paid: total, cancelled: 0 }, currency, customData: "" });

  function eximbaySetup() {
    const purchaseStore = createMemoryPurchaseStore([
      eximbayPendingRecord({ id: "p1", product: "luck-deep", subjectId: "abc", paymentKey: "pay-1" }),
    ]);
    return { purchaseStore, legacy: fakeStore() };
  }

  it("엑심베이 구매에 99 USD 결제가 알려지면 결제 확인하지 않고 amount_mismatch 를 남기며 200 을 낸다", async () => {
    const { purchaseStore, legacy } = eximbaySetup();
    const error = vi.spyOn(console, "error").mockImplementation(() => {});

    const status = await run({ fetchImpl: fakeFetch(200, eximbayPaid(99)), store: legacy.store, purchaseStore });

    expect(status).toBe(200);
    const row = await purchaseStore.findById("p1");
    expect(row?.paymentConfirmedAt).toBeNull();
    expect(row?.settleFailure).toBe("amount_mismatch");
    expect(legacy.store.recordPurchase).not.toHaveBeenCalled();
    error.mockRestore();
  });

  it("엑심베이 구매에 통화가 KRW 인 결제가 알려지면 currency_mismatch 를 남기고 결제 확인하지 않는다", async () => {
    const { purchaseStore, legacy } = eximbaySetup();
    const error = vi.spyOn(console, "error").mockImplementation(() => {});

    await run({ fetchImpl: fakeFetch(200, eximbayPaid(199, "KRW")), store: legacy.store, purchaseStore });

    const row = await purchaseStore.findById("p1");
    expect(row?.paymentConfirmedAt).toBeNull();
    expect(row?.settleFailure).toBe("currency_mismatch");
    error.mockRestore();
  });

  it("엑심베이 구매에 199 USD 결제가 알려지면 결제 확인하고 국내 기록 길은 타지 않는다", async () => {
    const { purchaseStore, legacy } = eximbaySetup();

    const status = await run({ fetchImpl: fakeFetch(200, eximbayPaid(199)), store: legacy.store, purchaseStore });

    expect(status).toBe(200);
    const row = await purchaseStore.findById("p1");
    expect(row?.paymentConfirmedAt).toEqual(new Date(NOW * 1000));
    expect(row?.settleFailure).toBeNull();
    expect(legacy.store.recordPurchase).not.toHaveBeenCalled();
  });

  it("국내 구매는 purchaseStore 를 넘겨도 이 에픽 전과 같은 기록 결과를 낸다", async () => {
    const purchaseStore = createMemoryPurchaseStore([
      purchaseRecord({ id: "d1", subjectId: "abc", paymentKey: "pay-1" }),
    ]);
    const withStore = fakeStore();
    const without = fakeStore();

    expect(await run({ store: withStore.store, purchaseStore })).toBe(200);
    expect(await run({ store: without.store })).toBe(200);

    expect(withStore.rows).toEqual([{ paymentId: "pay-1", settled: true }]);
    expect(withStore.rows).toEqual(without.rows);
  });

  it("결제 키로 찾은 구매가 없으면 국내 길로 간다", async () => {
    const purchaseStore = createMemoryPurchaseStore([]);
    const legacy = fakeStore();

    expect(await run({ store: legacy.store, purchaseStore })).toBe(200);

    expect(legacy.rows).toEqual([{ paymentId: "pay-1", settled: true }]);
  });
});

describe("1,000원 소원지 웹훅", () => {
  const READY_LINE = "저녁마다 부엌 불이 켜져 있기를";
  const at = new Date(NOW * 1000).toISOString();
  const wishPaid = (over: Record<string, unknown> = {}) => paidBody({ customData: wishCustomData("wish-1"), paidAt: at, ...over });
  const cancelBody = JSON.stringify({ type: "Transaction.Cancelled", data: { paymentId: "pay-1" } });

  async function wishSetup() {
    const wishStore = createMemoryPaidWishStore();
    const now = new Date(NOW * 1000);
    await wishStore.start({ id: "wish-1", key: "key-1", paymentId: "pay-1", whom: 1, body: READY_LINE, openWanted: true, now, since: now, limit: 200 });
    return { wishStore, legacy: fakeStore(), error: vi.spyOn(console, "error").mockImplementation(() => {}) };
  }

  afterEach(() => vi.restoreAllMocks());

  it("결제되면 걸고 200 이며 옛 기록 길은 타지 않는다", async () => {
    const { wishStore, legacy } = await wishSetup();
    for (let turn = 0; turn < 2; turn += 1) {
      expect(await run({ fetchImpl: fakeFetch(200, wishPaid()), store: legacy.store, wishStore })).toBe(200);
    }
    expect(await wishStore.findById("wish-1")).toMatchObject({ hungAt: at, review: "ok" });
    expect(legacy.store.recordPurchase).not.toHaveBeenCalled();
  });

  it("취소되면 내리고 글을 비운다. 구매가 아직 없어도 내린다", async () => {
    const { wishStore, legacy } = await wishSetup();
    const status = await run({ rawBody: cancelBody, fetchImpl: fakeFetch(200, wishPaid({ status: "CANCELLED" })), store: legacy.store, wishStore });
    expect(status).toBe(200);
    expect(await wishStore.findById("wish-1")).toMatchObject({ downBy: "refund", body: null, purchase: null });
    expect(legacy.store.markPurchaseRefunded).not.toHaveBeenCalled();
  });

  it("취소 웹훅이어도 조회한 상태가 취소가 아니면 내리지 않는다", async () => {
    const { wishStore } = await wishSetup();
    await run({ rawBody: cancelBody, fetchImpl: fakeFetch(200, wishPaid()), wishStore });
    expect((await wishStore.findById("wish-1"))?.downBy).toBeNull();
  });

  it("모르는 상태와 저장 실패만 500 이고 로그에 글과 열쇠가 없다", async () => {
    const { wishStore, error } = await wishSetup();
    expect(await run({ fetchImpl: fakeFetch(200, wishPaid({ status: "PAY_PENDING" })), wishStore })).toBe(500);
    const broken = { ...wishStore, settle: async () => Promise.reject(new Error(`key-1 ${READY_LINE}`)) };
    expect(await run({ fetchImpl: fakeFetch(200, wishPaid()), wishStore: broken })).toBe(500);
    expect(error.mock.calls.flat()).toEqual(["[wish] 웹훅 처리 실패 pay-1: Error"]);
  });

  it("금액이 다르거나 걸 수 없으면 200 이고 결제 번호를 남긴다", async () => {
    const { wishStore, error } = await wishSetup();
    expect(await run({ fetchImpl: fakeFetch(200, wishPaid({ amount: { total: 999, paid: 999, cancelled: 0 } })), wishStore })).toBe(200);
    expect(await run({ fetchImpl: fakeFetch(200, wishPaid({ paidAt: "2027-02-15T00:30:00+09:00" })), wishStore })).toBe(200);
    expect(error.mock.calls.flat()).toEqual(["[wish] 웹훅 결제 확인 거절 pay-1: amount", "[wish] 돈은 받았는데 걸지 못함 pay-1"]);
  });

  it("리포트 결제는 소원지 저장소를 넘겨도 옛 길로 기록된다", async () => {
    const { wishStore, legacy } = await wishSetup();
    expect(await run({ store: legacy.store, wishStore })).toBe(200);
    expect(legacy.rows).toEqual([{ paymentId: "pay-1", settled: true }]);
    expect((await wishStore.findById("wish-1"))?.purchase).toBeNull();
  });
});
