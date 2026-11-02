/**
 * 반응 저장소와 구매 저장소 대체, 구매 상태 셋 seed, `listReactions` 감시를 모은 지원 모듈이다.
 *
 * `vi.mock` 은 호이스팅 때문에 factory 가 시험 파일 변수를 못 본다. 시험 파일은 머리에 필요한 줄을 복사한다.
 * 상대 경로는 integration_test/acceptance/result-expectation-gap/ 바로 아래 시험 파일 기준이다.
 *
 *   vi.mock("@/server/reactions/reaction-store", async (importOriginal) => (await import("./support/store-swap")).reactionStoreModule(await importOriginal()));
 *   vi.mock("@/server/purchases/purchase-store", async () => (await import("./support/store-swap")).holderPurchaseStoreModule);
 *
 * 반응 저장소는 `useReactionStore(store)` 로 갈아 끼운다. 한 번도 갈아 끼우지 않았으면 빈 메모리 저장소를 낸다.
 * `importOriginal()` 결과를 펼쳐 `RESULT_REACTION_COLUMNS` 같은 다른 런타임 export 를 보존한다.
 * 구매 저장소 보관(`useStore`·`holderPurchaseStoreModule`)과 금지 목록(`FORBIDDEN_SENTENCES`·`leakedFragments`)은
 * 앞 에픽 지원 모듈의 것을 다시 내보낸다.
 * apps/web 의 타입은 `import type` 으로만 가져온다.
 */

import { vi } from "vitest";

import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";
import type { MemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";
import { createMemoryReactionStore } from "@/server/reactions/memory-reaction-store";
import type { ReactionStore } from "@/server/reactions/reaction-store";

import { openedPurchase, preOpenPurchase, refundedPurchase, unconfirmedPurchase } from "../../open-to-unlock/support/purchase-rows";
import { C, plus } from "../../open-to-unlock/support/times";

export { FORBIDDEN_SENTENCES, leakedFragments } from "../../open-to-unlock/support/forbidden";
export { holderPurchaseStoreModule, useStore } from "../../open-to-unlock/support/store-holder";

let currentReactionStore: ReactionStore | null = null;

/** 이후 `getReactionStore()` 가 낼 저장소를 바꾼다. */
export function useReactionStore(store: ReactionStore): void {
  currentReactionStore = store;
}

/** `vi.mock` 의 factory 가 돌려줄 모듈 값이다. 실제 모듈의 다른 export 는 그대로 두고 `getReactionStore` 만 바꾼다. */
export function reactionStoreModule<T extends object>(original: T): T & { getReactionStore: () => ReactionStore } {
  return {
    ...original,
    getReactionStore: (): ReactionStore => {
      currentReactionStore ??= createMemoryReactionStore();
      return currentReactionStore;
    },
  };
}

/** `listReactions` 호출 수를 시험이 읽을 수 있게 감시를 건다. */
export function spyListReactions(store: ReactionStore) {
  return vi.spyOn(store, "listReactions");
}

export type PurchaseState = "none" | "before-open" | "opened" | "unconfirmed" | "refunded";

/**
 * 구매 상태에 맞게 luck-deep 행을 seed 한 메모리 구매 저장소다. none 은 빈 저장소, opened 는 C 한 시간 뒤에 열린 행이다.
 * unconfirmed 는 결제 확인 시각이 없는 행, refunded 는 C 한 시간 뒤에 환불된 행이다.
 */
export function purchaseStoreFor(state: PurchaseState, resultId: string): MemoryPurchaseStore {
  if (state === "none") return createMemoryPurchaseStore([]);
  if (state === "before-open") return createMemoryPurchaseStore([preOpenPurchase({ subjectId: resultId })]);
  if (state === "unconfirmed") return createMemoryPurchaseStore([unconfirmedPurchase({ subjectId: resultId })]);
  if (state === "refunded") return createMemoryPurchaseStore([refundedPurchase(plus(C, { hours: 1 }), { subjectId: resultId })]);
  return createMemoryPurchaseStore([openedPurchase(plus(C, { hours: 1 }), { subjectId: resultId })]);
}
