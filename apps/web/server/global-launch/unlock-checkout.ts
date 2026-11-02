/**
 * `unlockReport` 가 `unlockCore` 로 결제창 값을 받은 뒤 부르는 판매 제안 판정이다.
 *
 * 서버 액션 파일은 Next 런타임 없이 못 돌려서 여기로 뽑았다. 국내 갈래는 `startCheckout` 을 거치지 않는다.
 * `unlockCore` 가 만든 결제창 값(동의 시각을 서명한 `customData` 포함)을 그대로 쓰고 구매 기록도 만들지 않는다.
 * 결제 확인 전 행을 미리 만들면 `findUnlockedPurchase` 가 그 행을 열린 구매로 읽을 수 있기 때문이다.
 * EU·영국 판매 불가와 엑심베이 갈래만 `startCheckout` 을 거친다.
 *
 * 2026-11-01 부터 해외 접속도 국내 채널(KG이니시스)로 판다. 금액만 판매 제안 값(`OVERSEAS_PRICE_KRW`)으로 바꾸고
 * 영어 화면이면 결제창을 영어(`EN_US`)로 연다. 판매 제안은 지금 엑심베이 갈래를 내지 않는다.
 */
import type { ProductId } from "@crossfate/narrate";

import type { AppLocale } from "@/i18n/config";
import type { PaymentCheckout } from "@/lib/purchase";
import type { Currency } from "@/server/payment/channel";
import type { PortOneCheckoutParams } from "@/server/payment/checkout-params";

import { resolveSaleOffer, type SaleContext } from "./sale-offer";
import { startCheckout, type StartCheckoutDeps, type StartCheckoutRejectCode } from "./start-checkout";

/**
 * `offer_changed` 는 화면이 보여 준 가격(통화나 금액)과 서버가 지금 정한 가격이 다르다는 뜻이다.
 * 국내와 해외가 같은 원화라도 금액이 달라(1,000원·2,900원) 금액까지 맞춰 본다. 브라우저는 화면을 다시 불러 새 가격을 보인다.
 */
export type UnlockCheckoutRejectCode = StartCheckoutRejectCode | "offer_changed";

export type UnlockCheckoutDecision =
  | { kind: "ready"; checkout: PaymentCheckout | PortOneCheckoutParams }
  | { kind: "rejected"; code: UnlockCheckoutRejectCode };

export async function decideUnlockCheckout(
  input: {
    checkout: PaymentCheckout;
    product: ProductId;
    subjectId: string;
    locale: AppLocale;
    /** 손님이 본 가격의 통화. 판매 제안 화면만 넘긴다. 없으면 맞춰 보지 않는다. */
    shownCurrency?: Currency;
    /** 손님이 본 가격의 금액(통화 최소 단위). 판매 제안 화면만 넘긴다. 없으면 금액은 맞춰 보지 않는다. */
    shownAmount?: number;
  },
  ctx: SaleContext,
  startDeps?: StartCheckoutDeps,
): Promise<UnlockCheckoutDecision> {
  const offer = resolveSaleOffer(ctx, input.product);
  // 손님이 본 가격과 다른 통화·금액으로 결제창을 열지 않는다. 구매 기록을 만들기 전에 거절한다.
  if (
    offer.kind === "sell" &&
    ((input.shownCurrency !== undefined && offer.currency !== input.shownCurrency) ||
      (input.shownAmount !== undefined && offer.amount !== input.shownAmount))
  ) {
    return { kind: "rejected", code: "offer_changed" };
  }
  if (offer.kind === "sell" && offer.channel === "domestic") {
    return {
      kind: "ready",
      checkout: {
        ...input.checkout,
        // 국내 판매는 상품 가격표 값 그대로이고 해외 판매는 해외 원화 가격이다.
        totalAmount: offer.amount,
        currency: "KRW",
        payMethod: "CARD",
        ...(input.locale === "en" ? { locale: "EN_US" as const } : {}),
        redirectUrl: `/api/payment/return/${input.locale}/${input.product}/${encodeURIComponent(input.subjectId)}`,
      },
    };
  }

  const started = await startCheckout(
    { product: input.product, subjectId: input.subjectId, locale: input.locale },
    ctx,
    startDeps,
  );
  return started.status === "ready"
    ? { kind: "ready", checkout: started.checkout }
    : { kind: "rejected", code: started.code };
}
