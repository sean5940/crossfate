/**
 * 웹훅 한 건을 처리하고 HTTP 응답 코드를 정한다.
 *
 * 서명 확인 → 결제 아이디 추출 → 조회 → 판정 → 동의 증거 읽기 → 기록을 잇고, 어디서 멈췄는지로
 * 코드를 고른다. 취소·부분 취소 웹훅은 판정 대신 조회한 상태가 CANCELLED·PARTIAL_CANCELLED
 * 일 때만 구매 행에 환불 시각을 남긴다. 실패 웹훅은 까닭과 횟수만 남기고 저장소를 만지지 않는다.
 * 200 이 아니면 포트원이 같은 웹훅을 다시 보내므로
 * 다시 보내 주면 나을 실패만 500 이다. 조회 5xx·401·403·408·429·네트워크 실패는 이 함수가
 * 500 을 돌려주고, 저장소 예외는 잡지 않아 Next 가 500 을 낸다. 환경과 저장소는 인자로 받아
 * Next 없이 테스트한다.
 */

import { OVERSEAS_PRICE_KRW } from "@/server/global-launch/sale-offer";
import type { PurchaseStore } from "@/server/purchases/purchase-store";
import { settleWishPayment, wishIdOf, type PortoneConfig } from "@/server/wish/settle";
import type { PaidWishStore } from "@/server/wish/wish-store";

import type { Store } from "../db/types";
import type { PaymentConfig } from "./config";
import { readConsentedAt } from "./consent";
import { fetchPayment } from "./portoneClient";
import { settlePayment, type SettleStore } from "./settle";
import { verifyPayment, type PortonePayment } from "./verify";
import {
  parseWebhookPayload,
  readLimitedBody,
  verifyWebhookSignature,
  WEBHOOK_BODY_LIMIT,
  type WebhookHeaders,
} from "./webhook";

/** 웹훅 처리가 쓰는 저장소 함수. 결제 기록(`SettleStore`)에 환불 시각 기록을 더했다. */
export type WebhookStore = SettleStore & Pick<Store, "markPurchaseRefunded">;

export interface WebhookInput {
  config: PaymentConfig;
  rawBody: string;
  headers: WebhookHeaders;
  nowSeconds: number;
  store: WebhookStore;
  priceOf: Parameters<typeof verifyPayment>[1]["priceOf"];
  fetchImpl?: typeof fetch;
  /** 있으면 결제 키로 구매를 찾아 엑심베이 구매를 대조 경로로 보낸다. 없으면 국내 길만 탄다. */
  purchaseStore?: PurchaseStore;
  /** 1,000원 소원지의 저장소. 없으면 소원지 결제도 옛 길로 가서 모르는 상품으로 거절된다. */
  wishStore?: PaidWishStore;
  /** 막힌 결제 하나를 센다. 없으면 로그만 남긴다. */
  noteRefused?: (product: string, code: string) => void;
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
  const { paymentId } = payload;

  const fetched = await fetchPayment(paymentId, config.apiSecret, input.fetchImpl);
  if (!fetched.ok) {
    console.error(`[payment] 웹훅 결제 조회 실패 ${paymentId} retryable=${fetched.retryable}`);
    return fetched.retryable ? 500 : 200;
  }

  if (payload.kind === "failed") {
    recordRefusal(fetched.payment, input, paymentId);
    return 200;
  }

  if (input.wishStore && wishIdOf(fetched.payment) !== null) {
    return settleWish(fetched.payment, { store: input.wishStore, config, paymentId, now: new Date(input.nowSeconds * 1000) });
  }

  if (payload.kind !== "paid") {
    await recordCancellation(input.store, fetched.payment, paymentId, input.nowSeconds);
    return 200;
  }

  // 엑심베이 구매는 국내 확인 길(verifyPayment·settlePayment)을 타지 않고 USD 199 상수 대조로 보낸다.
  // 웹훅은 결제 번호만 들고 오므로 결제 키로 구매를 찾는다. 빈 결제 키는 찾지 않는다.
  const { purchaseStore } = input;
  const eximbayRecord =
    purchaseStore && paymentId !== "" ? await purchaseStore.findByPaymentKey(paymentId) : null;
  if (purchaseStore && eximbayRecord?.payChannel === "eximbay") {
    // settle-eximbay 는 기본 의존으로 저장소 구현을 끌어오므로 이 갈래에서만 동적으로 불러온다.
    const { settleEximbayPayment } = await import("@/server/payment/settle-eximbay");
    const { toPaidPayment } = await import("@/server/payment/payment-lookup");
    const paid = toPaidPayment(fetched.payment, paymentId);
    const settled = await settleEximbayPayment(
      { purchaseId: eximbayRecord.id, paymentId },
      {
        store: purchaseStore,
        lookup: { get: async () => paid },
        clock: { now: () => new Date(input.nowSeconds * 1000) },
      },
    );
    if (settled.status === "rejected") {
      console.error(`[payment] 웹훅 엑심베이 결제 확인 거절 ${paymentId}: ${settled.code}`);
    }
    return 200;
  }

  const verified = verifyPayment(fetched.payment, {
    paymentId,
    priceOf: input.priceOf,
    // 해외 접속 판매도 같은 KG이니시스 채널로 들어온다.
    extraPrices: [OVERSEAS_PRICE_KRW],
    channelType: config.channelType,
    channelKey: config.channelKey,
  });
  if (!verified.ok) {
    console.error(`[payment] 웹훅 결제 확인 거절 ${paymentId}: ${verified.code}`);
    return 200;
  }

  const consentedAt = await readConsentedAt(config.apiSecret, fetched.payment);
  const settled = await settlePayment(input.store, verified.record, consentedAt);
  if (!settled.ok) {
    console.error(`[payment] 웹훅 결제 기록 거절 ${paymentId}: ${settled.code}`);
  }
  return 200;
}

/**
 * 소원지 결제다. 결제와 취소를 웹훅의 종류가 아니라 조회한 상태로 가른다. 모르는 때만 500 을 내서 다시 받는다.
 * 저장소 오류에는 글과 열쇠가 섞일 수 있어 여기서 잡고 오류 이름만 남긴다.
 */
async function settleWish(
  payment: PortonePayment,
  { store, config, paymentId, now }: { store: PaidWishStore; config: PortoneConfig; paymentId: string; now: Date },
): Promise<number> {
  if (payment.id !== paymentId) {
    console.error(`[wish] 웹훅 결제 확인 거절 ${paymentId}: payment_id`);
    return 200;
  }
  try {
    const settled = await settleWishPayment(payment, { store, config, now });
    if (settled.kind === "unknown") return 500;
    if (settled.kind === "refused" && settled.code !== "cancelled") {
      console.error(`[wish] 웹훅 결제 확인 거절 ${paymentId}: ${settled.code}`);
    }
    if (settled.kind === "paid_not_hung") console.error(`[wish] 돈은 받았는데 걸지 못함 ${paymentId}`);
    return 200;
  } catch (error) {
    console.error(`[wish] 웹훅 처리 실패 ${paymentId}: ${error instanceof Error ? error.name : "unknown"}`);
    return 500;
  }
}

/** 결제에 실린 상품 이름이다. 기간 상품은 싣지 않아서 `other` 다. */
function productIn(customData: PortonePayment["customData"]): string {
  try {
    const { p } = JSON.parse(customData ?? "") as { p?: unknown };
    return typeof p === "string" && /^[a-z-]{1,24}$/.test(p) ? p : "other";
  } catch {
    return "other";
  }
}

/**
 * 결제가 막힌 까닭을 남긴다. 모든 상품을 여기서 센다. 리포트를 PC 에서 사다 막히면 서버가 알 길이 이 웹훅뿐이다.
 * 소원지는 화면이 확인을 물을 때 `server/wish/settle.ts` 도 카드 회사를 더한 줄을 따로 남긴다.
 * 같은 번호로 다시 내서 이미 결제됐으면 조회한 상태가 FAILED 가 아니라 남기지 않는다.
 */
function recordRefusal(
  { id, status, customData, failure }: PortonePayment,
  { noteRefused }: Pick<WebhookInput, "noteRefused">,
  paymentId: string,
): void {
  if (id !== paymentId || status !== "FAILED") return;
  const { pgCode = "", pgMessage, reason } = failure ?? {};
  const product = productIn(customData);
  const code = /^[A-Za-z0-9_-]{1,24}$/.test(pgCode) ? pgCode : "none";
  console.warn(`[payment] 결제 안 됨 ${paymentId}: ${product} ${code} ${pgMessage ?? reason ?? "까닭 없음"}`);
  noteRefused?.(product, code);
}

/**
 * 취소 웹훅을 조회 결과로 확인하고 구매 행에 환불 시각을 남긴다. 웹훅 본문의 상태는
 * 믿지 않는다. 시각은 포트원이 취소한 때가 아니라 웹훅을 처리한 때다. 이미 시각이 있는
 * 행은 저장소가 덮어쓰지 않아 같은 웹훅이 다시 와도 처음 시각이 남는다. 저장소 예외는
 * 잡지 않으므로 Next 가 500 을 내고 포트원이 다시 보낸다.
 */
async function recordCancellation(
  store: WebhookStore,
  payment: PortonePayment,
  paymentId: string,
  nowSeconds: number,
): Promise<void> {
  if (payment.id !== paymentId) {
    console.error(`[payment] 웹훅 취소 확인 거절 ${paymentId}: payment_id`);
    return;
  }
  if (payment.status !== "CANCELLED" && payment.status !== "PARTIAL_CANCELLED") {
    console.error(`[payment] 웹훅 취소 확인 거절 ${paymentId}: not_cancelled (${payment.status})`);
    return;
  }

  const at = new Date(nowSeconds * 1000).toISOString();
  const marked = await store.markPurchaseRefunded(paymentId, at);
  // 구매 행이 없어 이 분기로 오는 경우는 둘이다.
  // 하나는 이중 결제를 --orphan 으로 취소한 때다. 그 결제 아이디의 행은 처음부터 없고 다시 보내도
  // 생기지 않으니 재시도하지 않고 200 이다.
  // 다른 하나는 결제 확인 직후 취소가 끼어들어 취소 웹훅이 구매 행보다 먼저 온 때다. 이때도 200 이라
  // 환불 시각이 빠진다. 창이 수 밀리초로 좁아 이번 범위에서는 막지 않는다.
  if (!marked) {
    console.warn(`[payment] 웹훅 취소 대상 구매 없음 ${paymentId}`);
    return;
  }
  if (payment.status === "PARTIAL_CANCELLED") {
    console.warn(`[payment] 부분 취소를 환불로 기록 ${paymentId}`);
  }
}
