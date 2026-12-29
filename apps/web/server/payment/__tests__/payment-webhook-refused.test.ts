// @vitest-environment node
/**
 * 포트원이 막힌 결제를 알려 오면 웹훅 라우트가 방문 기록에 한 줄 적는지 끝까지 본다.
 * 세는 함수를 넘기는 줄이 빠져도 타입 검사는 통과하고 횟수만 0 이 된다. 0 은 막힌 결제가 없다는 말로 읽힌다.
 */
import { afterEach, expect, it, vi } from "vitest";

import { wishCustomData } from "@/server/wish/settle";
import { capturingLandingDataset } from "@/test-support/landing";

const given = vi.hoisted(() => ({ env: {} as Record<string, unknown> }));
vi.mock("@opennextjs/cloudflare", () => ({ getCloudflareContext: () => ({ env: given.env }) }));
vi.mock("next/headers", () => ({ headers: async () => new Headers() }));
// 막힌 결제는 저장소를 만지지 않는다. 빈 객체라 하나라도 부르면 던진다.
vi.mock("@/lib/db", () => ({ store: () => ({}) }));
vi.mock("@/server/purchases/purchase-store", () => ({ getPurchaseStore: () => ({}) }));
vi.mock("@/server/wish/get-wish-store", () => ({ getPaidWishStore: () => ({}) }));

import { POST } from "@/app/api/payment/webhook/route";

// 시험에서만 쓰는 가짜 비밀이다.
const KEY = new Uint8Array(24).fill(7);

async function signed(body: string): Promise<Request> {
  const at = String(Math.floor(Date.now() / 1000));
  const key = await crypto.subtle.importKey("raw", KEY, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const mac = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`msg-1.${at}.${body}`));
  const signature = `v1,${btoa(String.fromCharCode(...new Uint8Array(mac)))}`;
  const headers = { "webhook-id": "msg-1", "webhook-timestamp": at, "webhook-signature": signature };
  return new Request("https://crossfate.app/api/payment/webhook", { method: "POST", headers, body });
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it("소원지 카드가 거절됐다는 웹훅을 받으면 상품과 오류 코드만 한 줄 적고 200 을 낸다", async () => {
  vi.spyOn(console, "warn").mockImplementation(() => {});
  const visit = capturingLandingDataset();
  given.env = {
    VISIT: visit,
    PORTONE_API_SECRET: "api-secret",
    PORTONE_WEBHOOK_SECRET: `whsec_${btoa(String.fromCharCode(...KEY))}`,
    PORTONE_STORE_ID: "store",
    PORTONE_CHANNEL_KEY: "channel",
  };
  const payment = {
    id: "pay-1",
    status: "FAILED",
    amount: { total: 1000, paid: 0, cancelled: 0 },
    currency: "KRW",
    channel: { type: "LIVE", key: "channel" },
    customData: wishCustomData("wish-1"),
    failure: { pgCode: "00HH", pgMessage: "서브가맹점 정보 미확인" },
  };
  vi.stubGlobal("fetch", vi.fn(async () => Response.json(payment)));

  const response = await POST(await signed(JSON.stringify({ type: "Transaction.Failed", data: { paymentId: "pay-1" } })));

  expect(response.status).toBe(200);
  expect(visit.points().map((point) => point.blobs.filter(Boolean))).toEqual([["deed", "pay_refused", "/pay/bell-wish/00HH"]]);
});
