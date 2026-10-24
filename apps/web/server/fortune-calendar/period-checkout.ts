/**
 * 기간 상품(week-deep·year-deep·group-deep) 결제 확인 코어다 (TASK-7).
 * 서버 액션 `confirmPayment` 와 결제 복귀 route 가 얇게 부른다.
 *
 * 기존 `confirmPortonePayment` 는 `custom_data` 로 상품을 묶는데 `PRODUCT_IDS` 에 없는 기간 상품을 거절한다.
 * 기간 상품은 "구매 행 id 가 곧 포트원 paymentId" 라는 사실로 묶는다.
 */

import type { PaymentConfig } from "@/lib/payment/config";
import { readPaymentConfig } from "@/lib/payment/env";
import { fetchPayment } from "@/lib/payment/portoneClient";
import type { PurchaseRecord } from "@/server/purchases/purchase-store";

import { confirmPeriodPayment, precheckPeriodPayment } from "./start-purchase";
import { isPeriodProduct, PERIOD_PRODUCT_PRICE } from "./products";

/** 포트원 결제 아이디로 쓸 수 있는 모양이다 (`lib/payment/confirm.ts` 와 같다). */
const PAYMENT_ID_PATTERN = /^[A-Za-z0-9_-]{1,64}$/;

export interface ApprovePeriodPaymentDeps {
  config: PaymentConfig;
  fetchPayment: typeof fetchPayment;
}

/**
 * 포트원 조회로 결제를 승인해도 되는지 본다. 포트원 모드일 때만 조회를 한 번 한다.
 * 개발·막힘 모드에서는 결제한 척하지 않고 승인하지 않는다.
 */
export async function approvePeriodPayment(
  input: { purchase: PurchaseRecord; paymentId: string },
  deps?: ApprovePeriodPaymentDeps,
): Promise<boolean> {
  const { purchase, paymentId } = input;
  if (paymentId !== purchase.id) return false;
  const config = deps?.config ?? readPaymentConfig();
  if (config.mode !== "portone") return false;

  const fetched = await (deps?.fetchPayment ?? fetchPayment)(paymentId, config.apiSecret);
  if (!fetched.ok) return false;

  const { payment } = fetched;
  const price = PERIOD_PRODUCT_PRICE;
  const approved =
    payment.id === paymentId &&
    payment.status === "PAID" &&
    payment.channel?.type === config.channelType &&
    payment.channel?.key === config.channelKey &&
    payment.currency === "KRW" &&
    purchase.amount === price &&
    payment.amount?.total === price &&
    payment.amount?.paid === price &&
    payment.amount?.cancelled === 0;
  if (!approved) console.error(`[fortune-calendar] 결제 승인 거절 ${paymentId}`);
  return approved;
}

export type ConfirmPeriodCheckoutResult =
  | { status: "confirmed"; purchase: PurchaseRecord }
  | {
      status: "failed";
      reason: "bad_input" | "already_settled" | "not_approved" | "store_failed";
      purchase?: PurchaseRecord;
    };

export interface ConfirmPeriodCheckoutDeps {
  precheck: typeof precheckPeriodPayment;
  approve: typeof approvePeriodPayment;
  confirm: typeof confirmPeriodPayment;
}

/**
 * 이미 확정된 구매는 승인 호출 없이 `already_settled` 로 끝낸다.
 * 확정 도중 다른 요청이 먼저 확정했어도(경합) `already_settled` 이고 자동 취소는 하지 않는다.
 */
export async function confirmPeriodCheckout(
  input: { paymentId: string; productId: string; targetId: string },
  deps?: ConfirmPeriodCheckoutDeps,
): Promise<ConfirmPeriodCheckoutResult> {
  const { paymentId, productId, targetId } = input;
  if (!isPeriodProduct(productId) || targetId === "" || !PAYMENT_ID_PATTERN.test(paymentId)) {
    return { status: "failed", reason: "bad_input" };
  }
  const { precheck, approve, confirm } = deps ?? {
    precheck: precheckPeriodPayment,
    approve: approvePeriodPayment,
    confirm: confirmPeriodPayment,
  };

  const checked = await precheck({ purchaseId: paymentId });
  if (checked.status === "error") {
    return { status: "failed", reason: checked.code === "not_found" ? "bad_input" : "store_failed" };
  }
  const { purchase } = checked;
  if (purchase.product !== productId || purchase.subjectId !== targetId) {
    return { status: "failed", reason: "bad_input" };
  }
  if (checked.status === "already_settled") return { status: "failed", reason: "already_settled", purchase };

  if (!(await approve({ purchase, paymentId }))) return { status: "failed", reason: "not_approved", purchase };

  const settled = await confirm({ purchaseId: purchase.id, paymentKey: paymentId });
  if (settled.status === "error") {
    return { status: "failed", reason: settled.code === "not_found" ? "bad_input" : "store_failed" };
  }
  if (settled.status === "already_settled") {
    return { status: "failed", reason: "already_settled", purchase: settled.purchase };
  }
  return { status: "confirmed", purchase: settled.purchase };
}
