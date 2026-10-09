/**
 * 웹훅 한 건을 처리하고 HTTP 응답 코드를 정한다.
 *
 * 서명 확인 → 결제 아이디 추출 → 조회 → 판정 → 기록을 잇고, 어디서 멈췄는지로
 * 코드를 고른다. 200 이 아니면 포트원이 같은 웹훅을 다시 보내므로 다시 보내 주면
 * 나을 실패(조회 5xx·401·403·408·429·네트워크)만 500 이다. 환경과 저장소는 인자로
 * 받아 Next 없이 테스트한다.
 */

import type { PaymentConfig } from "./config";
import { fetchPayment } from "./portoneClient";
import { settlePayment, type SettleStore } from "./settle";
import { verifyPayment } from "./verify";
import {
  parseWebhookPayload,
  readLimitedBody,
  verifyWebhookSignature,
  WEBHOOK_BODY_LIMIT,
  type WebhookHeaders,
} from "./webhook";

export interface WebhookInput {
  config: PaymentConfig;
  rawBody: string;
  headers: WebhookHeaders;
  nowSeconds: number;
  store: SettleStore;
  priceOf: Parameters<typeof verifyPayment>[1]["priceOf"];
  fetchImpl?: typeof fetch;
}

/**
 * 요청에서 본문을 읽어 처리한다. 본문이 상한을 넘으면 서명을 보기 전에 413 이다.
 * 포트원 설정이 아닌 환경은 본문을 읽지 않고 404 다.
 */
export async function processWebhookRequest(
  request: Request,
  input: Omit<WebhookInput, "rawBody" | "headers">,
): Promise<number> {
  if (input.config.mode !== "portone") return 404;

  const rawBody = await readLimitedBody(request, WEBHOOK_BODY_LIMIT);
  if (rawBody === null) return 413;

  return processWebhook({
    ...input,
    rawBody,
    headers: {
      id: request.headers.get("webhook-id"),
      timestamp: request.headers.get("webhook-timestamp"),
      signature: request.headers.get("webhook-signature"),
    },
  });
}

export async function processWebhook(input: WebhookInput): Promise<number> {
  const { config, rawBody } = input;
  if (config.mode !== "portone") return 404;

  const valid = await verifyWebhookSignature(
    config.webhookSecret,
    rawBody,
    input.headers,
    input.nowSeconds,
  );
  if (!valid) return 400;

  const payload = parseWebhookPayload(rawBody);
  if (!payload) return 200;
  // 결제 완료가 아닌 웹훅은 아직 조회하지 않는다.
  if (payload.kind !== "paid") return 200;
  const { paymentId } = payload;

  const fetched = await fetchPayment(paymentId, config.apiSecret, input.fetchImpl);
  if (!fetched.ok) {
    console.error(`[payment] 웹훅 결제 조회 실패 ${paymentId} retryable=${fetched.retryable}`);
    return fetched.retryable ? 500 : 200;
  }

  const verified = verifyPayment(fetched.payment, {
    paymentId,
    priceOf: input.priceOf,
    channelType: config.channelType,
    channelKey: config.channelKey,
  });
  if (!verified.ok) {
    console.error(`[payment] 웹훅 결제 확인 거절 ${paymentId}: ${verified.code}`);
    return 200;
  }

  const settled = await settlePayment(input.store, verified.record);
  if (!settled.ok) {
    console.error(`[payment] 웹훅 결제 기록 거절 ${paymentId}: ${settled.code}`);
  }
  return 200;
}
