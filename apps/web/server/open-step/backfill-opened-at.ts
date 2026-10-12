/**
 * 배포 전에 결제가 끝난 구매에 열람 시각을 채우는 서비스다 (ADR-0003 6절 `backfillOpenedAt`).
 *
 * 채울 행의 조건(결제 확인이 배포 시각 앞이고 열람 시각이 비었음)은 저장소의 `backfillOpenedAt` 이
 * 한 번의 조건부 갱신으로 정한다(ADR-0003 2절 배포 순서 4). 이 서비스는 그 메서드를 부르고 바꾼 행 수를 그대로 돌려준다.
 */

import type { PurchaseStore } from "@/server/purchases/purchase-store";

export async function backfillOpenedAt(deployedAt: Date, deps: { store: PurchaseStore }): Promise<{ updated: number }> {
  return deps.store.backfillOpenedAt(deployedAt);
}
