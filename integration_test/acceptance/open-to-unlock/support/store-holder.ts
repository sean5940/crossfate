/**
 * `getPurchaseStore` 모듈 대체가 시험마다 새 메모리 저장소를 돌려주게 하는 보관 모듈이다.
 *
 * `vi.mock` 은 호이스팅 때문에 factory 가 시험 파일 변수를 못 본다.
 * 그래서 저장소를 이 모듈에 두고 factory 는 `holderPurchaseStoreModule` 만 돌려준다.
 * 시험은 `beforeEach` 에서 `useStore(새 메모리 저장소)` 로 갈아 끼운다.
 * 한 번도 갈아 끼우지 않았으면 빈 메모리 저장소를 낸다.
 *
 * 서버 모듈이 `getPurchaseStore()` 를 부르는 시험 파일은 머리에 아래 줄을 복사한다.
 * 상대 경로는 integration_test/acceptance/open-to-unlock/ 바로 아래 시험 파일 기준이다.
 *
 *   vi.mock("@/server/purchases/purchase-store", async () => (await import("./support/store-holder")).holderPurchaseStoreModule);
 *
 * 구현이 purchase-store 모듈에 함수 말고 런타임 export 를 더하면 factory 에서 `importOriginal` 로 펼쳐 함께 돌려준다.
 * apps/web 의 타입은 `import type` 으로만 가져온다.
 */

import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";
import type { PurchaseStore } from "@/server/purchases/purchase-store";

let current: PurchaseStore | null = null;

/** 이후 `getPurchaseStore()` 가 돌려줄 저장소를 바꾼다. */
export function useStore(store: PurchaseStore): void {
  current = store;
}

/** `vi.mock` 의 factory 가 돌려줄 모듈 값이다. 실제 모듈의 `getPurchaseStore` 를 대신한다. */
export const holderPurchaseStoreModule = {
  getPurchaseStore: (): PurchaseStore => {
    current ??= createMemoryPurchaseStore([]);
    return current;
  },
};
