/**
 * 배포 전에 결제가 끝난 구매에 열람 시각을 채우는 서비스다 (ADR-0003 6절 `backfillOpenedAt`).
 *
 * 지금은 스텁이다. 실수로 연결돼도 기록이 바뀌지 않도록 늘 바꾼 행 0개를 돌려준다.
 * 채울 행의 조건은 ADR-0003 2절 배포 순서 4 를 따른다. 구현 task 가 `deps.store.backfillOpenedAt` 에 연결한다.
 */

/* eslint-disable @typescript-eslint/no-unused-vars -- 스텁이다. 구현 task 가 인자를 쓰면 이 줄을 지운다 */

import type { PurchaseStore } from "@/server/purchases/purchase-store";

export async function backfillOpenedAt(deployedAt: Date, deps: { store: PurchaseStore }): Promise<{ updated: number }> {
  return { updated: 0 };
}
