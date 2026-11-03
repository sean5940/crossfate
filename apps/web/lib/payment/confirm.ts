/**
 * 결제창을 거친 결제를 서버가 확인해 구매로 기록한다.
 *
 * 브라우저가 알려 준 결제 아이디로 포트원을 부르기 전에 요청을 먼저 걸러낸다. 이 길은
 * 로그인 없이 누구나 부를 수 있다. 걸러내지 않으면 임의 문자열이나 없는 대상으로
 * 포트원 조회(우리 API 호출 한도)를 소모시킬 수 있다. 저장소는 필요한 함수만 받아
 * Next 런타임 없이 테스트한다.
 */

import { DEFAULT_LOCALE, findProduct, type ProductId } from "@crossfate/narrate";

import { OVERSEAS_PRICE_KRW } from "@/server/global-launch/sale-offer";

import type { Store } from "../db/types";
import type { PaymentConfig } from "./config";
import { readConsentedAt } from "./consent";
import { fetchPayment } from "./portoneClient";
import { settlePayment } from "./settle";
import { verifyPayment } from "./verify";

export type ConfirmResult = { ok: true } | { ok: false; retryable: boolean };

export type ConfirmStore = Pick<
  Store,
  "getReading" | "getMatch" | "findPurchase" | "recordPurchase"
>;

/** 포트원 결제 아이디로 쓸 수 있는 모양. 결제창이 만드는 UUID 가 통과한다. */
const PAYMENT_ID_PATTERN = /^[A-Za-z0-9_-]{1,64}$/;

/** 결제 대상(결과 또는 궁합)이 저장소에 있는가. */
export async function targetExists(
  store: Pick<Store, "getReading" | "getMatch">,
  productId: ProductId,
  targetId: string,
): Promise<boolean> {
  const found =
    productId === "match-deep"
      ? await store.getMatch(targetId)
      : await store.getReading(targetId);
  return found !== null;
}

export async function confirmPortonePayment(input: {
  config: Extract<PaymentConfig, { mode: "portone" }>;
  store: ConfirmStore;
  request: { productId: ProductId; targetId: string; paymentId?: string };
  fetchImpl?: typeof fetch;
}): Promise<ConfirmResult> {
  const { config, store, fetchImpl } = input;
  const { productId, targetId, paymentId } = input.request;
  const refused: ConfirmResult = { ok: false, retryable: false };

  if (!paymentId || !PAYMENT_ID_PATTERN.test(paymentId)) return refused;
  if (!(await targetExists(store, productId, targetId))) return refused;

  // 이미 이 결제로 열렸으면 포트원에 다시 묻지 않는다. 다른 결제가 붙어 있어도 바뀔 것이 없다.
  const existing = await store.findPurchase(productId, targetId);
  if (existing?.paymentId === paymentId) return { ok: true };
  if (existing?.paymentId) return refused;

  const fetched = await fetchPayment(paymentId, config.apiSecret, fetchImpl);
  if (!fetched.ok) return { ok: false, retryable: fetched.retryable };

  const verified = verifyPayment(fetched.payment, {
    paymentId,
    priceOf: (id) => findProduct(id, DEFAULT_LOCALE)?.price,
    // 해외 접속 판매도 같은 KG이니시스 채널로 들어온다.
    extraPrices: [OVERSEAS_PRICE_KRW],
    channelType: config.channelType,
    channelKey: config.channelKey,
    expected: { productId, targetId },
  });
  if (!verified.ok) {
    console.error(`[payment] 결제 확인 거절 ${paymentId}: ${verified.code}`);
    return refused;
  }

  // 동의 증거는 부가 기록이라 결제 확인을 통과한 뒤에만 읽고, 못 읽어도 기록을 막지 않는다.
  const consentedAt = await readConsentedAt(config.apiSecret, fetched.payment);
  const settled = await settlePayment(store, verified.record, consentedAt);
  if (!settled.ok) {
    console.error(`[payment] 결제 기록 거절 ${paymentId}: ${settled.code}`);
    return refused;
  }
  return { ok: true };
}
