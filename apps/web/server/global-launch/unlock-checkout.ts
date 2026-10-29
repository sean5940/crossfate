/**
 * `unlockReport` 가 `unlockCore` 로 결제창 값을 받은 뒤 부르는 판매 제안 판정이다.
 *
 * 서버 액션 파일은 Next 런타임 없이 못 돌려서 여기로 뽑았다. 국내 갈래는 `startCheckout` 을 거치지 않는다.
 * `unlockCore` 가 만든 결제창 값(동의 시각을 서명한 `customData` 포함)을 그대로 쓰고 구매 기록도 만들지 않는다.
 * 결제 확인 전 행을 미리 만들면 `findUnlockedPurchase` 가 그 행을 열린 구매로 읽을 수 있기 때문이다.
 * EU·영국 판매 불가와 엑심베이 갈래만 `startCheckout` 을 거친다.
 */
import type { ProductId } from "@crossfate/narrate";

import type { AppLocale } from "@/i18n/config";
import type { PaymentCheckout } from "@/lib/purchase";
import type { PortOneCheckoutParams } from "@/server/payment/checkout-params";

import { resolveSaleOffer, type SaleContext } from "./sale-offer";
import { startCheckout, type StartCheckoutDeps, type StartCheckoutRejectCode } from "./start-checkout";

export type UnlockCheckoutDecision =
  | { kind: "ready"; checkout: PaymentCheckout | PortOneCheckoutParams }
  | { kind: "rejected"; code: StartCheckoutRejectCode };

export async function decideUnlockCheckout(
  input: { checkout: PaymentCheckout; product: ProductId; subjectId: string; locale: AppLocale },
  ctx: SaleContext,
  startDeps?: StartCheckoutDeps,
): Promise<UnlockCheckoutDecision> {
  const offer = resolveSaleOffer(ctx, input.product);
  if (offer.kind === "sell" && offer.channel === "domestic") {
    return {
      kind: "ready",
      checkout: {
        ...input.checkout,
        currency: "KRW",
        payMethod: "CARD",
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
