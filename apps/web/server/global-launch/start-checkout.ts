// 스텁(TASK-0a). 몸체는 구현 task 가 채운다. 시그니처는 ADR-0012 6절 그대로.
import type { AppLocale } from "@/i18n/config";
import type { PortOneCheckoutParams } from "@/server/payment/checkout-params";
import type { PortOneConfig } from "@/server/payment/portone-config";
import type { PremiumProduct, PurchaseStore } from "@/server/purchases/purchase-store";

import type { SaleContext } from "./sale-offer";

export type StartCheckoutRejectCode = "sale_unavailable" | "channel_unavailable" | "invalid_input" | "store_failed";

export type StartCheckoutResult =
  | { status: "ready"; purchaseId: string; checkout: PortOneCheckoutParams }
  | { status: "rejected"; code: StartCheckoutRejectCode };

export interface StartCheckoutDeps {
  store: PurchaseStore;
  config: PortOneConfig;
  newPaymentId: () => string;
}

export async function startCheckout(
  input: { product: PremiumProduct; subjectId: string; locale: AppLocale },
  ctx: SaleContext,
  deps?: StartCheckoutDeps,
): Promise<StartCheckoutResult> {
  void input;
  void ctx;
  void deps;
  return { status: "rejected", code: "store_failed" };
}
