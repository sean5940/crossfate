/**
 * 기간 상품 결제 시작·확인 전 점검·결제 확인이다 (ADR-0006 6절 `start-purchase.ts`).
 * 서버 액션 연결과 결제 복귀 경로는 TASK-7 이 맡는다.
 *
 * Source 배치 확인(impl 문서 N절 행 5·7·23): 기존 `unlockReport` (`app/actions.ts:134-159`) 가 `unlockCore` 를 거쳐 `adapter.prepare` 를 부르고,
 * `confirmPayment` (`actions.ts:167-187`) 는 `paymentAdapter().confirm` 을 거쳐 `confirmPortonePayment` 로 간다 (`lib/payment/confirm.ts:42-83`).
 * 새 3상품은 `findProduct` 가 못 찾아 결제 복귀가 404 를 내므로 TASK-7 이 갈래를 둔다.
 */

import type { GroupStore } from "@/server/groups/group-store";
import { getGroupStore } from "@/server/groups/group-store";
import { resolveViewer } from "@/server/groups/viewer";
import { isPeriodProductValue } from "@/server/purchases/purchase-rules";
import { getPurchaseStore } from "@/server/purchases/purchase-store";
import type { PeriodProduct, PurchaseRecord, PurchaseStore } from "@/server/purchases/purchase-store";
import { systemClock } from "@/server/time";
import type { Clock } from "@/server/time";

import { getOwnershipReader } from "./ownership";
import type { OwnershipReader } from "./ownership";
import { getPaymentRequester } from "./payment-requester";
import type { CheckoutRequest, PaymentRequester } from "./payment-requester";
import { isPhaseReleased, phaseOf } from "./release";
import { isKoreanLocale, isPeriodProduct, periodKeyOf, periodReturnPath, PERIOD_PRODUCT_PRICE } from "./products";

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

/** 결제창 주문명이다. 결제 화면 문구는 TASK-7 이 정하면서 바꾼다. */
const ORDER_NAME: Record<PeriodProduct, string> = {
  "week-deep": "운세 달력 이번 주 상세",
  "year-deep": "운세 달력 올해 상세",
  "group-deep": "운세 달력 그룹 상세",
};

function defaultDeps(): StartPeriodPurchaseDeps {
  return {
    store: getPurchaseStore(),
    clock: systemClock,
    owners: getOwnershipReader(),
    payments: getPaymentRequester(),
    groups: getGroupStore(),
  };
}

/** 그룹 상세 결제 시작 점검이다 (ADR-0006 2절). 그룹 없음, 멤버 아님, 혼자인 그룹 순으로 거절한다. */
async function checkGroupDeepStart(
  groupId: string,
  cookieHeader: string | null,
  deps: StartPeriodPurchaseDeps,
): Promise<{ status: "ok"; viewerResultId: string } | { status: "error"; code: StartPeriodPurchaseErrorCode }> {
  try {
    if ((await deps.groups.findGroup(groupId)) === null) return { status: "error", code: "not_found" };
    const viewer = await resolveViewer(groupId, cookieHeader, { groups: deps.groups, owners: deps.owners });
    if (viewer === null) return { status: "error", code: "forbidden" };
    if ((await deps.groups.listMembers(groupId)).length <= 1) return { status: "error", code: "solo_group" };
    return { status: "ok", viewerResultId: viewer.resultId };
  } catch (error) {
    console.error("[fortune-calendar] store_failed", "group-deep", error instanceof Error ? error.message : String(error));
    return { status: "error", code: "store_failed" };
  }
}

/**
 * `periodKey = periodKeyOf(product, deps.clock.now())` 이다. 클라이언트가 보낸 기간 값은 받지 않는다.
 * 단계 닫힘과 비한국어 검사가 저장소·결제 요청보다 앞이라 그 경우 결제 요청도 새 행도 없다.
 * 결제 요청은 `createPendingPeriodPurchase` 가 created·reused 일 때 그 행 id 를 주문 id 로 한 번 낸다.
 * 대상(궁합·결과) 존재 확인은 서버 액션(TASK-7)이 이 함수 앞에서 한다.
 */
export async function startPeriodPurchase(
  input: { product: PeriodProduct; subjectId: string; locale: string },
  cookieHeader: string | null,
  deps?: StartPeriodPurchaseDeps,
): Promise<StartPeriodPurchaseResult> {
  const { product, subjectId, locale } = input;
  if (!isPeriodProduct(product) || subjectId === "") return { status: "error", code: "invalid_input" };
  if (!isKoreanLocale(locale)) return { status: "error", code: "not_korean" };
  if (!isPhaseReleased(phaseOf(product))) return { status: "error", code: "not_released" };

  const resolved = deps ?? defaultDeps();
  const { store, clock, payments } = resolved;
  let viewerResultId: string | null = null;
  if (product === "group-deep") {
    const gate = await checkGroupDeepStart(subjectId, cookieHeader, resolved);
    if (gate.status === "error") return gate;
    viewerResultId = gate.viewerResultId;
  }
  const now = clock.now();
  const periodKey = periodKeyOf(product, now);
  let pending: Awaited<ReturnType<PurchaseStore["createPendingPeriodPurchase"]>>;
  try {
    pending = await store.createPendingPeriodPurchase({
      product,
      subjectId,
      periodKey,
      viewerResultId,
      amount: PERIOD_PRODUCT_PRICE,
      startedAt: now,
    });
  } catch (error) {
    console.error("[fortune-calendar] store_failed", product, error instanceof Error ? error.message : String(error));
    return { status: "error", code: "store_failed" };
  }
  if (pending.status === "already_bought") return { status: "error", code: "already_bought" };
  const purchaseId = pending.purchase.id;
  try {
    const checkout = await payments.requestSinglePayment({
      orderId: purchaseId,
      amount: PERIOD_PRODUCT_PRICE,
      orderName: ORDER_NAME[product],
      returnPath:
        viewerResultId === null
          ? periodReturnPath({ product, subjectId, locale, periodKey, now })
          : periodReturnPath({ product, subjectId, locale, periodKey, now, viewerResultId, groupStillMember: true }),
    });
    return { status: "started", purchaseId, periodKey, checkout };
  } catch (error) {
    console.error(
      "[fortune-calendar] payment_request_failed",
      product,
      purchaseId,
      error instanceof Error ? error.message : String(error),
    );
    return { status: "error", code: "store_failed" };
  }
}

export type PeriodPaymentPrecheck =
  | { status: "approvable"; purchase: PurchaseRecord }
  | { status: "already_settled"; purchase: PurchaseRecord }
  | { status: "error"; code: "not_found" | "store_failed" };

/** `findById` 한 번이다. settled = 0 이면 approvable 이고 1 이면 already_settled 다. */
export async function precheckPeriodPayment(
  input: { purchaseId: string },
  deps?: { store: PurchaseStore },
): Promise<PeriodPaymentPrecheck> {
  try {
    const purchase = await (deps?.store ?? getPurchaseStore()).findById(input.purchaseId);
    if (!purchase || !isPeriodProductValue(purchase.product)) return { status: "error", code: "not_found" };
    return { status: purchase.paymentConfirmedAt === null ? "approvable" : "already_settled", purchase };
  } catch {
    return { status: "error", code: "store_failed" };
  }
}

export type ConfirmPeriodPaymentResult =
  | { status: "settled" | "already_settled"; purchase: PurchaseRecord }
  | { status: "error"; code: "not_found" | "store_failed" };

/** `settlePeriodPurchase` 를 `paidAt = clock.now()` 로 부른다. 그룹·멤버가 남아 있는지 보지 않고 자동 취소하지 않는다. */
export async function confirmPeriodPayment(
  input: { purchaseId: string; paymentKey: string },
  deps?: { store: PurchaseStore; clock: Clock },
): Promise<ConfirmPeriodPaymentResult> {
  const store = deps?.store ?? getPurchaseStore();
  const clock = deps?.clock ?? systemClock;
  try {
    const { settled } = await store.settlePeriodPurchase({ ...input, paidAt: clock.now() });
    const purchase = await store.findById(input.purchaseId);
    if (!purchase) return { status: "error", code: "not_found" };
    return { status: settled ? "settled" : "already_settled", purchase };
  } catch {
    return { status: "error", code: "store_failed" };
  }
}
