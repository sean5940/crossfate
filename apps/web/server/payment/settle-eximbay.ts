import { USD_PRICE_MINOR } from "@/server/global-launch/sale-offer";
import { fromPortOneAmount } from "@/server/payment/channel";
import { getPurchaseStore, type PurchaseStore } from "@/server/purchases/purchase-store";
import { systemClock, type Clock } from "@/server/time";

import { getPaymentLookup, type PaidPayment, type PaymentLookup } from "./payment-lookup";

export type EximbayPaidCheck = "match" | "amount_mismatch" | "currency_mismatch";

/** 비교 값은 구매 기록이 아니라 상수다. 통화가 USD 가 아니면 금액이 맞아도 통화 불일치다. */
export function checkEximbayPaid(paid: Pick<PaidPayment, "total" | "currency">): EximbayPaidCheck {
  if (paid.currency !== "USD") {
    return "currency_mismatch";
  }
  return fromPortOneAmount("USD", paid.total) === USD_PRICE_MINOR ? "match" : "amount_mismatch";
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

type RejectedCode = Extract<SettleEximbayResult, { status: "rejected" }>["code"];

/** 저장소가 돌려준 거절 이유를 같은 이름의 code 로 옮기고 `wrong_channel` 만 `not_eximbay` 로 옮긴다. */
function codeOfMiss(reason: "not_found" | "payment_mismatch" | "already_settled" | "wrong_channel"): RejectedCode {
  return reason === "wrong_channel" ? "not_eximbay" : reason;
}

export async function settleEximbayPayment(
  input: { purchaseId: string; paymentId: string },
  deps?: SettleEximbayDeps,
): Promise<SettleEximbayResult> {
  const store = deps?.store ?? getPurchaseStore();
  const lookup = deps?.lookup ?? getPaymentLookup();
  const clock = deps?.clock ?? systemClock;

  const record = await store.findById(input.purchaseId);
  if (record === null) {
    return { status: "rejected", code: "not_found" };
  }
  if (record.payChannel !== "eximbay") {
    return { status: "rejected", code: "not_eximbay" };
  }
  // 아래 두 판정은 포트원을 부르기 전에 끝낸다.
  // 결제 키가 빈 구매는 빈 결제 번호와도 맞지 않게 막는다.
  if (record.paymentKey === "" || input.paymentId !== record.paymentKey) {
    return { status: "rejected", code: "payment_mismatch" };
  }
  if (record.paymentConfirmedAt !== null) {
    return { status: "rejected", code: "already_settled" };
  }

  const paid = await lookup.get(input.paymentId);
  if (paid === null || paid.status !== "PAID") {
    return { status: "rejected", code: "not_paid" };
  }

  const check = checkEximbayPaid(paid);
  if (check === "match") {
    const settled = await store.markSettled(record.id, input.paymentId, clock.now(), "eximbay");
    if (settled.result === "settled") {
      return { status: "settled", paidAt: settled.paidAt };
    }
    return { status: "rejected", code: codeOfMiss(settled.reason) };
  }

  const recorded = await store.markSettleFailed(record.id, input.paymentId, check, clock.now());
  if (recorded.result === "not_recorded") {
    return { status: "rejected", code: codeOfMiss(recorded.reason) };
  }
  return { status: "rejected", code: check };
}
