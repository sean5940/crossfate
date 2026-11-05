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

import { createMemoryPurchaseStore, type MemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";

import { createEventLog, mountFlow, newStartCalls, newStore, recordingOpener, type EventLog, type RecordingOpener } from "../../epic-20261102/support/checkout-flow";
import { openedPurchase, makePurchaseRecord, preOpenPurchase } from "../../open-to-unlock/support/purchase-rows";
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
