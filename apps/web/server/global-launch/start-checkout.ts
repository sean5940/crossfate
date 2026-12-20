// 시그니처는 ADR-0012 6절 그대로.
import type { AppLocale } from "@/i18n/config";
import { buildCheckoutParams, type PortOneCheckoutParams } from "@/server/payment/checkout-params";
import { isFreeOpen } from "@/server/paid-sale/free-open";
import { getPortOneConfig, type PortOneConfig } from "@/server/payment/portone-config";
import { getPurchaseStore, type PremiumProduct, type PurchaseStore } from "@/server/purchases/purchase-store";
import { systemClock } from "@/server/time";

import { resolveSaleOffer, type SaleContext } from "./sale-offer";

export type StartCheckoutRejectCode =
  | "free_open"
  | "sale_unavailable"
  | "channel_unavailable"
  | "invalid_input"
  | "store_failed";

export type StartCheckoutResult =
  | { status: "ready"; purchaseId: string; checkout: PortOneCheckoutParams }
  | { status: "rejected"; code: StartCheckoutRejectCode };

export interface StartCheckoutDeps {
  store: PurchaseStore;
  config: PortOneConfig;
  newPaymentId: () => string;
}

const SELLABLE_PRODUCTS: readonly string[] = ["luck-deep", "match-deep"];

/**
 * 결제를 시작한다. 입력 검사, 판매 제안 판정, 채널 키 확인 뒤에야 구매 기록(결제 확인 전 행)을 만든다.
 * `deps` 를 빼면 저장소·포트원 설정·결제 번호를 판매 제안이 sell 일 때만 읽는다.
 */
export async function startCheckout(
  input: { product: PremiumProduct; subjectId: string; locale: AppLocale },
  ctx: SaleContext,
  deps?: StartCheckoutDeps,
): Promise<StartCheckoutResult> {
  // 무료 열기 동안에는 구매 기록을 만들기 전에 거절한다(ADR-0069 2.8).
  if (isFreeOpen()) return { status: "rejected", code: "free_open" };
  if (!input.subjectId.trim() || !SELLABLE_PRODUCTS.includes(input.product)) {
    return { status: "rejected", code: "invalid_input" };
  }

  const offer = resolveSaleOffer(ctx, input.product);
  if (offer.kind === "unavailable") return { status: "rejected", code: "sale_unavailable" };

  const { store, config, newPaymentId } = deps ?? {
    store: getPurchaseStore(),
    config: getPortOneConfig(),
    newPaymentId: () => crypto.randomUUID(),
  };
  if (config.channelKeys[offer.channel] === null) return { status: "rejected", code: "channel_unavailable" };

  const paymentId = newPaymentId();
  let record;
  try {
    record = await store.createPending(
      {
        product: offer.product,
        subjectId: input.subjectId,
        paymentKey: paymentId,
        payChannel: offer.channel,
        currency: offer.currency,
        amount: offer.amount,
      },
      systemClock.now(),
    );
  } catch {
    return { status: "rejected", code: "store_failed" };
  }
  return {
    status: "ready",
    purchaseId: record.id,
    checkout: buildCheckoutParams(
      { offer, paymentId, subjectId: input.subjectId, locale: input.locale },
      config,
    ),
  };
}
