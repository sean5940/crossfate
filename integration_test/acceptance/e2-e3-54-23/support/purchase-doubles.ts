/**
 * luck-deep 구매 기록과 결제 흐름 대역이다.
 *
 * - `seedPurchases` 는 결과 하나에 대한 구매 기록 네 가지 중 하나를 메모리 저장소에 넣고 `getPurchaseStore` 대체(`store-holder.ts`)에 건다.
 *   TASK-0a 대응표 27행의 「`PurchaseStore` 에 기록 저장」 이다.
 * - `luckDeepFlowDouble` 은 epic-20261102 `checkout-flow.ts` 의 결제창·시작 요청·기록기·저장소를 묶는다.
 *   `PAID_RESULT` 의 결제 아이디는 이 에픽 계획과 달라 쓰지 않고 응답을 새로 넘긴다.
 *   `element()` 는 서버 모듈을 끌어오므로 부르는 TC 파일이 머리에 `server-only` 대체 줄을 둔다.
 *
 * apps/web 의 타입은 `import type` 으로만 가져온다.
 */

import { expect } from "vitest";

import { createMemoryPurchaseStore, type MemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";

import { createEventLog, mountFlow, newStartCalls, newStore, recordingOpener, type EventLog, type RecordingOpener } from "../../epic-20261102/support/checkout-flow";
import { openedPurchase, makePurchaseRecord, preOpenPurchase, refundedPurchase } from "../../open-to-unlock/support/purchase-rows";
import { useStore } from "../../open-to-unlock/support/store-holder";
import { C, plus } from "../../open-to-unlock/support/times";

export type PurchaseKind = "luck-deep-before-open" | "luck-deep-opened" | "match-deep-only" | "none";

/** 구매 기록을 넣은 메모리 저장소를 만들어 `getPurchaseStore` 대체에 걸고 돌려준다. */
export function seedPurchases(kind: PurchaseKind, resultId: string): MemoryPurchaseStore {
  const seed = {
    "luck-deep-before-open": [preOpenPurchase({ subjectId: resultId })],
    "luck-deep-opened": [openedPurchase(plus(C, { hours: 1 }), { subjectId: resultId })],
    "match-deep-only": [makePurchaseRecord({ product: "match-deep", subjectId: resultId })],
    none: [],
  }[kind];
  const store = createMemoryPurchaseStore(seed);
  useStore(store);
  return store;
}

/** 판매 화면 TC 가 고르는 구매 상태 여섯이다. 앞 넷은 `seedPurchases` 와 같고 뒤 둘은 결제 확인 대기와 환불됨이다. */
export type SaleStateKind = PurchaseKind | "luck-deep-unconfirmed" | "luck-deep-refunded";

/**
 * 구매 상태를 메모리 저장소에 넣어 `getPurchaseStore` 대체에 걸고 돌려준다.
 * 환불됨은 결제 확인과 환불 시각이 있는 기록이다.
 * 결제 확인 대기는 엑심베이 결제 전 기록에 금액이 어긋난 PAID 결제(99 USD)를 내는 조회 대역으로 `settleEximbayPayment` 를 한 번 돌려 `amount_mismatch` 로 끝낸 저장소다(ADR-0013 6절).
 * 결제 전 기록은 `settleFailure` 가 비어 있어 `getReportView` 가 확인 대기로 읽지 않는다. 어긋난 결제로 그 칸을 채운다.
 * 결제 대행은 부르지 않는다. 서버 모듈은 이 상태를 고를 때만 불러온다.
 */
export async function seedPurchaseState(kind: SaleStateKind, resultId: string): Promise<MemoryPurchaseStore> {
  if (kind === "luck-deep-refunded") {
    const store = createMemoryPurchaseStore([refundedPurchase(plus(C, { hours: 1 }), { subjectId: resultId })]);
    useStore(store);
    return store;
  }
  if (kind === "luck-deep-unconfirmed") {
    const { eximbayPendingRecord, createFakePaymentLookup } = await import("@/server/purchases/__tests__/eximbay-fixtures");
    const { settleEximbayPayment } = await import("@/server/payment/settle-eximbay");
    const { systemClock } = await import("@/server/time");

    const record = eximbayPendingRecord({ id: `pending-${resultId}`, product: "luck-deep", subjectId: resultId });
    const store = createMemoryPurchaseStore([record]);
    const lookup = createFakePaymentLookup([{ paymentId: record.paymentKey, status: "PAID", total: 99, currency: "USD" }]);
    const settled = await settleEximbayPayment({ purchaseId: record.id, paymentId: record.paymentKey }, { store, lookup, clock: systemClock });
    expect(settled, "결제 확인 대기 상태를 만드는 settleEximbayPayment 결과").toEqual({ status: "rejected", code: "amount_mismatch" });
    useStore(store);
    return store;
  }
  return seedPurchases(kind, resultId);
}

export interface LuckDeepFlowDouble {
  store: MemoryPurchaseStore;
  opener: RecordingOpener;
  startCalls: { count: number };
  log: EventLog;
  element: () => ReturnType<typeof mountFlow>;
}

/** 결제창이 한 번 결제 완료(`pay-test`)를 내는 luck-deep 결제 화면 대역이다. */
export function luckDeepFlowDouble(subjectId: string): LuckDeepFlowDouble {
  const store = newStore();
  const startCalls = newStartCalls();
  const log = createEventLog();
  const opener = recordingOpener([{ kind: "paid", paymentId: "pay-test" }], log);
  return { store, opener, startCalls, log, element: () => mountFlow({ product: "luck-deep", subjectId, store, opener, startCalls }) };
}
