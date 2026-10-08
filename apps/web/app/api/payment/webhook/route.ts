/**
 * 포트원 웹훅 수신.
 *
 * 서명은 본문 원문으로 본다. 처리와 응답 코드 고르기는 `processWebhook` 이 맡는다.
 * 웹훅에는 상품·대상 기대값이 없어 어댑터의 `confirm` 을 쓰지 않는다.
 * 기대값은 결제에 실린 `customData` 에서 읽는다.
 */

import { getCloudflareContext } from "@opennextjs/cloudflare";

import { DEFAULT_LOCALE, findProduct } from "@crossfate/narrate";

import { store } from "@/lib/db";
import { resolvePaymentConfig, type PaymentEnv } from "@/lib/payment/config";
import { processWebhook } from "@/lib/payment/webhookOutcome";

const NAMES = [
  "PORTONE_API_SECRET",
  "PORTONE_WEBHOOK_SECRET",
  "PORTONE_STORE_ID",
  "PORTONE_CHANNEL_KEY",
  "PORTONE_CHANNEL_TYPE",
] as const;

/** Worker 바인딩을 먼저 보고 없으면 환경 변수를 본다. `lib/purchase.ts` 와 같은 방식이다. */
function readPaymentEnv(): PaymentEnv {
  let bound: PaymentEnv = {};
  try {
    bound = getCloudflareContext().env as PaymentEnv;
  } catch {
    // Worker 밖이다. 환경 변수를 본다.
  }
  return Object.fromEntries(NAMES.map((name) => [name, bound[name] || process.env[name]]));
}

export async function POST(request: Request): Promise<Response> {
  const status = await processWebhook({
    config: resolvePaymentConfig(readPaymentEnv()),
    rawBody: await request.text(),
    headers: {
      id: request.headers.get("webhook-id"),
      timestamp: request.headers.get("webhook-timestamp"),
      signature: request.headers.get("webhook-signature"),
    },
    nowSeconds: Math.floor(Date.now() / 1000),
    store: store(),
    priceOf: (id) => findProduct(id, DEFAULT_LOCALE)?.price,
  });
  return new Response(null, { status });
}
