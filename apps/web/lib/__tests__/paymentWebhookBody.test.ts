import { describe, expect, it, vi } from "vitest";

import type { PaymentConfig } from "../payment/config";
import { readLimitedBody } from "../payment/webhook";
import { processWebhookRequest, type WebhookStore } from "../payment/webhookOutcome";

// 테스트용 가짜 비밀. 실제 값이 아니다.
const KEY_BYTES = new Uint8Array(24).map((_, i) => i + 1);
const SECRET = `whsec_${btoa(String.fromCharCode(...KEY_BYTES))}`;
const NOW = 1_800_000_000;
const LIMIT = 64 * 1024;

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

function post(body: string, headers: Record<string, string> = {}) {
  return new Request("https://crossfate.example/api/payment/webhook", {
    method: "POST",
    body,
    headers: { "webhook-id": "msg-1", "webhook-timestamp": String(NOW), ...headers },
  });
}

/** 스트림 본문 요청. Node 는 `duplex` 옵션을 요구하는데 타입에는 없다. */
function streamPost(stream: ReadableStream<Uint8Array>, headers: Record<string, string> = {}) {
  const init = { method: "POST", body: stream, headers, duplex: "half" } as RequestInit;
  return new Request("https://crossfate.example/api/payment/webhook", init);
}

function deps(fetchImpl = vi.fn() as unknown as typeof fetch) {
  const store: WebhookStore = {
    findPurchase: async () => null,
    recordPurchase: vi.fn(async () => null),
    markPurchaseRefunded: vi.fn(async () => null),
  };
  return { config: CONFIG, nowSeconds: NOW, store, priceOf: () => 1000, fetchImpl };
}

/** 지정한 조각 수만큼만 내보내는 본문. 몇 조각이나 읽혔는지 센다. */
function countedStream(chunks: Uint8Array[]) {
  let pulled = 0;
  const stream = new ReadableStream<Uint8Array>({
    pull(controller) {
      const next = chunks[pulled];
      pulled += 1;
      if (next) controller.enqueue(next);
      else controller.close();
    },
  });
  return { stream, pulled: () => pulled };
}

describe("웹훅 본문 크기 제한", () => {
  it("본문이 64KB 이하면 글자 그대로 읽는다", async () => {
    const body = "a".repeat(LIMIT);
    expect(await readLimitedBody(post(body), LIMIT)).toBe(body);
  });

  it("본문이 64KB 를 1바이트라도 넘으면 읽은 값 대신 null 을 낸다", async () => {
    expect(await readLimitedBody(post("a".repeat(LIMIT + 1)), LIMIT)).toBeNull();
  });

  it("한글처럼 글자 수는 적어도 바이트가 한도를 넘으면 null 을 낸다", async () => {
    const body = "가".repeat(Math.floor(LIMIT / 3) + 1);
    expect(body.length).toBeLessThan(LIMIT);
    expect(await readLimitedBody(post(body), LIMIT)).toBeNull();
  });

  it("Content-Length 가 한도를 넘는다고 알리면 본문을 읽지 않고 null 을 낸다", async () => {
    const { stream, pulled } = countedStream(Array.from({ length: 5 }, () => new Uint8Array(10)));
    const request = streamPost(stream, { "content-length": String(LIMIT + 1) });
    expect(await readLimitedBody(request, LIMIT)).toBeNull();
    // 스트림은 만들어질 때 한 조각을 미리 당긴다. 읽었다면 그보다 더 당겨진다.
    expect(pulled()).toBeLessThanOrEqual(1);
  });

  // 헤더를 속이거나 청크로 보내면 Content-Length 가 없다. 읽는 동안 세어 멈춰야 한다.
  it("Content-Length 없이 조각으로 오는 본문도 한도를 넘는 순간 멈추고 null 을 낸다", async () => {
    const chunk = new Uint8Array(LIMIT / 4).fill(97);
    const { stream, pulled } = countedStream(Array.from({ length: 100 }, () => chunk));
    const request = streamPost(stream);
    expect(await readLimitedBody(request, LIMIT)).toBeNull();
    expect(pulled()).toBeLessThan(10);
  });
});

describe("웹훅 요청 처리", () => {
  // 서명이 틀린 큰 본문이 400 이 아니라 413 을 받으면 크기를 서명보다 먼저 본 것이다.
  it("본문이 64KB 를 넘으면 서명이 틀려도 서명 검증 전에 413 을 낸다", async () => {
    const fetchImpl = vi.fn() as unknown as typeof fetch;
    const request = post("a".repeat(LIMIT + 1), { "webhook-signature": "v1,AAAA" });
    expect(await processWebhookRequest(request, deps(fetchImpl))).toBe(413);
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it("본문이 한도 안이면 서명이 틀린 요청은 400 을 낸다", async () => {
    const request = post("{}", { "webhook-signature": "v1,AAAA" });
    expect(await processWebhookRequest(request, deps())).toBe(400);
  });

  it("본문이 한도 안이고 서명이 맞으면 처리해서 200 을 낸다", async () => {
    const body = JSON.stringify({ type: "Transaction.Ready", data: { paymentId: "pay-1" } });
    const request = post(body, { "webhook-signature": await sign(body) });
    expect(await processWebhookRequest(request, deps())).toBe(200);
  });

  it("포트원 설정이 아니면 본문 크기와 상관없이 404 를 낸다", async () => {
    const request = post("a".repeat(LIMIT + 1));
    const input = { ...deps(), config: { mode: "dev" } as PaymentConfig };
    expect(await processWebhookRequest(request, input)).toBe(404);
  });
});
