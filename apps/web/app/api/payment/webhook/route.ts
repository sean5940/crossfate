/**
 * 포트원 웹훅 수신.
 *
 * 서명은 본문 원문으로 본다. 본문 읽기(크기 상한)와 처리, 응답 코드 고르기는
 * `processWebhookRequest` 가 맡는다.
 * 웹훅에는 상품·대상 기대값이 없어 어댑터의 `confirm` 을 쓰지 않는다.
 * 기대값은 결제에 실린 `customData` 에서 읽는다.
 */

import { DEFAULT_LOCALE, findProduct } from "@crossfate/narrate";

import { store } from "@/lib/db";
import { readPaymentConfig } from "@/lib/payment/env";
import { processWebhookRequest } from "@/lib/payment/webhookOutcome";
import { notePayRefused } from "@/server/landing/deed";
import { getPurchaseStore } from "@/server/purchases/purchase-store";
import { getPaidWishStore } from "@/server/wish/get-wish-store";

export async function POST(request: Request): Promise<Response> {
  const status = await processWebhookRequest(request, {
    config: readPaymentConfig(),
    nowSeconds: Math.floor(Date.now() / 1000),
    store: store(),
    purchaseStore: getPurchaseStore(),
    wishStore: getPaidWishStore(),
    priceOf: (id) => findProduct(id, DEFAULT_LOCALE)?.price,
    noteRefused: notePayRefused,
  });
  return new Response(null, { status });
}
