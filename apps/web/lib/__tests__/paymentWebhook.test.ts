import { describe, expect, it } from "vitest";

import { fetchPayment } from "../payment/portoneClient";
import {
  parseWebhookPayload,
  verifyWebhookSignature,
  type WebhookHeaders,
} from "../payment/webhook";

// 테스트용 가짜 비밀. 실제 값이 아니다.
const KEY_BYTES = new Uint8Array(24).map((_, i) => i + 1);
const SECRET = `whsec_${btoa(String.fromCharCode(...KEY_BYTES))}`;
const OTHER_SECRET = `whsec_${btoa(String.fromCharCode(...KEY_BYTES.map((b) => b + 1)))}`;
const NOW = 1_800_000_000;
const BODY = JSON.stringify({ type: "Transaction.Paid", data: { paymentId: "pay-1" } });

async function sign(secret: string, id: string, timestamp: string, body: string) {
  const raw = atob(secret.slice("whsec_".length));
  const bytes = Uint8Array.from(raw, (c) => c.charCodeAt(0));
  const key = await crypto.subtle.importKey(
    "raw",
    bytes,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const mac = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(`${id}.${timestamp}.${body}`),
  );
  return `v1,${btoa(String.fromCharCode(...new Uint8Array(mac)))}`;
}

async function headersAt(timestamp: number, secret = SECRET, body = BODY): Promise<WebhookHeaders> {
  const ts = String(timestamp);
  return { id: "msg-1", timestamp: ts, signature: await sign(secret, "msg-1", ts, body) };
}

describe("웹훅 서명 검증", () => {
  it("서명이 맞는 본문은 통과한다", async () => {
    expect(await verifyWebhookSignature(SECRET, BODY, await headersAt(NOW), NOW)).toBe(true);
  });

  it("본문이 한 글자 바뀌면 거부한다", async () => {
    const headers = await headersAt(NOW);
    expect(await verifyWebhookSignature(SECRET, BODY.replace("pay-1", "pay-2"), headers, NOW)).toBe(
      false,
    );
  });

  it("다른 비밀로 만든 서명은 거부한다", async () => {
    const headers = await headersAt(NOW, OTHER_SECRET);
    expect(await verifyWebhookSignature(SECRET, BODY, headers, NOW)).toBe(false);
  });

  it("타임스탬프가 지금과 정확히 5분 벌어져도 통과한다", async () => {
    expect(await verifyWebhookSignature(SECRET, BODY, await headersAt(NOW - 300), NOW)).toBe(true);
    expect(await verifyWebhookSignature(SECRET, BODY, await headersAt(NOW + 300), NOW)).toBe(true);
  });

  it("타임스탬프가 5분 1초 넘게 벌어지면 서명이 맞아도 거부한다", async () => {
    expect(await verifyWebhookSignature(SECRET, BODY, await headersAt(NOW - 301), NOW)).toBe(false);
    expect(await verifyWebhookSignature(SECRET, BODY, await headersAt(NOW + 301), NOW)).toBe(false);
  });

  it("서명이 여럿 이어진 헤더에서 하나만 맞아도 통과한다", async () => {
    const good = await headersAt(NOW);
    const wrong = await sign(OTHER_SECRET, "msg-1", String(NOW), BODY);
    const headers = { ...good, signature: `${wrong} ${good.signature}` };
    expect(await verifyWebhookSignature(SECRET, BODY, headers, NOW)).toBe(true);
  });

  it("헤더가 하나라도 없으면 거부한다", async () => {
    const good = await headersAt(NOW);
    expect(await verifyWebhookSignature(SECRET, BODY, { ...good, id: null }, NOW)).toBe(false);
    expect(await verifyWebhookSignature(SECRET, BODY, { ...good, timestamp: null }, NOW)).toBe(false);
    expect(await verifyWebhookSignature(SECRET, BODY, { ...good, signature: null }, NOW)).toBe(false);
  });

  it("타임스탬프가 숫자가 아니거나 비밀이 base64 가 아니면 거부한다", async () => {
    const good = await headersAt(NOW);
    const signedNaN = { id: "msg-1", timestamp: "abc", signature: await sign(SECRET, "msg-1", "abc", BODY) };
    expect(await verifyWebhookSignature(SECRET, BODY, signedNaN, NOW)).toBe(false);
    expect(await verifyWebhookSignature("whsec_***", BODY, good, NOW)).toBe(false);
  });
});

describe("웹훅 본문 읽기", () => {
  it("결제 완료 웹훅에서 paid 종류와 결제 아이디를 꺼낸다", () => {
    expect(parseWebhookPayload(BODY)).toEqual({ kind: "paid", paymentId: "pay-1" });
  });

  // 취소와 부분 취소를 한 종류로 합치면 호출한 쪽이 둘을 구분하지 못한다. type 마다 종류를 따로 낸다.
  it.each([
    ["Transaction.Failed", "failed"],
    ["Transaction.Cancelled", "cancelled"],
    ["Transaction.PartialCancelled", "partial_cancelled"],
  ] as const)("%s 웹훅에서 %s 종류와 결제 아이디를 꺼낸다", (type, kind) => {
    const body = JSON.stringify({ type, data: { paymentId: "pay-1" } });
    expect(parseWebhookPayload(body)).toEqual({ kind, paymentId: "pay-1" });
  });

  // 취소 type 을 받게 된 뒤에도 그 밖의 type 은 조회하지 않고 null 로 넘겨야 한다.
  it("알 수 없는 type 과 깨진 본문은 null 이다", () => {
    expect(parseWebhookPayload(JSON.stringify({ type: "Transaction.Ready", data: { paymentId: "p" } }))).toBeNull();
    expect(parseWebhookPayload(JSON.stringify({ type: "Transaction.Paid", data: {} }))).toBeNull();
    expect(parseWebhookPayload("not json")).toBeNull();
  });

  // 결제 아이디가 빈 문자열이면 조회 주소가 `/payments/` 가 되므로 어느 종류든 null 이어야 한다.
  it.each(["Transaction.Paid", "Transaction.Failed", "Transaction.Cancelled", "Transaction.PartialCancelled"])(
    "%s 웹훅의 결제 아이디가 빈 문자열이면 null 이다",
    (type) => {
      expect(parseWebhookPayload(JSON.stringify({ type, data: { paymentId: "" } }))).toBeNull();
    },
  );
});

describe("결제 조회 클라이언트", () => {
  function fakeFetch(respond: () => Response | Promise<Response>) {
    const calls: { url: string; headers: Record<string, string> }[] = [];
    const impl = (async (url: string, init?: RequestInit) => {
      calls.push({ url, headers: init?.headers as Record<string, string> });
      return respond();
    }) as unknown as typeof fetch;
    return { impl, calls };
  }

  it("200 이면 결제 값을 돌려주고 주소와 인증 헤더를 맞춰 부른다", async () => {
    const { impl, calls } = fakeFetch(() => Response.json({ id: "pay/1", status: "PAID" }));
    const result = await fetchPayment("pay/1", "test-secret", impl);
    expect(result).toEqual({ ok: true, payment: { id: "pay/1", status: "PAID" } });
    expect(calls).toEqual([
      {
        url: "https://api.portone.io/payments/pay%2F1",
        headers: { Authorization: "PortOne test-secret" },
      },
    ]);
  });

  it("404 와 그 밖의 다시 보내도 소용없는 4xx 는 다시 시도하지 않는다", async () => {
    for (const status of [404, 400, 422]) {
      const { impl } = fakeFetch(() => new Response("{}", { status }));
      expect(await fetchPayment("p", "s", impl)).toEqual({ ok: false, retryable: false, ...(status === 404 ? { missing: true } : {}) });
    }
  });

  it("5xx 와 네트워크 오류와 401·403·408·429 는 다시 시도할 수 있다", async () => {
    for (const status of [503, 401, 403, 408, 429]) {
      const server = fakeFetch(() => new Response("{}", { status }));
      expect(await fetchPayment("p", "s", server.impl)).toEqual({ ok: false, retryable: true });
    }
    const network = fakeFetch(() => {
      throw new TypeError("network");
    });
    expect(await fetchPayment("p", "s", network.impl)).toEqual({ ok: false, retryable: true });
  });
});
