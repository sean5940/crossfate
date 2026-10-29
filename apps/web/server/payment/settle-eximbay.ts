// 스텁(TASK-0a). 몸체는 구현 task 가 채운다. 시그니처는 ADR-0013 6절 그대로.
import type { PurchaseStore } from "@/server/purchases/purchase-store";
import type { Clock } from "@/server/time";

import type { PaidPayment, PaymentLookup } from "./payment-lookup";

export type EximbayPaidCheck = "match" | "amount_mismatch" | "currency_mismatch";

export function checkEximbayPaid(paid: Pick<PaidPayment, "total" | "currency">): EximbayPaidCheck {
  void paid;
  return "amount_mismatch";
}

export type SettleEximbayResult =
  | { status: "settled"; paidAt: Date }
  | {
      status: "rejected";
      code:
        | "not_found"
        | "not_eximbay"
        | "payment_mismatch"
        | "not_paid"
        | "amount_mismatch"
        | "currency_mismatch"
        | "already_settled";
    };

export interface SettleEximbayDeps {
  store: PurchaseStore;
  lookup: PaymentLookup;
  clock: Clock;
}

export async function settleEximbayPayment(
  input: { purchaseId: string; paymentId: string },
  deps?: SettleEximbayDeps,
): Promise<SettleEximbayResult> {
  void input;
  void deps;
  return { status: "rejected", code: "not_found" };
}
