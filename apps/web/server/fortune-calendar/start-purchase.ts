/**
 * 기간 상품 결제 시작·확인 전 점검·결제 확인의 스텁이다 (ADR-0006 6절 `start-purchase.ts`). TASK-7 이 채운다.
 * 스텁은 오류 갈래의 `store_failed` 를 돌려주고 저장하지 않는다.
 *
 * Source 배치 확인(impl 문서 N절 행 5·7·23): 기존 `unlockReport` (`app/actions.ts:134-159`) 가 `unlockCore` 를 거쳐 `adapter.prepare` 를 부르고,
 * `confirmPayment` (`actions.ts:167-187`) 는 `paymentAdapter().confirm` 을 거쳐 `confirmPortonePayment` 로 간다 (`lib/payment/confirm.ts:42-83`).
 * 새 3상품은 `findProduct` 가 못 찾아 결제 복귀가 404 를 내므로 TASK-7 이 갈래를 둔다.
 */

import type { GroupStore } from "@/server/groups/group-store";
import type { PeriodProduct, PurchaseRecord, PurchaseStore } from "@/server/purchases/purchase-store";
import type { Clock } from "@/server/time";

import type { OwnershipReader } from "./ownership";
import type { CheckoutRequest, PaymentRequester } from "./payment-requester";

export type StartPeriodPurchaseErrorCode =
  | "invalid_input"
  | "not_found"
  | "forbidden"
  | "solo_group"
  | "already_bought"
  | "not_korean"
  | "not_released"
  | "store_failed";

export type StartPeriodPurchaseResult =
  | { status: "started"; purchaseId: string; periodKey: string; checkout: CheckoutRequest }
  | { status: "error"; code: StartPeriodPurchaseErrorCode };

export interface StartPeriodPurchaseDeps {
  store: PurchaseStore;
  clock: Clock;
  owners: OwnershipReader;
  payments: PaymentRequester;
  groups: GroupStore;
}

/**
 * `periodKey = periodKeyOf(product, deps.clock.now())` 이다. group-deep 의 viewerResultId 는 소유 쿠키의 결과 가운데 그 그룹 지금 멤버다.
 * 결제 요청은 `createPendingPeriodPurchase` 가 created·reused 일 때 그 행 id 를 주문 id 로 한 번 낸다.
 */
export async function startPeriodPurchase(
  _input: { product: PeriodProduct; subjectId: string; locale: string },
  _cookieHeader: string | null,
  _deps?: StartPeriodPurchaseDeps,
): Promise<StartPeriodPurchaseResult> {
  return { status: "error", code: "store_failed" };
}

export type PeriodPaymentPrecheck =
  | { status: "approvable"; purchase: PurchaseRecord }
  | { status: "already_settled"; purchase: PurchaseRecord }
  | { status: "error"; code: "not_found" | "store_failed" };

/** `findById` 한 번이다. settled = 0 이면 approvable 이고 1 이면 already_settled 다. */
export async function precheckPeriodPayment(
  _input: { purchaseId: string },
  _deps?: { store: PurchaseStore },
): Promise<PeriodPaymentPrecheck> {
  return { status: "error", code: "store_failed" };
}

export type ConfirmPeriodPaymentResult =
  | { status: "settled" | "already_settled"; purchase: PurchaseRecord }
  | { status: "error"; code: "not_found" | "store_failed" };

/** `settlePeriodPurchase` 를 `paidAt = clock.now()` 로 부른다. 그룹·멤버가 남아 있는지 보지 않고 자동 취소하지 않는다. */
export async function confirmPeriodPayment(
  _input: { purchaseId: string; paymentKey: string },
  _deps?: { store: PurchaseStore; clock: Clock },
): Promise<ConfirmPeriodPaymentResult> {
  return { status: "error", code: "store_failed" };
}
