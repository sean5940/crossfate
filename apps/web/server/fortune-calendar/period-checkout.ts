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
import { getMatch, getReading } from "@/lib/store";
import { isFreeOpen } from "@/server/paid-sale/free-open";
import type { PeriodProduct, PurchaseRecord } from "@/server/purchases/purchase-store";

import type { CheckoutRequest } from "./payment-requester";
import { isKoreanLocale, isPeriodProduct, PERIOD_PRODUCT_PRICE } from "./products";
import { isPhaseReleased, phaseOf } from "./release";
import { confirmPeriodPayment, precheckPeriodPayment, startPeriodPurchase } from "./start-purchase";
import type { StartPeriodPurchaseResult } from "./start-purchase";

/** week-deep 은 궁합, year-deep 은 결과가 저장소에 있어야 한다. group-deep 은 `startPeriodPurchase` 가 판정한다. */
async function defaultTargetExists(product: PeriodProduct, subjectId: string): Promise<boolean> {
  if (product === "week-deep") return Boolean(await getMatch(subjectId));
  if (product === "year-deep") return Boolean(await getReading(subjectId));
  return true;
}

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

export type StartPeriodCheckoutError = "free_open" | "badProduct" | "needConsent" | "payUnavailable";

export type StartPeriodCheckoutResult =
  | { ok: true; checkout: CheckoutRequest }
  | { ok: false; error: StartPeriodCheckoutError };

export interface StartPeriodCheckoutDeps {
  targetExists: (product: PeriodProduct, subjectId: string) => Promise<boolean>;
  start: typeof startPeriodPurchase;
}

/**
 * 서버 액션 `unlockReport` 의 기간 상품 갈래다. 기존 `unlockCore` 의 판정 순서를 따른다.
 * 상품·대상이 비면 badProduct, 확인 칸 미체크면 needConsent, 대상이 저장소에 없으면 badProduct 이고 시작을 부르지 않는다.
 */
export async function startPeriodCheckout(
  input: { productId: string; targetId: string; locale: string; consent: boolean; cookieHeader?: string | null },
  deps?: StartPeriodCheckoutDeps,
): Promise<StartPeriodCheckoutResult> {
  const { productId, targetId, locale, consent, cookieHeader = null } = input;
  // 무료 열기 동안에는 구매 기록을 만들기 전에 거절한다(ADR-0069 2.8).
  if (isFreeOpen()) return { ok: false, error: "free_open" };
  if (!isPeriodProduct(productId) || targetId === "") return { ok: false, error: "badProduct" };
  if (!consent) return { ok: false, error: "needConsent" };
  const { targetExists, start } = deps ?? { targetExists: defaultTargetExists, start: startPeriodPurchase };
  if (!(await targetExists(productId, targetId))) return { ok: false, error: "badProduct" };

  // 쿠키 헤더는 group-deep 이 보는 멤버를 정할 때 쓴다. week-deep·year-deep 은 읽지 않는다.
  const started: StartPeriodPurchaseResult = await start({ product: productId, subjectId: targetId, locale }, cookieHeader);
  if (started.status === "started") return { ok: true, checkout: started.checkout };
  return { ok: false, error: started.code === "store_failed" ? "payUnavailable" : "badProduct" };
}

export interface CanShowPeriodCheckoutDeps {
  targetExists: (product: PeriodProduct, subjectId: string) => Promise<boolean>;
  phaseOpen: (product: PeriodProduct) => boolean;
}

/** 결제 화면을 열어도 되는지 본다. 한국어이고 단계가 열렸고 대상이 있을 때만 참이다. */
export async function canShowPeriodCheckout(
  input: { product: PeriodProduct; locale: string; subjectId: string },
  deps?: CanShowPeriodCheckoutDeps,
): Promise<boolean> {
  const { product, locale, subjectId } = input;
  const { targetExists, phaseOpen } = deps ?? {
    targetExists: defaultTargetExists,
    phaseOpen: (target: PeriodProduct) => isPhaseReleased(phaseOf(target)),
  };
  if (!isKoreanLocale(locale)) return false;
  if (!phaseOpen(product)) return false;
  return targetExists(product, subjectId);
}
