import type { ProductId } from "@crossfate/narrate";

import type { ConfirmResult, PaymentAdapter } from "@/lib/purchase";
import { getPurchaseStore, type PurchaseStore } from "@/server/purchases/purchase-store";

import type { settleEximbayPayment } from "./settle-eximbay";

export interface ConfirmCheckoutDeps {
  store?: PurchaseStore;
  settle?: typeof settleEximbayPayment;
  adapter?: () => PaymentAdapter;
}

/**
 * PC 결제 확인과 모바일 복귀가 함께 쓰는 갈래다.
 * 구매 기록의 결제 채널이 엑심베이면 포트원 국내 확인 길(`adapter.confirm`)을 타지 않고
 * 결제 키·금액·통화 대조(`settleEximbayPayment`)로 보낸다. 그 밖에는 어댑터를 그대로 부른다.
 */
export async function confirmCheckoutPayment(
  input: { productId: ProductId; targetId: string; paymentId: string },
  deps: ConfirmCheckoutDeps = {},
): Promise<ConfirmResult> {
  const store = deps.store ?? getPurchaseStore();
  const record = await store.findBySubject(input.productId, input.targetId);

  if (record?.payChannel === "eximbay") {
    if (input.paymentId === "") {
      return { ok: false, retryable: false };
    }
    const settle = deps.settle ?? (await import("./settle-eximbay")).settleEximbayPayment;
    const settled = await settle({ purchaseId: record.id, paymentId: input.paymentId });
    const ok = settled.status === "settled" || settled.code === "already_settled";
    return ok ? { ok: true } : { ok: false, retryable: false };
  }

  const adapter = deps.adapter ?? (await import("@/lib/purchase")).paymentAdapter;
  return adapter().confirm(input);
}
